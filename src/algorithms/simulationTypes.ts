export type ProcessStatus =
  | 'waiting'
  | 'evaluating'
  | 'eligible'
  | 'executing'
  | 'completed'
  | 'unable';

export type ResourceInputMode = 'available' | 'total';

export interface SystemConfig {
  id?: string;
  name: string;
  processNames: string[];
  resourceNames: string[];
  allocation: number[][];
  max: number[][];
  available: number[];
  inputMode: ResourceInputMode;
  totalResources?: number[];
}

export interface NeedComparisonItem {
  resourceIndex: number;
  resourceName: string;
  need: number;
  work: number;
  satisfied: boolean;
}

export interface StepExplanation {
  headline: string;
  summary: string;
  comparisons: NeedComparisonItem[];
  formulaLines: string[];
  detailLines: string[];
}

export type StepPhase =
  | 'initial'
  | 'evaluate_ineligible'
  | 'evaluate_eligible_execute'
  | 'complete_safe'
  | 'complete_unsafe';

export interface SimulationStepSnapshot {
  stepIndex: number;
  phase: StepPhase;
  passNumber: number;
  currentProcessIndex: number | null;
  eligibleProcessIndices: number[];
  workBefore: number[];
  workAfter: number[];
  finish: boolean[];
  processStatuses: ProcessStatus[];
  safeSequence: number[];
  releasedAllocation: number[] | null;
  explanation: StepExplanation;
}

export interface SafetyResult {
  isSafe: boolean;
  safeSequence: number[];
  safeSequenceNames: string[];
  hasMultipleSequences: boolean;
  sequenceCountSample: number;
  steps: SimulationStepSnapshot[];
  unfinishedProcesses: number[];
  finalWork: number[];
  need: number[][];
  summaryExplanation: string;
}

export type ResourceRequestOutcome = 'GRANTED' | 'WAITING' | 'INVALID' | 'UNSAFE';

export interface RequestConditionCheck {
  id: 'need_check' | 'available_check' | 'safety_check';
  title: string;
  passed: boolean;
  message: string;
  details: string[];
}

export interface ResourceRequestResult {
  outcome: ResourceRequestOutcome;
  processIndex: number;
  processName: string;
  request: number[];
  originalAvailable: number[];
  originalAllocation: number[][];
  originalNeed: number[][];
  temporaryAvailable: number[] | null;
  temporaryAllocation: number[][] | null;
  temporaryNeed: number[][] | null;
  committedConfig: SystemConfig | null;
  safetyResult: SafetyResult | null;
  conditionChecks: RequestConditionCheck[];
  title: string;
  explanation: string;
}

export interface ValidationIssue {
  field: string;
  row?: number;
  col?: number;
  message: string;
}

export interface ValidationResult {
  isValid: boolean;
  issues: ValidationIssue[];
  fieldErrors: Record<string, string>;
  need: number[][];
  totalAllocated: number[];
  computedAvailable: number[];
  impliedTotal: number[];
}

export interface SimulationHistoryRecord {
  id: string;
  timestamp: string;
  name: string;
  processCount: number;
  resourceCount: number;
  isSafe: boolean;
  safeSequenceNames: string[];
  config: SystemConfig;
  mode: 'safety' | 'request';
  requestSummary?: string;
}

export interface SavedConfigurationRecord {
  id: string;
  name: string;
  updatedAt: string;
  config: SystemConfig;
}

