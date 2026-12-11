import { formatVector, isNeedSatisfied, runSafetyAlgorithm } from './bankerSafety';
import {
  calculateNeedMatrix,
  cloneSystemConfig,
  resolveResourceVectors,
  validateSystemConfig,
} from './matrixValidation';
import {
  RequestConditionCheck,
  ResourceRequestResult,
  SystemConfig,
} from './simulationTypes';

/**
 * Evaluates a resource request from process `processIndex` using Banker's Resource Request Algorithm.
 * Guarantees the original `config` is never mutated; `committedConfig` is only returned if GRANTED.
 */
export function evaluateResourceRequest(
  config: SystemConfig,
  processIndex: number,
  request: number[]
): ResourceRequestResult {
  const validation = validateSystemConfig(config);
  if (!validation.isValid) {
    throw new Error(
      `Invalid base system configuration: ${validation.issues.map((i) => i.message).join(' ')}`
    );
  }

  const n = config.processNames.length;
  const m = config.resourceNames.length;

  if (processIndex < 0 || processIndex >= n) {
    throw new Error(`Invalid process index ${processIndex}. Must be between 0 and ${n - 1}.`);
  }
  if (request.length !== m) {
    throw new Error(`Request vector length (${request.length}) must match resource count (${m}).`);
  }
  for (let j = 0; j < m; j++) {
    if (!Number.isInteger(request[j]) || request[j] < 0) {
      throw new Error(
        `Request for Resource ${config.resourceNames[j]} must be a non-negative integer.`
      );
    }
  }

  const processName = config.processNames[processIndex];
  const { computedAvailable } = resolveResourceVectors(config);
  const originalNeed = calculateNeedMatrix(config.max, config.allocation);
  const originalAllocation = config.allocation.map((row) => [...row]);
  const originalAvailable = [...computedAvailable];

  const processNeed = originalNeed[processIndex];
  const conditionChecks: RequestConditionCheck[] = [];

  // Condition 1: Request <= Need[i]
  const needPassed = isNeedSatisfied(request, processNeed);
  const needDetails = config.resourceNames.map((rName, j) => {
    const ok = request[j] <= processNeed[j];
    return `${rName}: Request ${request[j]} <= Need ${processNeed[j]}? ${ok ? 'Yes' : 'No (exceeds need)'}`;
  });

  conditionChecks.push({
    id: 'need_check',
    title: `Condition 1: Request <= Need[${processName}]`,
    passed: needPassed,
    message: needPassed
      ? `Request ${formatVector(request)} is within ${processName}'s remaining Need ${formatVector(processNeed)}.`
      : 'The process has requested more resources than its declared maximum remaining need. The request is invalid.',
    details: needDetails,
  });

  if (!needPassed) {
    return {
      outcome: 'INVALID',
      processIndex,
      processName,
      request: [...request],
      originalAvailable,
      originalAllocation,
      originalNeed,
      temporaryAvailable: null,
      temporaryAllocation: null,
      temporaryNeed: null,
      committedConfig: null,
      safetyResult: null,
      conditionChecks,
      title: 'REQUEST INVALID – Exceeds Remaining Need',
      explanation: `${processName} requested ${formatVector(request)}, which exceeds its remaining Need ${formatVector(processNeed)}. The original system state remains completely unchanged.`,
    };
  }

  // Condition 2: Request <= Available
  const availPassed = isNeedSatisfied(request, originalAvailable);
  const availDetails = config.resourceNames.map((rName, j) => {
    const ok = request[j] <= originalAvailable[j];
    return `${rName}: Request ${request[j]} <= Available ${originalAvailable[j]}? ${ok ? 'Yes' : 'No (insufficient)'}`;
  });

  conditionChecks.push({
    id: 'available_check',
    title: 'Condition 2: Request <= Available',
    passed: availPassed,
    message: availPassed
      ? `Sufficient resources are currently available (${formatVector(originalAvailable)}).`
      : 'Resources are currently insufficient. The process must wait until resources become available.',
    details: availDetails,
  });

  if (!availPassed) {
    return {
      outcome: 'WAITING',
      processIndex,
      processName,
      request: [...request],
      originalAvailable,
      originalAllocation,
      originalNeed,
      temporaryAvailable: null,
      temporaryAllocation: null,
      temporaryNeed: null,
      committedConfig: null,
      safetyResult: null,
      conditionChecks,
      title: 'REQUEST WAITING – Insufficient Available Resources',
      explanation: `${processName}'s request ${formatVector(request)} is valid against its Need, but exceeds currently Available resources ${formatVector(originalAvailable)}. ${processName} must wait; original matrices are preserved.`,
    };
  }

  // Condition 3: Temporary Allocation
  const tempConfig = cloneSystemConfig(config);
  tempConfig.available = originalAvailable.map((val, j) => val - request[j]);
  tempConfig.allocation[processIndex] = originalAllocation[processIndex].map(
    (val, j) => val + request[j]
  );
  // Keep totalResources unchanged if inputMode === 'total' (Available' = Total - Sum(Allocation'))
  const temporaryAvailable = [...tempConfig.available];
  const temporaryAllocation = tempConfig.allocation.map((row) => [...row]);
  const temporaryNeed = calculateNeedMatrix(tempConfig.max, tempConfig.allocation);

  // Condition 4: Safety Check on Temporary State
  const safetyResult = runSafetyAlgorithm(tempConfig);

  conditionChecks.push({
    id: 'safety_check',
    title: 'Condition 3 & 4: Temporary Allocation & Safety Algorithm',
    passed: safetyResult.isSafe,
    message: safetyResult.isSafe
      ? `Resulting temporary state is SAFE with sequence: ${safetyResult.safeSequenceNames.join(' → ')}.`
      : 'Resulting temporary state is UNSAFE. No safe completion sequence exists, so the temporary allocation must be rolled back.',
    details: [
      `Temporary Available' = ${formatVector(temporaryAvailable)}`,
      `Temporary ${processName} Allocation' = ${formatVector(temporaryAllocation[processIndex])}`,
      `Temporary ${processName} Need' = ${formatVector(temporaryNeed[processIndex])}`,
      safetyResult.isSafe
        ? `Safe Sequence Found: ${safetyResult.safeSequenceNames.join(' → ')}`
        : `Unfinished processes in safety test: ${safetyResult.unfinishedProcesses
            .map((idx) => config.processNames[idx])
            .join(', ')}`,
    ],
  });

  if (safetyResult.isSafe) {
    return {
      outcome: 'GRANTED',
      processIndex,
      processName,
      request: [...request],
      originalAvailable,
      originalAllocation,
      originalNeed,
      temporaryAvailable,
      temporaryAllocation,
      temporaryNeed,
      committedConfig: tempConfig,
      safetyResult,
      conditionChecks,
      title: 'REQUEST GRANTED – Safe State',
      explanation: `${processName}'s request ${formatVector(request)} passes all checks and leaves the system in a SAFE state (${safetyResult.safeSequenceNames.join(' → ')}). The updated matrices are committed.`,
    };
  }

  return {
    outcome: 'UNSAFE',
    processIndex,
    processName,
    request: [...request],
    originalAvailable,
    originalAllocation,
    originalNeed,
    temporaryAvailable,
    temporaryAllocation,
    temporaryNeed,
    committedConfig: null,
    safetyResult,
    conditionChecks,
    title: 'REQUEST NOT GRANTED – Temporary Allocation Produces Unsafe State',
    explanation: `Although ${processName}'s request ${formatVector(request)} fits within Need and Available, granting it would leave Available' = ${formatVector(temporaryAvailable)}, which produces an UNSAFE state. The temporary allocation has been rolled back and the original configuration is restored.`,
  };
}

