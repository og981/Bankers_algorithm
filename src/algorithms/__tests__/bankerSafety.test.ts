import { describe, expect, it } from 'vitest';
import { CLASSIC_SAFE_CONFIG, UNSAFE_CONFIG } from '../../data/presets';
import {
  isNeedSatisfied,
  runSafetyAlgorithm,
} from '../bankerSafety';
import { executeChosenEligibleProcess, createInteractiveSession, stepBackward, stepForward } from '../simulationEngine';
import { SystemConfig } from '../simulationTypes';

describe("Banker's Safety Algorithm", () => {
  it('1. identifies Classic Safe State and produces expected safe sequence', () => {
    const result = runSafetyAlgorithm(CLASSIC_SAFE_CONFIG);
    expect(result.isSafe).toBe(true);
    expect(result.safeSequenceNames).toEqual(['P1', 'P3', 'P4', 'P0', 'P2']);
    expect(result.hasMultipleSequences).toBe(true);
    expect(result.finalWork).toEqual([10, 5, 7]);
    expect(result.unfinishedProcesses).toEqual([]);
  });

  it('2. identifies Unsafe State when no process can satisfy Need <= Work', () => {
    const result = runSafetyAlgorithm(UNSAFE_CONFIG);
    expect(result.isSafe).toBe(false);
    expect(result.safeSequence).toEqual([]);
    expect(result.unfinishedProcesses).toEqual([0, 1]);
    expect(result.summaryExplanation).toContain('UNSAFE STATE');
    expect(result.summaryExplanation).toContain('does not necessarily mean an actual deadlock');
  });

  it('3. handles configuration where no process is initially executable', () => {
    const config: SystemConfig = {
      name: 'No Initial Executable',
      processNames: ['P0', 'P1', 'P2'],
      resourceNames: ['A', 'B', 'C'],
      allocation: [
        [1, 0, 0],
        [0, 2, 0],
        [0, 0, 1],
      ],
      max: [
        [3, 2, 1],
        [2, 3, 2],
        [1, 2, 3],
      ],
      available: [0, 0, 1],
      inputMode: 'available',
    };
    const result = runSafetyAlgorithm(config);
    expect(result.isSafe).toBe(false);
    expect(result.steps[0].eligibleProcessIndices).toEqual([]);
    expect(result.unfinishedProcesses).toEqual([0, 1, 2]);
  });

  it('4. handles single process configuration (safe and unsafe)', () => {
    const safeSingle: SystemConfig = {
      name: 'Single Safe',
      processNames: ['P0'],
      resourceNames: ['A', 'B'],
      allocation: [[1, 2]],
      max: [[3, 4]],
      available: [2, 2],
      inputMode: 'available',
    };
    const safeRes = runSafetyAlgorithm(safeSingle);
    expect(safeRes.isSafe).toBe(true);
    expect(safeRes.safeSequenceNames).toEqual(['P0']);
    expect(safeRes.finalWork).toEqual([3, 4]);

    const unsafeSingle: SystemConfig = {
      ...safeSingle,
      available: [1, 2],
    };
    const unsafeRes = runSafetyAlgorithm(unsafeSingle);
    expect(unsafeRes.isSafe).toBe(false);
    expect(unsafeRes.unfinishedProcesses).toEqual([0]);
  });

  it('5. handles single resource type configuration', () => {
    const singleRes: SystemConfig = {
      name: 'Single Resource',
      processNames: ['P0', 'P1', 'P2'],
      resourceNames: ['CPU'],
      allocation: [[2], [1], [3]],
      max: [[6], [2], [4]],
      available: [1],
      inputMode: 'available',
    };
    // Need: P0=[4], P1=[1], P2=[1]. Available=[1]
    // P1 runs -> Work=2; P2 runs -> Work=5; P0 runs -> Work=7
    const res = runSafetyAlgorithm(singleRes);
    expect(res.isSafe).toBe(true);
    expect(res.safeSequenceNames).toEqual(['P1', 'P2', 'P0']);
    expect(res.finalWork).toEqual([7]);
  });

  it('6. handles multiple resource types (5 resources)', () => {
    const multiRes: SystemConfig = {
      name: '5 Resources',
      processNames: ['P0', 'P1', 'P2'],
      resourceNames: ['A', 'B', 'C', 'D', 'E'],
      allocation: [
        [1, 0, 2, 1, 0],
        [0, 1, 1, 0, 2],
        [2, 1, 0, 1, 1],
      ],
      max: [
        [2, 2, 3, 2, 1],
        [1, 1, 1, 1, 2],
        [3, 2, 2, 2, 2],
      ],
      available: [1, 0, 0, 1, 0],
      inputMode: 'available',
    };
    // Need: P0=[1,2,1,1,1], P1=[1,0,0,1,0], P2=[1,1,2,1,1]
    // P1 eligible -> Work=[1,1,1,1,2]
    // P0 needs B=2 > 1, P2 needs C=2 > 1 -> unsafe
    const res = runSafetyAlgorithm(multiRes);
    expect(res.isSafe).toBe(false);
    expect(res.safeSequenceNames).toEqual(['P1']);
    expect(res.unfinishedProcesses).toEqual([0, 2]);
  });

  it('7. detects multiple possible safe sequences', () => {
    const res = runSafetyAlgorithm(CLASSIC_SAFE_CONFIG);
    expect(res.hasMultipleSequences).toBe(true);
    expect(res.sequenceCountSample).toBeGreaterThan(1);

    // Also test manual selection of alternative eligible process P3 first
    const { session } = createInteractiveSession(CLASSIC_SAFE_CONFIG);
    const chosenSession = executeChosenEligibleProcess(session, 3);
    const lastStep = chosenSession.history[chosenSession.history.length - 1];
    expect(lastStep.phase).toBe('complete_safe');
    expect(lastStep.safeSequence[0]).toBe(3);
  });

  it('8. handles all processes already having zero Need', () => {
    const zeroNeed: SystemConfig = {
      name: 'All Zero Need',
      processNames: ['P0', 'P1', 'P2'],
      resourceNames: ['A', 'B'],
      allocation: [
        [1, 2],
        [2, 1],
        [0, 3],
      ],
      max: [
        [1, 2],
        [2, 1],
        [0, 3],
      ],
      available: [0, 0],
      inputMode: 'available',
    };
    const res = runSafetyAlgorithm(zeroNeed);
    expect(res.isSafe).toBe(true);
    expect(res.safeSequenceNames).toEqual(['P0', 'P1', 'P2']);
    expect(res.finalWork).toEqual([3, 6]);
  });

  it('9. uses element-wise comparison rather than lexicographical comparison', () => {
    expect(isNeedSatisfied([1, 5, 1], [3, 4, 2])).toBe(false);
    expect(isNeedSatisfied([3, 4, 2], [3, 4, 2])).toBe(true);
  });

  it('10. preserves original matrices and supports exact Previous Step rollback', () => {
    const snapshotBefore = JSON.stringify(CLASSIC_SAFE_CONFIG);
    const { session } = createInteractiveSession(CLASSIC_SAFE_CONFIG);
    expect(JSON.stringify(CLASSIC_SAFE_CONFIG)).toBe(snapshotBefore);

    const s1 = stepForward(session);
    const s2 = stepForward(s1);
    const s3 = stepForward(s2);
    expect(s3.cursor).toBe(3);
    const backTo2 = stepBackward(s3);
    expect(backTo2.cursor).toBe(2);
    expect(backTo2.history[backTo2.cursor]).toEqual(s2.history[s2.cursor]);
    expect(backTo2.history[backTo2.cursor].workAfter).toEqual(s2.history[s2.cursor].workAfter);
    expect(backTo2.history[backTo2.cursor].safeSequence).toEqual(s2.history[s2.cursor].safeSequence);
  });

  it('11. throws on invalid matrix dimensions', () => {
    const invalid: SystemConfig = {
      name: 'Bad Dimensions',
      processNames: ['P0', 'P1'],
      resourceNames: ['A', 'B'],
      allocation: [[0, 1]],
      max: [
        [1, 1],
        [1, 1],
      ],
      available: [1, 1],
      inputMode: 'available',
    };
    expect(() => runSafetyAlgorithm(invalid)).toThrow();
  });
});

