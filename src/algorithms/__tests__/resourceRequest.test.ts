import { describe, expect, it } from 'vitest';
import { CLASSIC_SAFE_CONFIG } from '../../data/presets';
import { cloneSystemConfig } from '../matrixValidation';
import { evaluateResourceRequest } from '../resourceRequest';

describe("Banker's Resource Request Algorithm", () => {
  it('1. grants valid and safe request (Classic P1 requests [1, 0, 2])', () => {
    const base = cloneSystemConfig(CLASSIC_SAFE_CONFIG);
    const result = evaluateResourceRequest(base, 1, [1, 0, 2]);
    expect(result.outcome).toBe('GRANTED');
    expect(result.title).toContain('REQUEST GRANTED');
    expect(result.temporaryAvailable).toEqual([2, 3, 0]);
    expect(result.temporaryAllocation?.[1]).toEqual([3, 0, 2]);
    expect(result.temporaryNeed?.[1]).toEqual([0, 2, 0]);
    expect(result.committedConfig).not.toBeNull();
    expect(result.safetyResult?.isSafe).toBe(true);
    // Original config must remain unmutated
    expect(base.available).toEqual([3, 3, 2]);
    expect(base.allocation[1]).toEqual([2, 0, 0]);
  });

  it('2. rejects request exceeding Need as INVALID', () => {
    const base = cloneSystemConfig(CLASSIC_SAFE_CONFIG);
    // P1 Need is [1, 2, 2], request [2, 0, 0] exceeds Need[0]=1
    const result = evaluateResourceRequest(base, 1, [2, 0, 0]);
    expect(result.outcome).toBe('INVALID');
    expect(result.title).toContain('REQUEST INVALID');
    expect(result.committedConfig).toBeNull();
    expect(result.temporaryAvailable).toBeNull();
    expect(result.conditionChecks[0].passed).toBe(false);
  });

  it('3. marks request exceeding Available as WAITING', () => {
    const base = cloneSystemConfig(CLASSIC_SAFE_CONFIG);
    // P0 Need is [7, 4, 3], Available is [3, 3, 2], request [3, 3, 3] <= Need, > Available
    const result = evaluateResourceRequest(base, 0, [3, 3, 3]);
    expect(result.outcome).toBe('WAITING');
    expect(result.title).toContain('REQUEST WAITING');
    expect(result.committedConfig).toBeNull();
    expect(result.conditionChecks[0].passed).toBe(true);
    expect(result.conditionChecks[1].passed).toBe(false);
  });

  it('4. rejects and rolls back request causing unsafe state (Classic P0 requests [0, 0, 2])', () => {
    const base = cloneSystemConfig(CLASSIC_SAFE_CONFIG);
    const beforeJson = JSON.stringify(base);
    const result = evaluateResourceRequest(base, 0, [0, 0, 2]);
    expect(result.outcome).toBe('UNSAFE');
    expect(result.title).toContain('REQUEST NOT GRANTED');
    expect(result.committedConfig).toBeNull();
    expect(result.safetyResult?.isSafe).toBe(false);
    // Verify original config untouched (complete rollback)
    expect(JSON.stringify(base)).toBe(beforeJson);
  });

  it('5. handles zero resource request cleanly', () => {
    const base = cloneSystemConfig(CLASSIC_SAFE_CONFIG);
    const result = evaluateResourceRequest(base, 0, [0, 0, 0]);
    expect(result.outcome).toBe('GRANTED');
    expect(result.committedConfig?.available).toEqual([3, 3, 2]);
  });

  it('6. supports multiple consecutive successful requests', () => {
    const first = evaluateResourceRequest(CLASSIC_SAFE_CONFIG, 1, [1, 0, 2]);
    expect(first.outcome).toBe('GRANTED');
    expect(first.committedConfig).not.toBeNull();

    // After P1 [1, 0, 2]: Available=[2, 3, 0], P4 Need=[4, 3, 1].
    // Let P4 request [0, 1, 0] -> Available'=[2, 2, 0], P4 Need'=[4, 2, 1], P1=[0,2,0], P3=[0,1,1] (P3 needs C=1 > 0 -> unsafe!)
    // Instead let P3 request [0, 1, 0] -> Available'=[2, 2, 0] -> P1 needs [0,2,0] <= [2,2,0], runs -> Work=[5,2,2] -> P3 runs -> P4 -> P0 -> P2!
    const second = evaluateResourceRequest(first.committedConfig!, 3, [0, 1, 0]);
    expect(second.outcome).toBe('GRANTED');
    expect(second.committedConfig?.available).toEqual([2, 2, 0]);
    expect(second.committedConfig?.allocation[3]).toEqual([2, 2, 1]);
  });

  it('7. preserves committed state if a subsequent request is rejected', () => {
    const first = evaluateResourceRequest(CLASSIC_SAFE_CONFIG, 1, [1, 0, 2]);
    const committed = first.committedConfig!;
    const snapshot = JSON.stringify(committed);

    // P4 requests [0, 2, 0] -> unsafe since Available'=[2, 1, 0], P1 needs [0, 2, 0] and P3 needs [0, 1, 1]
    const rejected = evaluateResourceRequest(committed, 4, [0, 2, 0]);
    expect(rejected.outcome).toBe('UNSAFE');
    expect(rejected.committedConfig).toBeNull();
    expect(JSON.stringify(committed)).toBe(snapshot);
  });
});

