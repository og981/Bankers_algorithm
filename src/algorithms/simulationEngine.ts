import {
  buildProcessEvaluationExplanation,
  formatVector,
  getEligibleProcessIndices,
  isNeedSatisfied,
  runSafetyAlgorithm,
} from './bankerSafety';
import { calculateNeedMatrix, resolveResourceVectors } from './matrixValidation';
import {
  ProcessStatus,
  SafetyResult,
  SimulationStepSnapshot,
  SystemConfig,
} from './simulationTypes';

export interface InteractiveSimulationSession {
  config: SystemConfig;
  need: number[][];
  history: SimulationStepSnapshot[];
  cursor: number; // index into history
  isComplete: boolean;
  isSafe: boolean | null;
}

/**
 * Initializes an interactive simulation session from a deterministic SafetyResult
 * or a fresh step-0 snapshot so both timeline stepping and custom process choice work seamlessly.
 */
export function createInteractiveSession(config: SystemConfig): {
  session: InteractiveSimulationSession;
  deterministicResult: SafetyResult;
} {
  const deterministicResult = runSafetyAlgorithm(config);
  const session: InteractiveSimulationSession = {
    config,
    need: deterministicResult.need,
    history: [...deterministicResult.steps],
    cursor: 0,
    isComplete: deterministicResult.steps.length <= 1,
    isSafe:
      deterministicResult.steps.length <= 1 ? deterministicResult.isSafe : null,
  };
  return { session, deterministicResult };
}

/**
 * Advances one step forward in the session history.
 */
export function stepForward(
  session: InteractiveSimulationSession
): InteractiveSimulationSession {
  if (session.cursor >= session.history.length - 1) {
    return session;
  }
  const nextCursor = session.cursor + 1;
  const snap = session.history[nextCursor];
  const isFinal =
    snap.phase === 'complete_safe' || snap.phase === 'complete_unsafe';
  return {
    ...session,
    cursor: nextCursor,
    isComplete: isFinal,
    isSafe:
      snap.phase === 'complete_safe'
        ? true
        : snap.phase === 'complete_unsafe'
          ? false
          : null,
  };
}

/**
 * Restores the exact previous immutable snapshot.
 */
export function stepBackward(
  session: InteractiveSimulationSession
): InteractiveSimulationSession {
  if (session.cursor <= 0) {
    return session;
  }
  const prevCursor = session.cursor - 1;
  const snap = session.history[prevCursor];
  const isFinal =
    snap.phase === 'complete_safe' || snap.phase === 'complete_unsafe';
  return {
    ...session,
    cursor: prevCursor,
    isComplete: isFinal,
    isSafe:
      snap.phase === 'complete_safe'
        ? true
        : snap.phase === 'complete_unsafe'
          ? false
          : null,
  };
}

/**
 * Jumps to a specific step in the current history.
 */
export function jumpToStep(
  session: InteractiveSimulationSession,
  targetIndex: number
): InteractiveSimulationSession {
  const clamped = Math.max(0, Math.min(session.history.length - 1, targetIndex));
  const snap = session.history[clamped];
  const isFinal =
    snap.phase === 'complete_safe' || snap.phase === 'complete_unsafe';
  return {
    ...session,
    cursor: clamped,
    isComplete: isFinal,
    isSafe:
      snap.phase === 'complete_safe'
        ? true
        : snap.phase === 'complete_unsafe'
          ? false
          : null,
  };
}

/**
 * Allows the student in Manual Mode to explicitly choose any currently eligible process
 * to execute next, dynamically recomputing the remaining deterministic timeline from that choice!
 */
export function executeChosenEligibleProcess(
  session: InteractiveSimulationSession,
  chosenProcessIndex: number
): InteractiveSimulationSession {
  const currentSnap = session.history[session.cursor];
  if (
    currentSnap.phase === 'complete_safe' ||
    currentSnap.phase === 'complete_unsafe'
  ) {
    return session;
  }

  const { config, need } = session;
  const n = config.processNames.length;
  const m = config.resourceNames.length;
  const workBefore = [...currentSnap.workAfter];
  const finish = [...currentSnap.finish];

  if (
    chosenProcessIndex < 0 ||
    chosenProcessIndex >= n ||
    finish[chosenProcessIndex] ||
    !isNeedSatisfied(need[chosenProcessIndex], workBefore)
  ) {
    return session;
  }

  const prefixHistory = session.history.slice(0, session.cursor + 1);
  const safeSequence = [...currentSnap.safeSequence];

  const eligibleBefore = getEligibleProcessIndices(need, workBefore, finish);
  const allocationRow = [...config.allocation[chosenProcessIndex]];
  const work = workBefore.map((w, j) => w + allocationRow[j]);
  finish[chosenProcessIndex] = true;
  safeSequence.push(chosenProcessIndex);

  const buildStatuses = (
    evaluatingIdx: number | null,
    executingIdx: number | null,
    ineligibleInPass: Set<number>,
    eligibleSet: Set<number>
  ): ProcessStatus[] =>
    Array.from({ length: n }, (_, idx) => {
      if (finish[idx]) return 'completed';
      if (executingIdx === idx) return 'executing';
      if (evaluatingIdx === idx) return 'evaluating';
      if (ineligibleInPass.has(idx)) return 'unable';
      if (eligibleSet.has(idx)) return 'eligible';
      return 'waiting';
    });

  let stepCounter = currentSnap.stepIndex + 1;
  let passNumber = currentSnap.passNumber;
  const nextEligibleAfterChoice = getEligibleProcessIndices(need, work, finish);

  const chosenStep: SimulationStepSnapshot = {
    stepIndex: stepCounter++,
    phase: 'evaluate_eligible_execute',
    passNumber,
    currentProcessIndex: chosenProcessIndex,
    eligibleProcessIndices: eligibleBefore,
    workBefore,
    workAfter: [...work],
    finish: [...finish],
    processStatuses: buildStatuses(
      null,
      chosenProcessIndex,
      new Set(),
      new Set(nextEligibleAfterChoice)
    ),
    safeSequence: [...safeSequence],
    releasedAllocation: allocationRow,
    explanation: buildProcessEvaluationExplanation({
      processIndex: chosenProcessIndex,
      processName: config.processNames[chosenProcessIndex],
      resourceNames: config.resourceNames,
      needRow: [...need[chosenProcessIndex]],
      allocationRow,
      workBefore,
      workAfter: [...work],
      eligible: true,
      safeSequenceNamesAfter: safeSequence.map((idx) => config.processNames[idx]),
    }),
  };

  const newTail: SimulationStepSnapshot[] = [chosenStep];

  // Continue deterministic scan from the updated state for remaining steps
  passNumber++;
  while (safeSequence.length < n) {
    let executedInPass = false;
    const ineligibleInPass = new Set<number>();

    for (let i = 0; i < n; i++) {
      if (finish[i]) continue;
      const wBefore = [...work];
      const eligible = isNeedSatisfied(need[i], wBefore);
      const currEligible = getEligibleProcessIndices(need, wBefore, finish);

      if (eligible) {
        const alloc = [...config.allocation[i]];
        for (let j = 0; j < m; j++) {
          work[j] = wBefore[j] + alloc[j];
        }
        finish[i] = true;
        safeSequence.push(i);
        executedInPass = true;
        ineligibleInPass.delete(i);

        const nextElig = getEligibleProcessIndices(need, work, finish);
        newTail.push({
          stepIndex: stepCounter++,
          phase: 'evaluate_eligible_execute',
          passNumber,
          currentProcessIndex: i,
          eligibleProcessIndices: currEligible,
          workBefore: wBefore,
          workAfter: [...work],
          finish: [...finish],
          processStatuses: buildStatuses(null, i, ineligibleInPass, new Set(nextElig)),
          safeSequence: [...safeSequence],
          releasedAllocation: alloc,
          explanation: buildProcessEvaluationExplanation({
            processIndex: i,
            processName: config.processNames[i],
            resourceNames: config.resourceNames,
            needRow: [...need[i]],
            allocationRow: alloc,
            workBefore: wBefore,
            workAfter: [...work],
            eligible: true,
            safeSequenceNamesAfter: safeSequence.map((idx) => config.processNames[idx]),
          }),
        });
      } else {
        ineligibleInPass.add(i);
        newTail.push({
          stepIndex: stepCounter++,
          phase: 'evaluate_ineligible',
          passNumber,
          currentProcessIndex: i,
          eligibleProcessIndices: currEligible,
          workBefore: wBefore,
          workAfter: [...wBefore],
          finish: [...finish],
          processStatuses: buildStatuses(i, null, ineligibleInPass, new Set(currEligible)),
          safeSequence: [...safeSequence],
          releasedAllocation: null,
          explanation: buildProcessEvaluationExplanation({
            processIndex: i,
            processName: config.processNames[i],
            resourceNames: config.resourceNames,
            needRow: [...need[i]],
            allocationRow: [...config.allocation[i]],
            workBefore: wBefore,
            workAfter: [...wBefore],
            eligible: false,
            safeSequenceNamesAfter: safeSequence.map((idx) => config.processNames[idx]),
          }),
        });
      }
    }

    if (!executedInPass) break;
    passNumber++;
  }

  const isSafe = finish.every(Boolean);
  const seqNames = safeSequence.map((idx) => config.processNames[idx]);
  const unfinished = finish
    .map((done, idx) => (!done ? idx : -1))
    .filter((idx) => idx !== -1);

  newTail.push({
    stepIndex: stepCounter,
    phase: isSafe ? 'complete_safe' : 'complete_unsafe',
    passNumber,
    currentProcessIndex: null,
    eligibleProcessIndices: [],
    workBefore: [...work],
    workAfter: [...work],
    finish: [...finish],
    processStatuses: finish.map((done) => (done ? 'completed' : 'unable')),
    safeSequence: [...safeSequence],
    releasedAllocation: null,
    explanation: {
      headline: isSafe ? 'System is in a SAFE State' : 'System is in an UNSAFE State',
      summary: isSafe
        ? `SAFE STATE: All ${n} processes completed successfully in the sequence ${seqNames.join(' → ')}.`
        : `UNSAFE STATE: Remaining processes ${unfinished
            .map((idx) => config.processNames[idx])
            .join(', ')} cannot satisfy Need <= Work (${formatVector(work)}).`,
      comparisons: [],
      formulaLines: isSafe
        ? [
            `All Finish[i] = true (${n}/${n} processes completed)`,
            `Final Work = ${formatVector(work)}`,
            `Safe Sequence: ${seqNames.join(' → ')}`,
          ]
        : [
            `Completed: ${safeSequence.length}/${n} processes`,
            `Final Work = ${formatVector(work)}`,
          ],
      detailLines: isSafe
        ? ['Custom selection path completed safely.']
        : ['An unsafe state does not necessarily mean deadlock has already occurred.'],
    },
  });

  const combinedHistory = [...prefixHistory, ...newTail];
  const nextCursor = prefixHistory.length; // land directly on the chosen step

  return {
    config,
    need: calculateNeedMatrix(config.max, config.allocation),
    history: combinedHistory,
    cursor: nextCursor,
    isComplete: false,
    isSafe: null,
  };
}

/**
 * Computes resource utilization metrics for analytics charts from any step snapshot.
 */
export function computeResourceAnalytics(
  config: SystemConfig,
  snapshot: SimulationStepSnapshot | null
) {
  const { totalAllocated, computedAvailable, impliedTotal } =
    resolveResourceVectors(config);
  const currentWork = snapshot ? snapshot.workAfter : computedAvailable;

  return config.resourceNames.map((name, j) => ({
    name,
    total: impliedTotal[j],
    initialAllocated: totalAllocated[j],
    initialAvailable: computedAvailable[j],
    currentWork: currentWork[j],
    releasedSoFar: Math.max(0, currentWork[j] - computedAvailable[j]),
    remainingAllocated: Math.max(0, impliedTotal[j] - currentWork[j]),
  }));
}

