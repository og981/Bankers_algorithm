export type QuizCategory =
  | 'Basic Definitions'
  | 'Calculate Need Matrix'
  | 'Compare Need and Work'
  | 'Identify Next Executable Process'
  | 'Find Safe Sequence'
  | 'Safe vs Unsafe State'
  | 'Resource Request Decisions'
  | 'Deadlock Avoidance Concepts';

export type QuizFormat = 'multiple_choice' | 'true_false' | 'numerical' | 'matrix';
export type QuizDifficulty = 'Beginner' | 'Intermediate' | 'Advanced';

export interface QuizQuestion {
  id: string;
  category: QuizCategory;
  format: QuizFormat;
  difficulty: QuizDifficulty;
  prompt: string;
  matrixData?: {
    headers: string[];
    rows: { label: string; values: (string | number)[] }[];
    caption?: string;
  };
  options?: string[];
  correctAnswer: string;
  numericalTolerance?: number;
  explanation: string;
}

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'q1',
    category: 'Basic Definitions',
    format: 'multiple_choice',
    difficulty: 'Beginner',
    prompt: 'Who developed the Banker’s Algorithm for deadlock avoidance?',
    options: [
      'Edsger W. Dijkstra',
      'Andrew S. Tanenbaum',
      'Donald E. Knuth',
      'Alan Turing',
    ],
    correctAnswer: 'Edsger W. Dijkstra',
    explanation:
      'Edsger Dijkstra introduced the Banker’s Algorithm in 1965 for the THE multiprogramming system, modeling how a banker safely allocates lines of credit.',
  },
  {
    id: 'q2',
    category: 'Basic Definitions',
    format: 'multiple_choice',
    difficulty: 'Beginner',
    prompt: 'Why is the algorithm called the "Banker’s Algorithm"?',
    options: [
      'It models how a banker never allocates cash such that no customer can finish their loan needs',
      'It was originally written to compute bank interest rates',
      'It guarantees zero CPU idle time using financial queuing theory',
      'It encrypts process memory banks using round-robin scheduling',
    ],
    correctAnswer:
      'It models how a banker never allocates cash such that no customer can finish their loan needs',
    explanation:
      'A banker must ensure that granting a loan request never leaves the bank unable to satisfy at least one customer’s remaining credit limit so loans eventually get repaid.',
  },
  {
    id: 'q3',
    category: 'Calculate Need Matrix',
    format: 'multiple_choice',
    difficulty: 'Beginner',
    prompt: 'Which formula correctly defines the Need matrix for process i and resource j?',
    options: [
      'Need[i][j] = Max[i][j] - Allocation[i][j]',
      'Need[i][j] = Allocation[i][j] - Max[i][j]',
      'Need[i][j] = Available[j] - Allocation[i][j]',
      'Need[i][j] = Max[i][j] + Allocation[i][j]',
    ],
    correctAnswer: 'Need[i][j] = Max[i][j] - Allocation[i][j]',
    explanation:
      'Need represents how many additional instances a process may still request to reach its declared Maximum demand: Need = Max - Allocation.',
  },
  {
    id: 'q4',
    category: 'Calculate Need Matrix',
    format: 'numerical',
    difficulty: 'Beginner',
    prompt:
      'Process P2 has Max = [6, 4, 3] and Allocation = [2, 1, 3]. What is P2’s remaining Need for Resource A (first resource)?',
    correctAnswer: '4',
    explanation:
      'Need[P2][A] = Max[P2][A] - Allocation[P2][A] = 6 - 2 = 4. The full Need vector for P2 is [4, 3, 0].',
  },
  {
    id: 'q5',
    category: 'Calculate Need Matrix',
    format: 'matrix',
    difficulty: 'Intermediate',
    prompt: 'Given the Allocation and Max rows below, what is the Need vector for P1?',
    matrixData: {
      headers: ['Process', 'Alloc (A, B, C)', 'Max (A, B, C)'],
      rows: [
        { label: 'P0', values: ['[0, 1, 0]', '[7, 5, 3]'] },
        { label: 'P1', values: ['[2, 1, 1]', '[5, 4, 3]'] },
      ],
    },
    options: ['[3, 3, 2]', '[7, 5, 4]', '[3, 2, 2]', '[2, 3, 2]'],
    correctAnswer: '[3, 3, 2]',
    explanation:
      'Subtract element-wise: [5 - 2, 4 - 1, 3 - 1] = [3, 3, 2].',
  },
  {
    id: 'q6',
    category: 'Compare Need and Work',
    format: 'true_false',
    difficulty: 'Beginner',
    prompt:
      'True or False: If Need[i] = [1, 4, 2] and Work = [3, 3, 2], process Pi is eligible to execute.',
    options: ['True', 'False'],
    correctAnswer: 'False',
    explanation:
      'False. Need <= Work must hold for EVERY resource type element-wise. Here, for the second resource, 4 <= 3 is false, so Pi cannot execute yet.',
  },
  {
    id: 'q7',
    category: 'Compare Need and Work',
    format: 'multiple_choice',
    difficulty: 'Intermediate',
    prompt:
      'Given Work = [2, 3, 1], which of the following Need vectors satisfies Need <= Work?',
    options: ['[2, 2, 1]', '[1, 4, 0]', '[2, 3, 2]', '[3, 0, 0]'],
    correctAnswer: '[2, 2, 1]',
    explanation:
      '[2, 2, 1] <= [2, 3, 1] holds for all three positions (2<=2, 2<=3, 1<=1). All other options exceed Work in at least one resource.',
  },
  {
    id: 'q8',
    category: 'Identify Next Executable Process',
    format: 'matrix',
    difficulty: 'Intermediate',
    prompt:
      'Currently Work = [2, 1, 2] and all processes have Finish = false. Which process is eligible to execute next?',
    matrixData: {
      headers: ['Process', 'Allocation', 'Need'],
      rows: [
        { label: 'P0', values: ['[1, 1, 0]', '[3, 1, 1]'] },
        { label: 'P1', values: ['[2, 0, 1]', '[1, 1, 2]'] },
        { label: 'P2', values: ['[0, 2, 1]', '[2, 2, 0]'] },
      ],
    },
    options: ['P0', 'P1', 'P2', 'None of them'],
    correctAnswer: 'P1',
    explanation:
      'Check Need <= Work=[2, 1, 2]: P0 needs A=3>2 (No); P1 needs [1,1,2] <= [2,1,2] (Yes); P2 needs B=2>1 (No). Only P1 is eligible.',
  },
  {
    id: 'q9',
    category: 'Identify Next Executable Process',
    format: 'numerical',
    difficulty: 'Intermediate',
    prompt:
      'Suppose Work = [3, 2, 1] and process P1 (with Allocation = [2, 1, 4] and Need = [1, 2, 1]) completes. What will the new Work value for Resource C (third resource) be?',
    correctAnswer: '5',
    explanation:
      'When P1 completes, Work = Old Work + P1 Allocation = [3, 2, 1] + [2, 1, 4] = [5, 3, 5]. Thus Resource C becomes 5.',
  },
  {
    id: 'q10',
    category: 'Find Safe Sequence',
    format: 'matrix',
    difficulty: 'Intermediate',
    prompt:
      'With Available = [1, 1], find the valid safe sequence for the system below.',
    matrixData: {
      headers: ['Process', 'Allocation (A, B)', 'Max (A, B)'],
      rows: [
        { label: 'P0', values: ['[1, 0]', '[3, 2]'] },
        { label: 'P1', values: ['[0, 1]', '[1, 2]'] },
        { label: 'P2', values: ['[2, 1]', '[3, 2]'] },
      ],
      caption: 'Need: P0=[2,2], P1=[1,1], P2=[1,1]',
    },
    options: [
      'P1 → P2 → P0',
      'P0 → P1 → P2',
      'P2 → P0 → P1',
      'No safe sequence exists (Unsafe)',
    ],
    correctAnswer: 'P1 → P2 → P0',
    explanation:
      'Need: P0=[2,2], P1=[1,1], P2=[1,1]. Start Work=[1,1]. P1 runs -> Work=[1,2]. P2 runs ([1,1]<=[1,2]) -> Work=[3,3]. P0 runs ([2,2]<=[3,3]) -> Work=[4,3]. Sequence: P1 → P2 → P0 (or P2 → P1 → P0).',
  },
  {
    id: 'q11',
    category: 'Find Safe Sequence',
    format: 'matrix',
    difficulty: 'Advanced',
    prompt:
      'Given Available = [2, 1, 0] and the table below, which safe sequence is valid?',
    matrixData: {
      headers: ['Process', 'Alloc (A, B, C)', 'Need (A, B, C)'],
      rows: [
        { label: 'P0', values: ['[1, 0, 1]', '[2, 1, 1]'] },
        { label: 'P1', values: ['[2, 1, 2]', '[1, 1, 0]'] },
        { label: 'P2', values: ['[0, 1, 0]', '[2, 0, 2]'] },
      ],
    },
    options: [
      'P1 → P0 → P2',
      'P0 → P1 → P2',
      'P2 → P1 → P0',
      'System is Unsafe',
    ],
    correctAnswer: 'P1 → P0 → P2',
    explanation:
      'Start Work=[2,1,0]. Only P1 ([1,1,0]<=[2,1,0]) can execute -> Work=[4,2,2]. Next P0 ([2,1,1]<=[4,2,2]) -> Work=[5,2,3]. Next P2 ([2,0,2]<=[5,2,3]) -> Work=[5,3,3].',
  },
  {
    id: 'q12',
    category: 'Safe vs Unsafe State',
    format: 'true_false',
    difficulty: 'Beginner',
    prompt:
      'True or False: Entering an unsafe state means a deadlock has already occurred.',
    options: ['True', 'False'],
    correctAnswer: 'False',
    explanation:
      'False. An unsafe state means the OS can no longer guarantee that all processes can finish if they request their maximum remaining need. Deadlock only occurs if processes actually make requests that exhaust available resources cyclically.',
  },
  {
    id: 'q13',
    category: 'Safe vs Unsafe State',
    format: 'matrix',
    difficulty: 'Intermediate',
    prompt:
      'Determine whether the following 2-process system with Available = [0, 1] is Safe or Unsafe.',
    matrixData: {
      headers: ['Process', 'Allocation', 'Max'],
      rows: [
        { label: 'P0', values: ['[1, 0]', '[2, 1]'] },
        { label: 'P1', values: ['[1, 1]', '[2, 2]'] },
      ],
    },
    options: ['Safe State', 'Unsafe State'],
    correctAnswer: 'Unsafe State',
    explanation:
      'Need[P0] = [1, 1] and Need[P1] = [1, 1]. Available = [0, 1]. Neither process has A=1 available, so no process can satisfy Need <= Work. The system is UNSAFE.',
  },
  {
    id: 'q14',
    category: 'Safe vs Unsafe State',
    format: 'true_false',
    difficulty: 'Intermediate',
    prompt:
      'True or False: A safe state guarantees that deadlock cannot occur as long as the OS stays in safe states.',
    options: ['True', 'False'],
    correctAnswer: 'True',
    explanation:
      'True. By definition, a safe state has at least one sequence allowing every process to obtain its maximum resources and finish.',
  },
  {
    id: 'q15',
    category: 'Resource Request Decisions',
    format: 'multiple_choice',
    difficulty: 'Intermediate',
    prompt:
      'What is the VERY FIRST condition checked in Banker’s Resource Request Algorithm when process Pi submits Request[i]?',
    options: [
      'Request[i] <= Need[i]',
      'Request[i] <= Available',
      'Request[i] <= Allocation[i]',
      'Run the Safety Algorithm immediately',
    ],
    correctAnswer: 'Request[i] <= Need[i]',
    explanation:
      'First, the OS verifies Request[i] <= Need[i] to make sure the process has not exceeded its declared maximum claim (an invalid error condition).',
  },
  {
    id: 'q16',
    category: 'Resource Request Decisions',
    format: 'multiple_choice',
    difficulty: 'Intermediate',
    prompt:
      'If Request[i] <= Need[i] is true, but Request[i] <= Available is false, what should the operating system do?',
    options: [
      'Force Pi to wait until enough resources become available',
      'Terminate Pi immediately for making an invalid request',
      'Grant the request using negative Available values',
      'Skip the safety check and update Allocation',
    ],
    correctAnswer: 'Force Pi to wait until enough resources become available',
    explanation:
      'The request is legitimate (within Need), but resources are temporarily unavailable, so Pi must wait.',
  },
  {
    id: 'q17',
    category: 'Resource Request Decisions',
    format: 'matrix',
    difficulty: 'Advanced',
    prompt:
      'In the Classic Safe State (Available = [3, 3, 2]), P0 has Need = [7, 4, 3]. If P0 requests [0, 0, 2], what is the outcome?',
    matrixData: {
      headers: ['Check', 'Values'],
      rows: [
        { label: 'Request <= Need?', values: ['[0, 0, 2] <= [7, 4, 3] (Yes)'] },
        { label: 'Request <= Available?', values: ['[0, 0, 2] <= [3, 3, 2] (Yes)'] },
        { label: 'Temp Available', values: ['[3, 3, 0]'] },
      ],
      caption: 'Remaining Needs after temp alloc: P0=[7,4,1], P1=[1,2,2], P2=[6,0,0], P3=[0,1,1], P4=[4,3,1]',
    },
    options: [
      'Not Granted & Rolled Back (Temporary state is Unsafe)',
      'Granted Immediately (Safe sequence exists)',
      'Invalid Request (Exceeds Need)',
      'Waiting (Insufficient Available)',
    ],
    correctAnswer: 'Not Granted & Rolled Back (Temporary state is Unsafe)',
    explanation:
      'With Available’ = [3, 3, 0], C=0 means P1 (needs C=2), P3 (needs C=1), P4 (needs C=1), and P0 (needs C=1) cannot run, and P2 needs A=6>3. No process can finish, so the temporary allocation is UNSAFE and must be rolled back.',
  },
  {
    id: 'q18',
    category: 'Resource Request Decisions',
    format: 'multiple_choice',
    difficulty: 'Advanced',
    prompt:
      'During the Resource Request Algorithm, how are Allocation, Need, and Available temporarily modified before running the safety check?',
    options: [
      'Available = Available - Request; Allocation[i] = Allocation[i] + Request; Need[i] = Need[i] - Request',
      'Available = Available + Request; Allocation[i] = Allocation[i] - Request; Need[i] = Need[i] + Request',
      'Available = Available - Request; Allocation[i] = Allocation[i] + Request; Need[i] unchanged',
      'Work = Work + Request; Max[i] = Max[i] - Request',
    ],
    correctAnswer:
      'Available = Available - Request; Allocation[i] = Allocation[i] + Request; Need[i] = Need[i] - Request',
    explanation:
      'Granting Request moves those units from Available into Allocation[i], which reduces remaining Need[i] by the same amount.',
  },
  {
    id: 'q19',
    category: 'Deadlock Avoidance Concepts',
    format: 'multiple_choice',
    difficulty: 'Beginner',
    prompt:
      'Which advance information does Banker’s Algorithm require from every process before execution?',
    options: [
      'The maximum number of instances of each resource type it may ever need',
      'The exact CPU burst time of every thread',
      'The exact order in which processes will terminate',
      'The priority number of the user owning the process',
    ],
    correctAnswer:
      'The maximum number of instances of each resource type it may ever need',
    explanation:
      'Deadlock avoidance requires a priori knowledge of each process’s Maximum resource claim so Need = Max - Allocation can be computed.',
  },
  {
    id: 'q20',
    category: 'Deadlock Avoidance Concepts',
    format: 'numerical',
    difficulty: 'Intermediate',
    prompt:
      'What is the worst-case time complexity exponent in terms of processes n (with m resource types) for the standard Banker’s Safety Algorithm: O(m × n^k)? Enter the value of k.',
    correctAnswer: '2',
    explanation:
      'In the worst case, each pass finds only 1 eligible process after scanning up to n processes, taking up to n passes × n checks × m vector comparisons = O(m × n²), so k = 2.',
  },
  {
    id: 'q21',
    category: 'Compare Need and Work',
    format: 'numerical',
    difficulty: 'Beginner',
    prompt:
      'A system has 3 resource types with Total = [10, 5, 7] and Total Allocated across all processes = [7, 2, 5]. How many instances of Resource A are currently Available?',
    correctAnswer: '3',
    explanation:
      'Available = Total - Total Allocated = [10 - 7, 5 - 2, 7 - 5] = [3, 3, 2]. Resource A has 3 available instances.',
  },
  {
    id: 'q22',
    category: 'Deadlock Avoidance Concepts',
    format: 'true_false',
    difficulty: 'Intermediate',
    prompt:
      'True or False: During the Safety Algorithm, releasing Allocation[i] into Work permanently deletes those allocations from the system’s Allocation matrix.',
    options: ['True', 'False'],
    correctAnswer: 'False',
    explanation:
      'False. Releasing Allocation[i] into Work is a hypothetical simulation ("if Pi finishes, it would return its resources"). The real Allocation matrix is never modified by a safety check.',
  },
];

