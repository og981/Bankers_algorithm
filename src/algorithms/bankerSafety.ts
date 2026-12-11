import {
  calculateNeedMatrix,
  resolveResourceVectors,
  validateSystemConfig,
} from './matrixValidation';
import {
  NeedComparisonItem,
  ProcessStatus,
  SafetyResult,
  SimulationStepSnapshot,
  StepExplanation,
  SystemConfig,
} from './simulationTypes';

export function formatVector(vec: number[]): string {
  return `[${vec.join(', ')}]`;
}

/**
 * Element-wise check: Need[i][j] <= Work[j] for every resource j.
 */
export function isNeedSatisfied(needRow: number[], work: number[]): boolean {
  if (needRow.length !== work.length) {
    return false;
  }
  for (let j = 0; j < needRow.length; j++) {
    if (needRow[j] > work[j]) {
      return false;
    }
  }
  return true;
}

/**
 * Returns indices of all unfinished processes whose Need <= Work.
 */
export function getEligibleProcessIndices(
  need: number[][],
  work: number[],
  finish: boolean[]
): number[] {
  const eligible: number[] = [];
  for (let i = 0; i < need.length; i++) {
    if (!finish[i] && isNeedSatisfied(need[i], work)) {
      eligible.push(i);
    }
  }
  return eligible;
}

/**
 * Builds detailed per-resource comparison items.
 */
export function buildNeedComparisons(
  needRow: number[],
  work: number[],
  resourceNames: string[]
): NeedComparisonItem[] {
  return needRow.map((needVal, j) => ({
    resourceIndex: j,
    resourceName: resourceNames[j] ?? `R${j}`,
    need: needVal,
    work: work[j],
    satisfied: needVal <= work[j],
  }));
}

/**
 * Counts valid safe sequences up to `maxCount` (bounded search for instant UI feedback).
 */
export function countSafeSequencesBounded(
  need: number[][],
  allocation: number[][],
  initialWork: number[],
  maxCount = 5
): number {
  const n = need.length;
  const m = initialWork.length;
  const finish = Array.from({ length: n }, () => false);
  const work = [...initialWork];
  let found = 0;
  let visits = 0;
  const MAX_VISITS = 3000;

  function dfs(completed: number) {
    if (found >= maxCount || visits >= MAX_VISITS) return;
    visits++;
    if (completed === n) {
      found++;
      return;
    }
    for (let i = 0; i < n; i++) {
      if (!finish[i] && isNeedSatisfied(need[i], work)) {
        finish[i] = true;
        for (let j = 0; j < m; j++) {
          work[j] += allocation[i][j];
        }
        dfs(completed + 1);
        for (let j = 0; j < m; j++) {
          work[j] -= allocation[i][j];
        }
        finish[i] = false;
        if (found >= maxCount || visits >= MAX_VISITS) return;
      }
    }
  }

  dfs(0);
  return found;
}

export function buildProcessEvaluationExplanation(params: {
  processIndex: number;
  processName: string;
  resourceNames: string[];
  needRow: number[];
  allocationRow: number[];
  workBefore: number[];
  workAfter: number[];
  eligible: boolean;
  safeSequenceNamesAfter: string[];
}): StepExplanation {
  const {
    processName,
    resourceNames,
    needRow,
    allocationRow,
    workBefore,
    workAfter,
    eligible,
    safeSequenceNamesAfter,
  } = params;

  const comparisons = buildNeedComparisons(needRow, workBefore, resourceNames);
  const failing = comparisons.filter((c) => !c.satisfied);

  if (!eligible) {
    const failingDetails = failing
      .map(
        (c) =>
          `Resource ${c.resourceName} requires ${c.need} > ${c.work} available`
      )
      .join('; ');

    return {
      headline: `${processName} Cannot Execute (Need > Work)`,
      summary: `${processName} cannot execute because its remaining resource requirements exceed the currently available Work vector (${failingDetails}).`,
      comparisons,
      formulaLines: [
        `Current Work = ${formatVector(workBefore)}`,
        `${processName} Need = ${formatVector(needRow)}`,
        ...comparisons.map(
          (c) =>
            `${c.resourceName}: ${c.need} <= ${c.work}? ${c.satisfied ? 'Yes' : 'No'}`
        ),
      ],
      detailLines: [
        `${processName} must wait. Its Finish status remains false and Work stays ${formatVector(workBefore)}.`,
        'Remember: Safety check does not allocate new resources—it tests whether this process could finish with current Work.',
      ],
    };
  }

  return {
    headline: `${processName} Can Execute & Releases Resources`,
    summary: `${processName} can execute because all of its remaining resource requirements can be satisfied (Need <= Work for every resource type). Assuming ${processName} runs to completion, it releases its currently allocated resources ${formatVector(allocationRow)} back to Work.`,
    comparisons,
    formulaLines: [
      `Current Work = ${formatVector(workBefore)}`,
      `${processName} Need = ${formatVector(needRow)}`,
      ...comparisons.map((c) => `${c.resourceName}: ${c.need} <= ${c.work}? Yes`),
      `Old Work = ${formatVector(workBefore)}`,
      `Released ${processName} Allocation = ${formatVector(allocationRow)}`,
      `New Work = Old Work + ${processName} Allocation = ${formatVector(workAfter)}`,
    ],
    detailLines: [
      `${processName} is marked Finish = true and added to the safe sequence.`,
      `Updated safe sequence: ${safeSequenceNamesAfter.join(' → ')}`,
      'Note: Releasing Allocation to Work is a temporary simulation assumption; the original Allocation matrix is unchanged.',
    ],
  };
}

/**
 * Executes Banker's Safety Algorithm deterministically on a valid SystemConfig,
 * returning complete immutable step snapshots and dynamic educational explanations.
 */
export function runSafetyAlgorithm(config: SystemConfig): SafetyResult {
  const validation = validateSystemConfig(config);
  if (!validation.isValid) {
    throw new Error(
      `Invalid system configuration: ${validation.issues.map((i) => i.message).join(' ')}`
    );
  }

  const n = config.processNames.length;
  const m = config.resourceNames.length;
  const need = calculateNeedMatrix(config.max, config.allocation);
  const { computedAvailable } = resolveResourceVectors(config);

  const work = [...computedAvailable];
  const finish = Array.from({ length: n }, () => false);
  const safeSequence: number[] = [];
  const steps: SimulationStepSnapshot[] = [];

  const buildStatuses = (
    evaluatingIdx: number | null,
    executingIdx: number | null,
    ineligibleIndicesInPass: Set<number>,
    eligibleSet: Set<number>
  ): ProcessStatus[] =>
    Array.from({ length: n }, (_, idx) => {
      if (finish[idx]) return 'completed';
      if (executingIdx === idx) return 'executing';
      if (evaluatingIdx === idx) return 'evaluating';
      if (ineligibleIndicesInPass.has(idx)) return 'unable';
      if (eligibleSet.has(idx)) return 'eligible';
      return 'waiting';
    });

  const initialEligible = getEligibleProcessIndices(need, work, finish);

  steps.push({
    stepIndex: 0,
    phase: 'initial',
    passNumber: 1,
    currentProcessIndex: null,
    eligibleProcessIndices: initialEligible,
    workBefore: [...work],
    workAfter: [...work],
    finish: [...finish],
    processStatuses: buildStatuses(null, null, new Set(), new Set(initialEligible)),
    safeSequence: [],
    releasedAllocation: null,
    explanation: {
      headline: 'Initialize Safety Algorithm',
      summary: `Set Work = Available = ${formatVector(work)} and Finish[i] = false for all ${n} processes. Ready to scan processes for Need <= Work.`,
      comparisons: [],
      formulaLines: [
        `Work = Available = ${formatVector(work)}`,
        `Finish = [${finish.map(() => 'false').join(', ')}]`,
      ],
      detailLines: [
        initialEligible.length > 0
          ? `Initially eligible processes (Need <= Work): ${initialEligible
              .map((idx) => config.processNames[idx])
              .join(', ')}.`
          : 'No process is initially eligible (none satisfy Need <= Work).',
        'Automatic mode scans processes in deterministic index order until all finish or a full pass makes no progress.',
      ],
    },
  });

  let passNumber = 1;
  let stepCounter = 1;

  while (safeSequence.length < n) {
    let executedInPass = false;
    const ineligibleInPass = new Set<number>();

    for (let i = 0; i < n; i++) {
      if (finish[i]) continue;

      const workBefore = [...work];
      const eligible = isNeedSatisfied(need[i], workBefore);
      const currentEligible = getEligibleProcessIndices(need, workBefore, finish);

      if (eligible) {
        const allocationRow = [...config.allocation[i]];
        const workAfter = workBefore.map((w, j) => w + allocationRow[j]);
        for (let j = 0; j < m; j++) {
          work[j] = workAfter[j];
        }
        finish[i] = true;
        safeSequence.push(i);
        executedInPass = true;
        ineligibleInPass.delete(i);

        const seqNames = safeSequence.map((idx) => config.processNames[idx]);
        const nextEligible = getEligibleProcessIndices(need, work, finish);

        steps.push({
          stepIndex: stepCounter++,
          phase: 'evaluate_eligible_execute',
          passNumber,
          currentProcessIndex: i,
          eligibleProcessIndices: currentEligible,
          workBefore,
          workAfter: [...work],
          finish: [...finish],
          processStatuses: buildStatuses(null, i, ineligibleInPass, new Set(nextEligible)),
          safeSequence: [...safeSequence],
          releasedAllocation: allocationRow,
          explanation: buildProcessEvaluationExplanation({
            processIndex: i,
            processName: config.processNames[i],
            resourceNames: config.resourceNames,
            needRow: [...need[i]],
            allocationRow,
            workBefore,
            workAfter: [...work],
            eligible: true,
            safeSequenceNamesAfter: seqNames,
          }),
        });
      } else {
        ineligibleInPass.add(i);
        const seqNames = safeSequence.map((idx) => config.processNames[idx]);

        steps.push({
          stepIndex: stepCounter++,
          phase: 'evaluate_ineligible',
          passNumber,
          currentProcessIndex: i,
          eligibleProcessIndices: currentEligible,
          workBefore,
          workAfter: [...workBefore],
          finish: [...finish],
          processStatuses: buildStatuses(i, null, ineligibleInPass, new Set(currentEligible)),
          safeSequence: [...safeSequence],
          releasedAllocation: null,
          explanation: buildProcessEvaluationExplanation({
            processIndex: i,
            processName: config.processNames[i],
            resourceNames: config.resourceNames,
            needRow: [...need[i]],
            allocationRow: [...config.allocation[i]],
            workBefore,
            workAfter: [...workBefore],
            eligible: false,
            safeSequenceNamesAfter: seqNames,
          }),
        });
      }
    }

    if (!executedInPass) {
      break;
    }
    passNumber++;
  }

  const isSafe = finish.every(Boolean);
  const safeSequenceNames = safeSequence.map((idx) => config.processNames[idx]);
  const unfinishedProcesses = finish
    .map((done, idx) => (!done ? idx : -1))
    .filter((idx) => idx !== -1);

  const sequenceCountSample = isSafe
    ? countSafeSequencesBounded(need, config.allocation, computedAvailable, 5)
    : 0;
  const hasMultipleSequences = sequenceCountSample > 1;

  const summaryExplanation = isSafe
    ? `SAFE STATE: All ${n} processes completed successfully in the sequence ${safeSequenceNames.join(' → ')}.${
        hasMultipleSequences
          ? ' Note: Multiple valid safe sequences exist for this configuration; this is one valid sequence found in deterministic order.'
          : ''
      }`
    : `UNSAFE STATE: No safe completion sequence was found. Remaining unfinished processes: ${unfinishedProcesses
        .map((idx) => `${config.processNames[idx]} (Need ${formatVector(need[idx])})`)
        .join(', ')} cannot satisfy Need <= Work (${formatVector(work)}). Important: An unsafe state does not necessarily mean an actual deadlock has already occurred—it means deadlock cannot be guaranteed to be avoided if all processes simultaneously demand their maximum remaining resources.`;

  steps.push({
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
      summary: summaryExplanation,
      comparisons: [],
      formulaLines: isSafe
        ? [
            `All Finish[i] = true (${n}/${n} processes completed)`,
            `Final Work = ${formatVector(work)}`,
            `Safe Sequence: ${safeSequenceNames.join(' → ')}`,
          ]
        : [
            `Completed: ${safeSequence.length}/${n} processes`,
            `Unfinished: ${unfinishedProcesses.map((idx) => config.processNames[idx]).join(', ')}`,
            `Final Work = ${formatVector(work)}`,
          ],
      detailLines: isSafe
        ? [
            hasMultipleSequences
              ? 'Multiple valid safe sequences exist because at least one step had more than one eligible process.'
              : 'This is the unique valid safe sequence for this configuration.',
            'Because every process can complete without deadlock, the operating system can safely guarantee completion.',
          ]
        : [
            'None of the remaining unfinished processes have Need <= Work.',
            'An unsafe state is NOT automatically a deadlock yet—it is a risky state where a deadlock could occur depending on future resource requests.',
          ],
    },
  });

  return {
    isSafe,
    safeSequence,
    safeSequenceNames,
    hasMultipleSequences,
    sequenceCountSample,
    steps,
    unfinishedProcesses,
    finalWork: [...work],
    need,
    summaryExplanation,
  };
}

