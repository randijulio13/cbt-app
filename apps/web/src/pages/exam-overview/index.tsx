import { useEffect, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import {
  Clock,
  BookOpen,
  AlertCircle,
  PlayCircle,
  Loader2,
} from "lucide-react";
import { api } from "../../lib/axios";

export function ExamOverview() {
  const { examId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const exam = location.state?.exam;
  const token = location.state?.token;
  const [isStarting, setIsStarting] = useState(false);

  useEffect(() => {
    console.log({ exam });
    if (!exam) {
      navigate("/exam/join");
    }
  }, [exam]);

  const handleStart = async () => {
    setIsStarting(true);
    try {
      const response = await api.post(`/exams/${examId}/start`);
      navigate(`/exam/${examId}`, { state: { session: response.data } });
    } catch (err) {
      console.error(err);
      alert("Failed to start exam. Please try again.");
    } finally {
      setIsStarting(false);
    }
  };

  const totalQuestions = Object.values(exam?.questionCounts || {}).reduce(
    (a: number, b: any) => a + (b as number),
    0,
  );

  return (
    <div className="max-w-4xl w-full mx-auto px-4 py-12">
      <div className="bg-card rounded-3xl shadow-2xl border border-border overflow-hidden animate-in fade-in zoom-in duration-500">
        {/* Header Header */}
        <div className="bg-gradient-to-r from-primary to-primary/80 p-8 md:p-12 text-primary-foreground">
          <h1 className="text-4xl md:text-5xl font-black mb-4 leading-tight">
            {exam?.title}
          </h1>
          <div className="flex flex-wrap gap-4 text-primary-foreground/90 font-medium">
            <div className="flex items-center gap-2 bg-white/10 px-4 py-2 rounded-full backdrop-blur-md">
              <Clock className="w-5 h-5" />
              <span>{exam?.durationMinutes} Minutes</span>
            </div>
            <div className="flex items-center gap-2 bg-white/10 px-4 py-2 rounded-full backdrop-blur-md">
              <BookOpen className="w-5 h-5" />
              <span>{totalQuestions} Questions Total</span>
            </div>
          </div>
        </div>

        <div className="p-8 md:p-12 space-y-10">
          {/* Description */}
          <section>
            <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
              <span className="w-2 h-8 bg-primary rounded-full"></span>
              Exam Description
            </h2>
            <p className="text-lg text-muted-foreground leading-relaxed whitespace-pre-wrap">
              {exam?.description || "No description provided for this exam?."}
            </p>
          </section>

          {/* Question Breakdown */}
          <section className="bg-muted/30 p-6 rounded-2xl border border-border/50">
            <h3 className="text-lg font-bold mb-4 uppercase tracking-widest text-muted-foreground">
              Question Distribution
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {Object.entries(exam?.questionCounts || {}).map(
                ([type, count]) => (
                  <div
                    key={type}
                    className="bg-card p-4 rounded-xl border border-border shadow-sm"
                  >
                    <span className="block text-3xl font-black text-primary mb-1">
                      {count as number}
                    </span>
                    <span className="text-sm font-bold uppercase text-muted-foreground">
                      {type.replace("_", " ")}
                    </span>
                  </div>
                ),
              )}
            </div>
          </section>

          {/* Important Rules */}
          <section className="bg-amber-500/5 p-6 rounded-2xl border border-amber-500/20">
            <h3 className="text-amber-600 font-bold mb-4 flex items-center gap-2">
              <AlertCircle className="w-5 h-5" />
              IMPORTANT INSTRUCTIONS
            </h3>
            <ul className="space-y-3 text-muted-foreground font-medium">
              <li className="flex gap-3">
                <span className="text-amber-500 font-bold">•</span>
                Ensure a stable internet connection throughout the session.
              </li>
              <li className="flex gap-3">
                <span className="text-amber-500 font-bold">•</span>
                Do not switch browser tabs or minimize the window.
              </li>
              <li className="flex gap-3">
                <span className="text-amber-500 font-bold">•</span>
                The timer will start immediately after you click "Start Exam".
              </li>
            </ul>
          </section>

          {/* Actions */}
          <div className="flex flex-col items-center pt-6">
            <button
              onClick={handleStart}
              disabled={isStarting}
              className="group bg-primary text-primary-foreground text-2xl font-black px-12 py-5 rounded-2xl shadow-2xl shadow-primary/40 hover:scale-105 active:scale-95 transition-all flex items-center gap-4 disabled:opacity-50 disabled:scale-100"
            >
              {isStarting ? (
                <Loader2 className="w-8 h-8 animate-spin" />
              ) : (
                <PlayCircle className="w-8 h-8 group-hover:rotate-12 transition-transform" />
              )}
              {isStarting ? "PREPARING..." : "START EXAM NOW"}
            </button>
            <p className="mt-6 text-sm text-muted-foreground font-medium italic">
              By starting, you agree to follow the exam regulations.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
