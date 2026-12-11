import { defaultProcessNames, defaultResourceNames } from '../algorithms/matrixValidation';
import { SystemConfig } from '../algorithms/simulationTypes';

export interface PresetExample {
  id: string;
  title: string;
  category: 'safety' | 'request';
  badge: string;
  badgeTone: 'emerald' | 'rose' | 'blue' | 'amber';
  description: string;
  expectedSummary: string;
  config: SystemConfig;
  requestPayload?: {
    processIndex: number;
    request: number[];
  };
}

export function createBlankConfig(processCount = 3, resourceCount = 3): SystemConfig {
  return {
    name: 'Custom Simulation',
    processNames: defaultProcessNames(processCount),
    resourceNames: defaultResourceNames(resourceCount),
    allocation: Array.from({ length: processCount }, () =>
      Array.from({ length: resourceCount }, () => 0)
    ),
    max: Array.from({ length: processCount }, () =>
      Array.from({ length: resourceCount }, () => 0)
    ),
    available: Array.from({ length: resourceCount }, () => 0),
    inputMode: 'available',
    totalResources: Array.from({ length: resourceCount }, () => 0),
  };
}

export const CLASSIC_SAFE_CONFIG: SystemConfig = {
  id: 'preset-classic-safe',
  name: 'Classic Safe State (5 Processes, 3 Resources)',
  processNames: ['P0', 'P1', 'P2', 'P3', 'P4'],
  resourceNames: ['A', 'B', 'C'],
  allocation: [
    [0, 1, 0],
    [2, 0, 0],
    [3, 0, 2],
    [2, 1, 1],
    [0, 0, 2],
  ],
  max: [
    [7, 5, 3],
    [3, 2, 2],
    [9, 0, 2],
    [2, 2, 2],
    [4, 3, 3],
  ],
  available: [3, 3, 2],
  inputMode: 'available',
  totalResources: [10, 5, 7],
};

export const UNSAFE_CONFIG: SystemConfig = {
  id: 'preset-unsafe',
  name: 'Unsafe State (2 Processes, 2 Resources)',
  processNames: ['P0', 'P1'],
  resourceNames: ['A', 'B'],
  allocation: [
    [1, 0],
    [0, 1],
  ],
  max: [
    [2, 0],
    [0, 2],
  ],
  available: [0, 0],
  inputMode: 'available',
  totalResources: [1, 1],
};

export const PRESET_EXAMPLES: PresetExample[] = [
  {
    id: 'classic-safe',
    title: 'Classic Safe State',
    category: 'safety',
    badge: 'Safe State',
    badgeTone: 'emerald',
    description:
      'Silberschatz textbook 5-process, 3-resource configuration with Available = [3, 3, 2].',
    expectedSummary: 'Expected valid safe sequence: P1 → P3 → P4 → P0 → P2',
    config: CLASSIC_SAFE_CONFIG,
  },
  {
    id: 'unsafe-state',
    title: 'Unsafe State',
    category: 'safety',
    badge: 'Unsafe State',
    badgeTone: 'rose',
    description:
      'Two processes each hold one resource and need one more, while Available = [0, 0].',
    expectedSummary: 'Expected result: UNSAFE (no process satisfies Need <= Work)',
    config: UNSAFE_CONFIG,
  },
  {
    id: 'request-granted',
    title: 'Resource Request Granted',
    category: 'request',
    badge: 'Request Safe',
    badgeTone: 'blue',
    description:
      'Loads the classic safe configuration and tests P1 requesting [1, 0, 2].',
    expectedSummary: 'Expected result: REQUEST GRANTED (Safe sequence P1 → P3 → P4 → P0 → P2)',
    config: {
      ...CLASSIC_SAFE_CONFIG,
      id: 'preset-request-granted',
      name: 'Classic Safe + P1 Request [1, 0, 2]',
    },
    requestPayload: {
      processIndex: 1,
      request: [1, 0, 2],
    },
  },
  {
    id: 'request-not-granted',
    title: 'Resource Request Delayed',
    category: 'request',
    badge: 'Unsafe Request',
    badgeTone: 'amber',
    description:
      'Loads the classic safe configuration and tests P0 requesting [0, 0, 2].',
    expectedSummary:
      'Expected result: REQUEST NOT GRANTED (within Need & Available, but leaves unsafe state; rolled back)',
    config: {
      ...CLASSIC_SAFE_CONFIG,
      id: 'preset-request-denied',
      name: 'Classic Safe + P0 Request [0, 0, 2]',
    },
    requestPayload: {
      processIndex: 0,
      request: [0, 0, 2],
    },
  },
];

