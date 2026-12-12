import React, { useMemo, useState } from 'react';
import {
  HelpCircle,
  CheckCircle2,
  XCircle,
  Shuffle,
  RotateCcw,
  Trophy,
  ArrowRight,
  RefreshCw,
} from 'lucide-react';
import { QUIZ_QUESTIONS, QuizDifficulty, QuizQuestion } from '../data/quizQuestions';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';

function shuffleArray<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export const QuizPage: React.FC = () => {
  const [difficultyFilter, setDifficultyFilter] = useState<'All' | QuizDifficulty>('All');
  const [questionLimit, setQuestionLimit] = useState<number>(10);
  const [sessionSeed, setSessionSeed] = useState<number>(1);
  const [customPool, setCustomPool] = useState<QuizQuestion[] | null>(null);

  const activeQuestions = useMemo(() => {
    if (customPool) return customPool;
    const filtered =
      difficultyFilter === 'All'
        ? QUIZ_QUESTIONS
        : QUIZ_QUESTIONS.filter((q) => q.difficulty === difficultyFilter);
    void sessionSeed;
    return shuffleArray(filtered).slice(0, Math.min(questionLimit, filtered.length));
  }, [difficultyFilter, questionLimit, sessionSeed, customPool]);

  const [currentIdx, setCurrentIdx] = useState(0);
  const [userInput, setUserInput] = useState('');
  const [answers, setAnswers] = useState<
    Record<string, { selected: string; isCorrect: boolean }>
  >({});
  const [finished, setFinished] = useState(false);

  const currentQuestion = activeQuestions[currentIdx];
  const submittedRecord = currentQuestion ? answers[currentQuestion.id] : undefined;

  const totalAnswered = Object.keys(answers).length;
  const totalCorrect = Object.values(answers).filter((a) => a.isCorrect).length;

  const startNewQuiz = (
    nextDifficulty = difficultyFilter,
    nextLimit = questionLimit
  ) => {
    setDifficultyFilter(nextDifficulty);
    setQuestionLimit(nextLimit);
    setCustomPool(null);
    setSessionSeed((s) => s + 1);
    setCurrentIdx(0);
    setUserInput('');
    setAnswers({});
    setFinished(false);
  };

  const handleSubmitAnswer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentQuestion || submittedRecord || !userInput.trim()) return;

    const normalizedUser = userInput.trim().toLowerCase();
    const normalizedCorrect = currentQuestion.correctAnswer.trim().toLowerCase();
    const isCorrect =
      currentQuestion.format === 'numerical'
        ? Number(normalizedUser) === Number(normalizedCorrect)
        : normalizedUser === normalizedCorrect;

    setAnswers((prev) => ({
      ...prev,
      [currentQuestion.id]: {
        selected: userInput.trim(),
        isCorrect,
      },
    }));
  };

  const handleNext = () => {
    if (currentIdx < activeQuestions.length - 1) {
      const nextQ = activeQuestions[currentIdx + 1];
      setCurrentIdx((i) => i + 1);
      setUserInput(answers[nextQ.id]?.selected ?? '');
    } else {
      setFinished(true);
    }
  };

  const handleRetryIncorrect = () => {
    const incorrectOnes = activeQuestions.filter(
      (q) => answers[q.id] && !answers[q.id].isCorrect
    );
    if (incorrectOnes.length === 0) return;
    setCustomPool(shuffleArray(incorrectOnes));
    setCurrentIdx(0);
    setUserInput('');
    setAnswers({});
    setFinished(false);
  };

  const progressPct =
    activeQuestions.length > 0
      ? Math.round(((currentIdx + (submittedRecord ? 1 : 0)) / activeQuestions.length) * 100)
      : 0;

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="flex flex-wrap items-end justify-between gap-4 pb-5 border-b border-neutral-200">
        <div>
          <Badge tone="purple" className="mb-3">
            Exam Preparation • {QUIZ_QUESTIONS.length} Verified Questions
          </Badge>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-neutral-950 flex items-center gap-2.5">
            <HelpCircle className="w-7 h-7 text-[#DC2626]" />
            Practice &amp; Quiz Module
          </h1>
          <p className="mt-1.5 text-sm text-neutral-600">
            Test your understanding of Need matrices, Need &lt;= Work checks, safe sequences, and
            resource requests.
          </p>
        </div>

        <button
          type="button"
          onClick={() => startNewQuiz()}
          className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold border border-neutral-300 bg-white hover:border-neutral-950"
        >
          <Shuffle className="w-3.5 h-3.5" />
          New Randomized Set
        </button>
      </div>

      {/* Filters */}
      <Card>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-neutral-500">
              Difficulty:
            </span>
            {(['All', 'Beginner', 'Intermediate', 'Advanced'] as const).map((lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => startNewQuiz(lvl, questionLimit)}
                className={`px-3 py-1 text-xs font-semibold border transition-colors ${
                  difficultyFilter === lvl && !customPool
                    ? 'border-neutral-950 bg-neutral-950 text-white'
                    : 'border-neutral-300 text-neutral-700 hover:border-neutral-950'
                }`}
              >
                {lvl}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-neutral-500">
              Count:
            </span>
            {[5, 10, QUIZ_QUESTIONS.length].map((cnt) => (
              <button
                key={cnt}
                type="button"
                onClick={() => startNewQuiz(difficultyFilter, cnt)}
                className={`px-2.5 py-1 text-xs font-mono border ${
                  questionLimit === cnt && !customPool
                    ? 'border-neutral-950 bg-neutral-950 text-white font-semibold'
                    : 'border-neutral-300 text-neutral-700 hover:border-neutral-950'
                }`}
              >
                {cnt === QUIZ_QUESTIONS.length ? 'All' : cnt}
              </button>
            ))}
          </div>
        </div>
      </Card>

      {/* Final Score Screen */}
      {finished ? (
        <Card padding="lg" className="text-center space-y-5">
          <div className="w-14 h-14 border border-amber-300 bg-amber-50 text-amber-700 flex items-center justify-center mx-auto">
            <Trophy className="w-8 h-8" />
          </div>
          <div>
            <h2 className="text-2xl font-extrabold tracking-tight text-neutral-950">
              Quiz Complete!
            </h2>
            <p className="mt-1.5 text-sm text-neutral-600">
              You answered {totalCorrect} out of {activeQuestions.length} questions correctly (
              {activeQuestions.length > 0
                ? Math.round((totalCorrect / activeQuestions.length) * 100)
                : 0}
              %).
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            {totalCorrect < activeQuestions.length && (
              <button
                type="button"
                onClick={handleRetryIncorrect}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold bg-amber-600 text-white hover:bg-amber-700"
              >
                <RefreshCw className="w-4 h-4" />
                Retry Incorrect ({activeQuestions.length - totalCorrect})
              </button>
            )}
            <button
              type="button"
              onClick={() => startNewQuiz()}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold bg-neutral-950 text-white hover:bg-[#DC2626]"
            >
              <RotateCcw className="w-4 h-4" />
              Start Fresh Quiz
            </button>
          </div>
        </Card>
      ) : currentQuestion ? (
        <Card padding="lg" className="space-y-5">
          {/* Progress header */}
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2">
                <Badge tone="blue">
                  Question {currentIdx + 1} of {activeQuestions.length}
                </Badge>
                <Badge tone="slate">{currentQuestion.category}</Badge>
                <Badge
                  tone={
                    currentQuestion.difficulty === 'Beginner'
                      ? 'emerald'
                      : currentQuestion.difficulty === 'Intermediate'
                        ? 'amber'
                        : 'rose'
                  }
                >
                  {currentQuestion.difficulty}
                </Badge>
              </div>
              <span className="font-mono font-semibold text-neutral-600">
                Score: {totalCorrect} / {totalAnswered}
              </span>
            </div>
            <div className="h-1.5 w-full bg-neutral-200 overflow-hidden">
              <div
                className="h-full bg-neutral-950 transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>

          {/* Prompt */}
          <h2 className="text-base sm:text-lg font-bold tracking-tight text-neutral-950 leading-relaxed">
            {currentQuestion.prompt}
          </h2>

          {/* Optional Matrix Table inside question */}
          {currentQuestion.matrixData && (
            <div className="overflow-x-auto border border-neutral-200 bg-[#FAFAF8] p-3">
              <table className="w-full text-xs sm:text-sm font-mono text-left">
                <thead>
                  <tr className="border-b border-neutral-200 text-neutral-500">
                    {currentQuestion.matrixData.headers.map((h) => (
                      <th key={h} className="py-1.5 px-2">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-200">
                  {currentQuestion.matrixData.rows.map((row) => (
                    <tr key={row.label}>
                      <td className="py-1.5 px-2 font-semibold">{row.label}</td>
                      {row.values.map((val, idx) => (
                        <td key={idx} className="py-1.5 px-2">
                          {val}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
              {currentQuestion.matrixData.caption && (
                <p className="mt-2 text-xs font-mono text-neutral-600">
                  {currentQuestion.matrixData.caption}
                </p>
              )}
            </div>
          )}

          {/* Answer Input */}
          <form onSubmit={handleSubmitAnswer} className="space-y-4">
            {currentQuestion.format === 'numerical' ? (
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-500 mb-1.5">
                  Enter Numerical Answer:
                </label>
                <input
                  type="number"
                  step={1}
                  disabled={Boolean(submittedRecord)}
                  value={userInput}
                  onChange={(e) => setUserInput(e.target.value)}
                  placeholder="Type integer value..."
                  className="w-48 px-3 py-2 border border-neutral-300 bg-white font-mono text-sm focus:outline-none focus:border-neutral-950 focus:ring-1 focus:ring-neutral-950 disabled:opacity-70"
                />
              </div>
            ) : (
              <div className="space-y-2">
                {currentQuestion.options?.map((opt) => {
                  const isSelected = userInput === opt;
                  const isCorrectOption =
                    submittedRecord && opt === currentQuestion.correctAnswer;
                  const isWrongSelected =
                    submittedRecord && isSelected && !submittedRecord.isCorrect;

                  return (
                    <button
                      key={opt}
                      type="button"
                      disabled={Boolean(submittedRecord)}
                      onClick={() => setUserInput(opt)}
                      className={`w-full text-left px-4 py-3 border text-sm transition-colors flex items-center justify-between gap-2 ${
                        isCorrectOption
                          ? 'border-emerald-600 bg-emerald-50 text-emerald-950 font-semibold'
                          : isWrongSelected
                            ? 'border-[#DC2626] bg-red-50 text-red-950'
                            : isSelected
                              ? 'border-neutral-950 bg-neutral-950 text-white font-medium'
                              : 'border-neutral-200 bg-white hover:border-neutral-950'
                      }`}
                    >
                      <span>{opt}</span>
                      {isCorrectOption && (
                        <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                      )}
                      {isWrongSelected && (
                        <XCircle className="w-4 h-4 text-[#DC2626] shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>
            )}

            {/* Submit or Next */}
            {!submittedRecord ? (
              <button
                type="submit"
                disabled={!userInput.trim()}
                className="px-5 py-2.5 text-sm font-semibold bg-neutral-950 text-white hover:bg-[#DC2626] disabled:opacity-40 transition-colors"
              >
                Submit Answer
              </button>
            ) : (
              <div className="space-y-4">
                <div
                  className={`border border-l-4 p-4 text-sm ${
                    submittedRecord.isCorrect
                      ? 'border-emerald-300 border-l-emerald-600 bg-emerald-50 text-emerald-950'
                      : 'border-red-300 border-l-[#DC2626] bg-red-50 text-red-950'
                  }`}
                >
                  <p className="font-bold flex items-center gap-2">
                    {submittedRecord.isCorrect ? (
                      <>
                        <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                        Correct!
                      </>
                    ) : (
                      <>
                        <XCircle className="w-4 h-4 text-[#DC2626]" />
                        Incorrect — Correct Answer: {currentQuestion.correctAnswer}
                      </>
                    )}
                  </p>
                  <p className="mt-1.5 text-xs sm:text-sm leading-relaxed">
                    {currentQuestion.explanation}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleNext}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold bg-neutral-950 text-white hover:bg-[#DC2626] transition-colors"
                >
                  {currentIdx < activeQuestions.length - 1
                    ? 'Next Question'
                    : 'View Final Score'}
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </form>
        </Card>
      ) : null}
    </div>
  );
};
