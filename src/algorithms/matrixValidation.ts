import {
  ResourceInputMode,
  SystemConfig,
  ValidationIssue,
  ValidationResult,
} from './simulationTypes';

export const MIN_PROCESSES = 1;
export const MAX_PROCESSES = 20;
export const MIN_RESOURCES = 1;
export const MAX_RESOURCES = 10;
export const MAX_RESOURCE_VALUE = 100000;

/**
 * Generates default process names: P0, P1, ...
 */
export function defaultProcessNames(count: number): string[] {
  return Array.from({ length: count }, (_, i) => `P${i}`);
}

/**
 * Generates default resource names: A, B, C, ..., J
 */
export function defaultResourceNames(count: number): string[] {
  return Array.from({ length: count }, (_, i) =>
    i < 26 ? String.fromCharCode(65 + i) : `R${i + 1}`
  );
}

/**
 * Computes Need[i][j] = Max[i][j] - Allocation[i][j].
 */
export function calculateNeedMatrix(max: number[][], allocation: number[][]): number[][] {
  return max.map((row, i) =>
    row.map((maxVal, j) => {
      const allocVal = allocation[i]?.[j] ?? 0;
      return maxVal - allocVal;
    })
  );
}

/**
 * Computes total allocated units per resource type across all processes.
 */
export function computeTotalAllocated(allocation: number[][], resourceCount: number): number[] {
  const totals = Array.from({ length: resourceCount }, () => 0);
  for (let i = 0; i < allocation.length; i++) {
    for (let j = 0; j < resourceCount; j++) {
      const val = allocation[i]?.[j] ?? 0;
      if (Number.isFinite(val)) {
        totals[j] += val;
      }
    }
  }
  return totals;
}

/**
 * Resolves the effective Available vector and implied Total Resources from a SystemConfig.
 */
export function resolveResourceVectors(config: SystemConfig): {
  totalAllocated: number[];
  computedAvailable: number[];
  impliedTotal: number[];
} {
  const resourceCount = config.resourceNames.length;
  const totalAllocated = computeTotalAllocated(config.allocation, resourceCount);

  if (config.inputMode === 'total') {
    const totals = config.totalResources ?? Array.from({ length: resourceCount }, (_, j) => totalAllocated[j] + (config.available[j] ?? 0));
    const computedAvailable = totals.map((tot, j) => tot - totalAllocated[j]);
    return {
      totalAllocated,
      computedAvailable,
      impliedTotal: [...totals],
    };
  }

  const computedAvailable = config.available.map((v) => v);
  const impliedTotal = computedAvailable.map((avail, j) => avail + totalAllocated[j]);
  return {
    totalAllocated,
    computedAvailable,
    impliedTotal,
  };
}

/**
 * Deep-clones a SystemConfig so mutations never leak into stored snapshots.
 */
export function cloneSystemConfig(config: SystemConfig): SystemConfig {
  return {
    ...config,
    processNames: [...config.processNames],
    resourceNames: [...config.resourceNames],
    allocation: config.allocation.map((row) => [...row]),
    max: config.max.map((row) => [...row]),
    available: [...config.available],
    totalResources: config.totalResources ? [...config.totalResources] : undefined,
  };
}

/**
 * Checks whether removing processes or resources beyond the target counts would discard non-zero values.
 */
export function hasDataInRemovedDimensions(
  config: SystemConfig,
  nextProcessCount: number,
  nextResourceCount: number
): boolean {
  const currentProcesses = config.processNames.length;
  const currentResources = config.resourceNames.length;

  for (let i = nextProcessCount; i < currentProcesses; i++) {
    for (let j = 0; j < currentResources; j++) {
      if ((config.allocation[i]?.[j] ?? 0) !== 0 || (config.max[i]?.[j] ?? 0) !== 0) {
        return true;
      }
    }
  }

  for (let j = nextResourceCount; j < currentResources; j++) {
    if ((config.available[j] ?? 0) !== 0 || (config.totalResources?.[j] ?? 0) !== 0) {
      return true;
    }
    for (let i = 0; i < currentProcesses; i++) {
      if ((config.allocation[i]?.[j] ?? 0) !== 0 || (config.max[i]?.[j] ?? 0) !== 0) {
        return true;
      }
    }
  }

  return false;
}

/**
 * Safely resizes matrices and vectors while preserving existing user-entered data.
 */
export function resizeSystemConfig(
  config: SystemConfig,
  nextProcessCount: number,
  nextResourceCount: number
): SystemConfig {
  const pCount = Math.max(MIN_PROCESSES, Math.min(MAX_PROCESSES, nextProcessCount));
  const rCount = Math.max(MIN_RESOURCES, Math.min(MAX_RESOURCES, nextResourceCount));

  const existingP = config.processNames.length;
  const existingR = config.resourceNames.length;

  const processNames = Array.from({ length: pCount }, (_, i) =>
    i < existingP ? config.processNames[i] : `P${i}`
  );
  const resourceNames = Array.from({ length: rCount }, (_, j) =>
    j < existingR ? config.resourceNames[j] : j < 26 ? String.fromCharCode(65 + j) : `R${j + 1}`
  );

  const allocation = Array.from({ length: pCount }, (_, i) =>
    Array.from({ length: rCount }, (_, j) => config.allocation[i]?.[j] ?? 0)
  );
  const max = Array.from({ length: pCount }, (_, i) =>
    Array.from({ length: rCount }, (_, j) => config.max[i]?.[j] ?? 0)
  );
  const available = Array.from({ length: rCount }, (_, j) => config.available[j] ?? 0);
  const totalResources = config.totalResources
    ? Array.from({ length: rCount }, (_, j) => config.totalResources?.[j] ?? 0)
    : undefined;

  const nextConfig: SystemConfig = {
    ...config,
    processNames,
    resourceNames,
    allocation,
    max,
    available,
    totalResources,
  };

  if (nextConfig.inputMode === 'total') {
    const resolved = resolveResourceVectors(nextConfig);
    nextConfig.available = resolved.computedAvailable;
  }

  return nextConfig;
}

/**
 * Switches between 'available' and 'total' resource input modes cleanly.
 */
export function switchResourceInputMode(
  config: SystemConfig,
  mode: ResourceInputMode
): SystemConfig {
  const cloned = cloneSystemConfig(config);
  const resolved = resolveResourceVectors(cloned);
  if (mode === 'total') {
    cloned.inputMode = 'total';
    cloned.totalResources = resolved.impliedTotal;
    cloned.available = resolved.computedAvailable;
  } else {
    cloned.inputMode = 'available';
    cloned.available = resolved.computedAvailable;
  }
  return cloned;
}

function isValidNonNegativeInt(val: number): boolean {
  return (
    typeof val === 'number' &&
    Number.isFinite(val) &&
    Number.isInteger(val) &&
    val >= 0 &&
    val <= MAX_RESOURCE_VALUE
  );
}

/**
 * Performs comprehensive validation of a SystemConfig without silently mutating invalid values.
 */
export function validateSystemConfig(
  config: SystemConfig,
  draftEmptyFields?: Record<string, boolean>
): ValidationResult {
  const issues: ValidationIssue[] = [];
  const fieldErrors: Record<string, string> = {};

  const addIssue = (issue: ValidationIssue) => {
    issues.push(issue);
    if (!fieldErrors[issue.field]) {
      fieldErrors[issue.field] = issue.message;
    }
  };

  const pCount = config.processNames.length;
  const rCount = config.resourceNames.length;

  if (pCount < MIN_PROCESSES || pCount > MAX_PROCESSES) {
    addIssue({
      field: 'dimensions',
      message: `Number of processes must be between ${MIN_PROCESSES} and ${MAX_PROCESSES}.`,
    });
  }

  if (rCount < MIN_RESOURCES || rCount > MAX_RESOURCES) {
    addIssue({
      field: 'dimensions',
      message: `Number of resource types must be between ${MIN_RESOURCES} and ${MAX_RESOURCES}.`,
    });
  }

  // Validate process names
  const seenProcessNames = new Set<string>();
  config.processNames.forEach((name, i) => {
    const trimmed = name.trim();
    if (!trimmed) {
      addIssue({
        field: `processNames-${i}`,
        row: i,
        message: `Process at row ${i + 1} must have a non-empty name.`,
      });
    } else if (seenProcessNames.has(trimmed.toLowerCase())) {
      addIssue({
        field: `processNames-${i}`,
        row: i,
        message: `Duplicate process name "${trimmed}". Process names must be unique.`,
      });
    } else {
      seenProcessNames.add(trimmed.toLowerCase());
    }
  });

  // Validate resource names
  const seenResourceNames = new Set<string>();
  config.resourceNames.forEach((name, j) => {
    const trimmed = name.trim();
    if (!trimmed) {
      addIssue({
        field: `resourceNames-${j}`,
        col: j,
        message: `Resource at column ${j + 1} must have a non-empty name.`,
      });
    } else if (seenResourceNames.has(trimmed.toLowerCase())) {
      addIssue({
        field: `resourceNames-${j}`,
        col: j,
        message: `Duplicate resource name "${trimmed}". Resource names must be unique.`,
      });
    } else {
      seenResourceNames.add(trimmed.toLowerCase());
    }
  });

  // Check matrix dimensions
  if (config.allocation.length !== pCount) {
    addIssue({
      field: 'dimensions',
      message: `Allocation matrix row count (${config.allocation.length}) does not match process count (${pCount}).`,
    });
  }
  if (config.max.length !== pCount) {
    addIssue({
      field: 'dimensions',
      message: `Maximum matrix row count (${config.max.length}) does not match process count (${pCount}).`,
    });
  }
  if (config.available.length !== rCount) {
    addIssue({
      field: 'dimensions',
      message: `Available vector length (${config.available.length}) does not match resource count (${rCount}).`,
    });
  }
  if (config.inputMode === 'total') {
    if (!config.totalResources || config.totalResources.length !== rCount) {
      addIssue({
        field: 'dimensions',
        message: `Total resources vector length does not match resource count (${rCount}).`,
      });
    }
  }

  for (let i = 0; i < pCount; i++) {
    const allocRow = config.allocation[i];
    const maxRow = config.max[i];
    if (!allocRow || allocRow.length !== rCount) {
      addIssue({
        field: 'dimensions',
        row: i,
        message: `Allocation row for ${config.processNames[i] || `P${i}`} has invalid column count.`,
      });
      continue;
    }
    if (!maxRow || maxRow.length !== rCount) {
      addIssue({
        field: 'dimensions',
        row: i,
        message: `Maximum row for ${config.processNames[i] || `P${i}`} has invalid column count.`,
      });
      continue;
    }

    const pLabel = config.processNames[i]?.trim() || `P${i}`;

    for (let j = 0; j < rCount; j++) {
      const rLabel = config.resourceNames[j]?.trim() || `R${j}`;
      const allocField = `allocation-${i}-${j}`;
      const maxField = `max-${i}-${j}`;
      const allocVal = allocRow[j];
      const maxVal = maxRow[j];

      if (draftEmptyFields?.[allocField]) {
        addIssue({
          field: allocField,
          row: i,
          col: j,
          message: `Allocation for ${pLabel}, Resource ${rLabel} cannot be empty.`,
        });
      } else if (!Number.isFinite(allocVal) || !Number.isInteger(allocVal) || allocVal < 0) {
        addIssue({
          field: allocField,
          row: i,
          col: j,
          message: `Allocation for ${pLabel}, Resource ${rLabel} must be a non-negative integer.`,
        });
      } else if (allocVal > MAX_RESOURCE_VALUE) {
        addIssue({
          field: allocField,
          row: i,
          col: j,
          message: `Allocation for ${pLabel}, Resource ${rLabel} cannot exceed ${MAX_RESOURCE_VALUE}.`,
        });
      }

      if (draftEmptyFields?.[maxField]) {
        addIssue({
          field: maxField,
          row: i,
          col: j,
          message: `Maximum demand for ${pLabel}, Resource ${rLabel} cannot be empty.`,
        });
      } else if (!Number.isFinite(maxVal) || !Number.isInteger(maxVal) || maxVal < 0) {
        addIssue({
          field: maxField,
          row: i,
          col: j,
          message: `Maximum demand for ${pLabel}, Resource ${rLabel} must be a non-negative integer.`,
        });
      } else if (maxVal > MAX_RESOURCE_VALUE) {
        addIssue({
          field: maxField,
          row: i,
          col: j,
          message: `Maximum demand for ${pLabel}, Resource ${rLabel} cannot exceed ${MAX_RESOURCE_VALUE}.`,
        });
      }

      if (isValidNonNegativeInt(allocVal) && isValidNonNegativeInt(maxVal) && allocVal > maxVal) {
        addIssue({
          field: allocField,
          row: i,
          col: j,
          message: `Allocation for ${pLabel}, Resource ${rLabel} (${allocVal}) cannot exceed its maximum demand (${maxVal}).`,
        });
      }
    }
  }

  const { totalAllocated, computedAvailable, impliedTotal } = resolveResourceVectors(config);

  if (config.inputMode === 'available') {
    for (let j = 0; j < rCount; j++) {
      const rLabel = config.resourceNames[j]?.trim() || `R${j}`;
      const availField = `available-${j}`;
      const val = config.available[j];

      if (draftEmptyFields?.[availField]) {
        addIssue({
          field: availField,
          col: j,
          message: `Available instances for Resource ${rLabel} cannot be empty.`,
        });
      } else if (!Number.isFinite(val) || !Number.isInteger(val)) {
        addIssue({
          field: availField,
          col: j,
          message: `Available instances for Resource ${rLabel} must be an integer.`,
        });
      } else if (val < 0) {
        addIssue({
          field: availField,
          col: j,
          message: `Available resources for Resource ${rLabel} cannot be negative.`,
        });
      } else if (val > MAX_RESOURCE_VALUE) {
        addIssue({
          field: availField,
          col: j,
          message: `Available resources for Resource ${rLabel} cannot exceed ${MAX_RESOURCE_VALUE}.`,
        });
      }
    }
  } else {
    const totals = config.totalResources ?? [];
    for (let j = 0; j < rCount; j++) {
      const rLabel = config.resourceNames[j]?.trim() || `R${j}`;
      const totalField = `total-${j}`;
      const totVal = totals[j];

      if (draftEmptyFields?.[totalField]) {
        addIssue({
          field: totalField,
          col: j,
          message: `Total instances for Resource ${rLabel} cannot be empty.`,
        });
      } else if (!Number.isFinite(totVal) || !Number.isInteger(totVal) || totVal < 0) {
        addIssue({
          field: totalField,
          col: j,
          message: `Total instances for Resource ${rLabel} must be a non-negative integer.`,
        });
      } else if (totVal > MAX_RESOURCE_VALUE) {
        addIssue({
          field: totalField,
          col: j,
          message: `Total instances for Resource ${rLabel} cannot exceed ${MAX_RESOURCE_VALUE}.`,
        });
      } else if (totalAllocated[j] > totVal) {
        addIssue({
          field: totalField,
          col: j,
          message: `Total allocated resources (${totalAllocated[j]}) exceed the configured resource instances (${totVal}) for Resource ${rLabel}.`,
        });
      }
    }
  }

  const need = calculateNeedMatrix(config.max, config.allocation);

  return {
    isValid: issues.length === 0,
    issues,
    fieldErrors,
    need,
    totalAllocated,
    computedAvailable,
    impliedTotal,
  };
}

