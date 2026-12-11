import { describe, expect, it } from 'vitest';
import { CLASSIC_SAFE_CONFIG } from '../../data/presets';
import {
  calculateNeedMatrix,
  cloneSystemConfig,
  hasDataInRemovedDimensions,
  resizeSystemConfig,
  switchResourceInputMode,
  validateSystemConfig,
} from '../matrixValidation';

describe('Matrix Validation and Configuration Helpers', () => {
  it('calculates Need = Max - Allocation accurately', () => {
    const need = calculateNeedMatrix(
      CLASSIC_SAFE_CONFIG.max,
      CLASSIC_SAFE_CONFIG.allocation
    );
    expect(need).toEqual([
      [7, 4, 3],
      [1, 2, 2],
      [6, 0, 0],
      [0, 1, 1],
      [4, 3, 1],
    ]);
  });

  it('flags Allocation exceeding Max with process and resource names', () => {
    const cfg = cloneSystemConfig(CLASSIC_SAFE_CONFIG);
    cfg.allocation[1][1] = 5; // Max[1][1] is 2
    const res = validateSystemConfig(cfg);
    expect(res.isValid).toBe(false);
    expect(res.fieldErrors['allocation-1-1']).toContain('P1');
    expect(res.fieldErrors['allocation-1-1']).toContain('B');
    expect(res.fieldErrors['allocation-1-1']).toContain('cannot exceed its maximum demand');
  });

  it('flags negative Available resources', () => {
    const cfg = cloneSystemConfig(CLASSIC_SAFE_CONFIG);
    cfg.available[0] = -1;
    const res = validateSystemConfig(cfg);
    expect(res.isValid).toBe(false);
    expect(res.fieldErrors['available-0']).toContain('cannot be negative');
  });

  it('computes Available from Total Resources and validates overflow', () => {
    const switched = switchResourceInputMode(CLASSIC_SAFE_CONFIG, 'total');
    expect(switched.totalResources).toEqual([10, 5, 7]);
    expect(switched.available).toEqual([3, 3, 2]);

    // Total allocated is [7, 2, 5]; setting total[0] = 6 should fail
    switched.totalResources![0] = 6;
    const res = validateSystemConfig(switched);
    expect(res.isValid).toBe(false);
    expect(res.fieldErrors['total-0']).toContain('exceed the configured resource instances');
  });

  it('preserves existing data on resize and detects non-zero removed data', () => {
    expect(hasDataInRemovedDimensions(CLASSIC_SAFE_CONFIG, 4, 3)).toBe(true);
    expect(hasDataInRemovedDimensions(CLASSIC_SAFE_CONFIG, 5, 2)).toBe(true);
    expect(hasDataInRemovedDimensions(CLASSIC_SAFE_CONFIG, 6, 4)).toBe(false);

    const expanded = resizeSystemConfig(CLASSIC_SAFE_CONFIG, 6, 4);
    expect(expanded.processNames).toEqual(['P0', 'P1', 'P2', 'P3', 'P4', 'P5']);
    expect(expanded.resourceNames).toEqual(['A', 'B', 'C', 'D']);
    expect(expanded.allocation[0]).toEqual([0, 1, 0, 0]);
    expect(expanded.allocation[5]).toEqual([0, 0, 0, 0]);
  });
});

