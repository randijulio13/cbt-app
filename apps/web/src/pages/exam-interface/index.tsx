import { useState, useEffect, useCallback } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import { api } from "../../lib/axios";
import { ExamSession, Question, Option } from "@cbt/shared";
import { Flag } from "lucide-react";
import { ExamTimer } from "./components/ExamTimer";
import { QuestionCard } from "./components/QuestionCard";
import { ExamNavigation } from "./components/ExamNavigation";
import { useAntiCheat } from "../../hooks/useAntiCheat";

export function ExamInterface() {
  const { examId } = useParams<{ examId: string }>();
  const navigate = useNavigate();
  const location = useLocation();

  const [session, setSession] = useState<ExamSession | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<{
    [key: string]: string;
  }>({});
  const [flaggedQuestions, setFlaggedQuestions] = useState<{
    [key: string]: boolean;
  }>({});
  const [loading, setLoading] = useState(true);

  const fetchSessionData = useCallback(
    async (existingSession?: ExamSession) => {
      try {
        const data =
          existingSession || (await api.get(`/exams/session/${examId}`)).data;
        console.log({ data });
        setSession(data);

        // Map questions to the shuffled order
        const orderedQuestions = data.shuffledQuestions
          .map((id: string) => data.exam.questions.find((q: any) => q.id === id))
          .filter(Boolean);

        setQuestions(orderedQuestions);

        // Restore answers and flags from DB
        const initialAnswers: { [key: string]: string } = {};
        const initialFlags: { [key: string]: boolean } = {};
        data.responses.forEach((resp: any) => {
          if (resp.selectedOption?.id || resp.essayAnswer) {
            initialAnswers[resp.question.id] =
              resp.selectedOption?.id || resp.essayAnswer || "";
          }
          if (resp.isFlagged) {
            initialFlags[resp.question.id] = true;
          }
        });
        setSelectedAnswers(initialAnswers);
        setFlaggedQuestions(initialFlags);
      } catch (err) {
        console.error("Error: " + err);
        navigate(`/exam/${examId}/overview`);
      } finally {
        setLoading(false);
      }
    },
    [examId, navigate],
  );

  useEffect(() => {
    if (location.state?.session) {
      fetchSessionData(location.state.session);
    } else {
      fetchSessionData();
    }
  }, [fetchSessionData, location.state?.session]);

  const logViolation = useCallback(
    async (type: string, metadata?: string) => {
      if (!session) return;
      try {
        await api.post(`/exams/session/${examId}/log`, {
          type,
          metadata,
        });
      } catch (err) {
        console.error("Failed to log violation", err);
      }
    },
    [session],
  );

  useAntiCheat({
    onViolation: (type, msg) => logViolation(type, msg),
    enabled: !!session && session.status === "in_progress",
  });

  const handleSelectOption = async (answer: string) => {
    if (!session || !questions[currentQuestionIndex]) return;
    const currentQuestion = questions[currentQuestionIndex];

    // Optimistic update
    setSelectedAnswers((prev) => ({
      ...prev,
      [currentQuestion.id]: answer,
    }));

    try {
      await api.post(`/exams/session/${examId}/answer`, {
        questionId: currentQuestion.id,
        optionId: currentQuestion.type === "essay" ? undefined : answer,
        essayAnswer: currentQuestion.type === "essay" ? answer : undefined,
        isFlagged: flaggedQuestions[currentQuestion.id] || false,
      });
    } catch (err) {
      console.error("Failed to save answer", err);
    }
  };

  const handleToggleFlag = async () => {
    if (!session || !questions[currentQuestionIndex]) return;
    const currentQuestion = questions[currentQuestionIndex];
    const newFlagStatus = !flaggedQuestions[currentQuestion.id];

    setFlaggedQuestions((prev) => ({
      ...prev,
      [currentQuestion.id]: newFlagStatus,
    }));

    try {
      await api.post(`/exams/session/${examId}/flag`, {
        questionId: currentQuestion.id,
        isFlagged: newFlagStatus,
      });
    } catch (err) {
      console.error("Failed to toggle flag", err);
    }
  };

  const handleFinish = async () => {
    if (!confirm("Are you sure you want to finish the exam?")) return;
    try {
      setLoading(true);
      await api.post(`/exams/session/${examId}/finish`);
      alert("Exam finished successfully!");
      navigate("/"); // Or a submission success page
    } catch (err) {
      console.error("Failed to finish exam", err);
      alert("Failed to finish exam. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleTimeUp = async () => {
    try {
      await api.post(`/exams/session/${examId}/timeout`);
      alert("Time is up! Submitting your exam...");
      navigate("/");
    } catch (err) {
      console.error("Failed to handle timeout", err);
      navigate("/");
    }
  };

  if (loading || !session)
    return (
      <div className="min-h-screen flex items-center justify-center font-black animate-pulse">
        LOADING EXAM...
      </div>
    );

  const currentQuestion = questions[currentQuestionIndex];
  const timeLeft = Math.max(
    0,
    Math.floor((new Date(session.endTime).getTime() - Date.now()) / 1000),
  );
  const shuffledOptionIds = session.shuffledOptions[currentQuestion.id] || [];

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      {/* Header */}
      <header className="bg-card border-b border-border p-6 flex justify-between items-center sticky top-0 z-10 shadow-sm">
        <div>
          <h1 className="text-xl font-black tracking-tighter">
            {session.exam.title}
          </h1>
          <p className="text-xs font-bold text-muted-foreground uppercase opacity-60">
            Session ID: {session.id}
          </p>
        </div>
        <ExamTimer endTime={session.endTime} onTimeUp={handleTimeUp} />
      </header>

      <main className="flex-1 p-8 grid grid-cols-1 lg:grid-cols-4 gap-8 max-w-7xl mx-auto w-full">
        {/* Main Question Area */}
        <div className="lg:col-span-3 space-y-8">
          <QuestionCard
            question={currentQuestion}
            index={currentQuestionIndex}
            shuffledOptionIds={shuffledOptionIds}
            selectedOptionId={selectedAnswers[currentQuestion.id]}
            onSelectOption={handleSelectOption}
          />

          <div className="flex justify-between items-center bg-card p-4 rounded-2xl border border-border shadow-md">
            <button
              disabled={currentQuestionIndex === 0}
              onClick={() => setCurrentQuestionIndex((prev) => prev - 1)}
              className="px-6 py-3 rounded-xl font-black bg-muted hover:bg-muted/80 disabled:opacity-30 transition-all hover:-translate-x-1"
            >
              PREVIOUS
            </button>
            <button
              onClick={handleToggleFlag}
              className={`flex items-center gap-2 px-6 py-3 rounded-xl font-black transition-all ${
                flaggedQuestions[currentQuestion.id]
                  ? "bg-orange-500 text-white shadow-lg shadow-orange-500/30"
                  : "bg-muted text-muted-foreground hover:bg-orange-500/10 hover:text-orange-500"
              }`}
            >
              <Flag
                className={`w-5 h-5 ${flaggedQuestions[currentQuestion.id] ? "fill-current" : ""}`}
              />
              {flaggedQuestions[currentQuestion.id]
                ? "FLAGGED"
                : "FLAG FOR REVIEW"}
            </button>
            <div className="text-sm font-black text-muted-foreground hidden sm:block">
              {currentQuestionIndex + 1} OF {questions.length}
            </div>
            <button
              disabled={currentQuestionIndex === questions.length - 1}
              onClick={() => setCurrentQuestionIndex((prev) => prev + 1)}
              className="px-6 py-3 rounded-xl font-black bg-primary text-primary-foreground hover:shadow-lg disabled:opacity-30 transition-all hover:translate-x-1"
            >
              NEXT
            </button>
          </div>
        </div>

        {/* Sidebar Navigation */}
        <aside className="space-y-6">
          <div className="bg-card p-6 rounded-3xl border border-border shadow-xl">
            <h3 className="text-sm font-black mb-6 uppercase tracking-widest text-muted-foreground">
              Question Map
            </h3>
            <ExamNavigation
              totalQuestions={questions.length}
              currentIndex={currentQuestionIndex}
              answeredIndices={Object.keys(selectedAnswers).map((id) =>
                questions.findIndex((q) => q.id === id),
              )}
              flaggedIndices={Object.keys(flaggedQuestions)
                .filter((id) => flaggedQuestions[id])
                .map((id) => questions.findIndex((q) => q.id === id))}
              onPageChange={setCurrentQuestionIndex}
            />
          </div>

          <button 
            onClick={handleFinish}
            disabled={loading}
            className="w-full bg-red-500 text-white py-4 rounded-2xl font-black shadow-lg hover:bg-red-600 transition-all hover:scale-105 disabled:opacity-50"
          >
            {loading ? "SUBMITTING..." : "FINISH EXAM"}
          </button>
        </aside>
      </main>
    </div>
  );
}
