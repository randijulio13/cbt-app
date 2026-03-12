import { useState, useEffect, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { api } from "../../lib/axios";
import { ExamSession, Question, seededShuffle } from "@cbt/shared";
import { Flag, Shield } from "lucide-react";
import { motion } from "framer-motion";
import { ExamTimer } from "./components/ExamTimer";
import { QuestionCard } from "./components/QuestionCard";
import { ExamNavigation } from "./components/ExamNavigation";
import { useAlertStore } from "../../hooks/useAlertStore";
import { GlobalAlertDialog } from "../../components/GlobalAlertDialog";
import { ResultAnalyticsModal } from "./components/ResultAnalyticsModal";

export function ExamInterface() {
  const { examId } = useParams<{ examId: string }>();
  const navigate = useNavigate();
  const { showAlert } = useAlertStore();

  const [session, setSession] = useState<ExamSession | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [isSaving, setIsSaving] = useState(false);
  const [pendingAnswer, setPendingAnswer] = useState<{
    questionId: string;
    answer: string;
  } | null>(null);
  const [selectedAnswers, setSelectedAnswers] = useState<{
    [key: string]: string;
  }>({});
  const [flaggedQuestions, setFlaggedQuestions] = useState<{
    [key: string]: boolean;
  }>({});
  const [loading, setLoading] = useState(true);
  const [isResultModalOpen, setIsResultModalOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(
    document.fullscreenElement !== null,
  );

  const fetchSessionData = useCallback(
    async (existingSession?: ExamSession) => {
      try {
        const data =
          existingSession || (await api.get(`/exams/session/${examId}`)).data;
        setSession(data);

        // Map questions to the shuffled order using seed
        const orderedQuestions = seededShuffle<Question>(
          data.exam.questions,
          data.seed,
        );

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
    fetchSessionData();
  }, [fetchSessionData]);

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

  useEffect(() => {
    // Request fullscreen on mount
    const enterFullscreen = async () => {
      try {
        if (!document.fullscreenElement) {
          await document.documentElement.requestFullscreen();
        }
      } catch (err) {
        console.error("Failed to enter fullscreen", err);
      }
    };

    const handleFsChange = () => {
      setIsFullscreen(document.fullscreenElement !== null);
    };

    if (session?.status === "in_progress") {
      enterFullscreen();
      document.addEventListener("fullscreenchange", handleFsChange);
    }

    return () => {
      document.removeEventListener("fullscreenchange", handleFsChange);
      // Exit fullscreen on unmount
      if (document.fullscreenElement) {
        document
          .exitFullscreen()
          .catch((err) => console.error("Failed to exit fullscreen", err));
      }
    };
  }, [session?.status]);

  const forceFullscreen = async () => {
    try {
      await document.documentElement.requestFullscreen();
    } catch (err) {
      console.error("Failed to enter fullscreen", err);
    }
  };

  const saveAnswer = async (
    questionId: string,
    answer: string,
    isEssay: boolean,
  ) => {
    if (!session) return;
    setIsSaving(true);
    try {
      await api.post(`/exams/session/${examId}/answer`, {
        questionId,
        optionId: isEssay ? undefined : answer,
        essayAnswer: isEssay ? answer : undefined,
        isFlagged: flaggedQuestions[questionId] || false,
      });
      setPendingAnswer(null);
    } catch (err) {
      console.error("Failed to save answer", err);
    } finally {
      setIsSaving(false);
    }
  };

  const syncPendingAnswer = async () => {
    if (pendingAnswer) {
      await saveAnswer(pendingAnswer.questionId, pendingAnswer.answer, true);
    }
  };

  const handleSelectOption = async (answer: string) => {
    if (!session || !questions[currentQuestionIndex]) return;
    const currentQuestion = questions[currentQuestionIndex];
    const isEssay = currentQuestion.type === "essay";

    // Optimistic update for UI state
    setSelectedAnswers((prev) => ({
      ...prev,
      [currentQuestion.id]: answer,
    }));

    if (isEssay) {
      // Set pending state for essay
      setPendingAnswer({ questionId: currentQuestion.id, answer });
    } else {
      // Immediate save for multiple choice
      await saveAnswer(currentQuestion.id, answer, false);
    }
  };

  // Debounce effect for essay answers
  useEffect(() => {
    if (!pendingAnswer) return;

    const timer = setTimeout(() => {
      saveAnswer(pendingAnswer.questionId, pendingAnswer.answer, true);
    }, 1000);

    return () => clearTimeout(timer);
  }, [pendingAnswer]);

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
    showAlert({
      title: "Finish Examination?",
      description:
        "Are you sure you want to finish the exam? This action cannot be undone and your answers will be submitted for final assessment.",
      type: "warning",
      actionLabel: "Yes, Finish Exam",
      cancelLabel: "Not Yet",
      onAction: async () => {
        try {
          setLoading(true);
          await syncPendingAnswer();
          await api.post(`/exams/session/${examId}/finish`);

          // Refresh session data to get final scores and status
          await fetchSessionData();
          setIsResultModalOpen(true);
        } catch (err) {
          console.error("Failed to finish exam", err);
          showAlert({
            title: "Submission Failed",
            description:
              "There was an error while submitting your exam. Please try again or contact the proctor.",
            type: "error",
          });
        } finally {
          setLoading(false);
        }
      },
    });
  };

  const handleTimeUp = async () => {
    try {
      await api.post(`/exams/session/${examId}/timeout`);
      showAlert({
        title: "Time Is Up!",
        description:
          "Your time has expired. Your examination has been automatically submitted.",
        type: "warning",
        actionLabel: "I Understand",
        onAction: () => navigate("/"),
      });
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

  // No longer needed to pass shuffledOptionIds separately as QuestionCard will handle it via seed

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
            seed={session.seed}
            selectedOptionId={selectedAnswers[currentQuestion.id]}
            onSelectOption={handleSelectOption}
          />

          <div className="flex justify-between items-center bg-card p-4 rounded-2xl border border-border shadow-md">
            <button
              disabled={currentQuestionIndex === 0}
              onClick={async () => {
                await syncPendingAnswer();
                setCurrentQuestionIndex((prev) => prev - 1);
              }}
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
            <div className="flex flex-col items-center">
              <div className="text-sm font-black text-muted-foreground hidden sm:block">
                {currentQuestionIndex + 1} OF {questions.length}
              </div>
              {isSaving && (
                <div className="text-[10px] font-black text-primary animate-pulse uppercase tracking-widest mt-1">
                  Saving Progress...
                </div>
              )}
            </div>
            <button
              disabled={currentQuestionIndex === questions.length - 1}
              onClick={async () => {
                await syncPendingAnswer();
                setCurrentQuestionIndex((prev) => prev + 1);
              }}
              className="px-6 py-3 rounded-xl font-black bg-primary text-primary-foreground hover:shadow-lg disabled:opacity-30 transition-all hover:translate-x-1"
            >
              NEXT
            </button>
          </div>
        </div>

        {/* Sidebar Navigation */}
        <aside className="space-y-6 lg:col-span-1">
          <ExamNavigation
            totalQuestions={questions.length}
            currentIndex={currentQuestionIndex}
            answeredIndices={Object.keys(selectedAnswers).map((id) =>
              questions.findIndex((q) => q.id === id),
            )}
            flaggedIndices={Object.keys(flaggedQuestions)
              .filter((id) => flaggedQuestions[id])
              .map((id) => questions.findIndex((q) => q.id === id))}
            onPageChange={async (index) => {
              await syncPendingAnswer();
              setCurrentQuestionIndex(index);
            }}
          />

          <button
            onClick={handleFinish}
            disabled={loading}
            className="w-full bg-red-500 text-white py-4 rounded-2xl font-black shadow-lg hover:bg-red-600 transition-all hover:scale-105 disabled:opacity-50"
          >
            {loading ? "SUBMITTING..." : "FINISH EXAM"}
          </button>
        </aside>
      </main>
      <GlobalAlertDialog />
      {session && (
        <ResultAnalyticsModal
          isOpen={isResultModalOpen}
          onClose={() => navigate("/")}
          session={session}
        />
      )}

      {/* Strict Fullscreen Overlay */}
      {!isFullscreen && session?.status === "in_progress" && (
        <div className="fixed items-center inset-0 z-[100] bg-background/95 backdrop-blur-xl flex flex-items-center justify-center p-6 text-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="max-w-md w-full bg-card p-10 rounded-[3rem] border border-border shadow-2xl space-y-8"
          >
            <div className="w-20 h-20 bg-primary/10 rounded-3xl flex items-center justify-center mx-auto text-primary">
              <Shield className="w-10 h-10" />
            </div>
            <div className="space-y-2">
              <h2 className="text-3xl font-black tracking-tighter">
                Security Protocol
              </h2>
              <p className="text-muted-foreground font-medium">
                Fullscreen mode is required for this examination. Please
                re-enter fullscreen to continue.
              </p>
            </div>
            <button
              onClick={forceFullscreen}
              className="w-full bg-primary text-primary-foreground py-5 rounded-2xl font-black text-lg hover:shadow-xl transition-all active:scale-95"
            >
              RE-ENTER FULLSCREEN
            </button>
          </motion.div>
        </div>
      )}
    </div>
  );
}
