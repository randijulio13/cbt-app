import { useEffect, useState } from "react";
import { useLocation, useNavigate, useParams, Link } from "react-router-dom";
import {
  Clock,
  Play,
  Loader2,
  Layers,
  HelpCircle,
  ShieldAlert,
  Info,
} from "lucide-react";
import { api } from "../../lib/axios";
import { DashboardLayout } from "../../components/DashboardLayout";
import { PageHeader } from "../../components/PageHeader";

export function ExamOverview() {
  const { examId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const exam = location.state?.exam;
  const token = location.state?.token;
  const [isStarting, setIsStarting] = useState(false);

  useEffect(() => {
    if (!exam) {
      navigate("/exam/join");
    }
  }, [exam, navigate]);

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
    <DashboardLayout>
      <PageHeader
        title="Exam Ready?"
        subtitle="Please review the following information and rules carefully before you begin your examination session."
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: "Join Exam", href: "/exam/join" },
          { label: "Overview" },
        ]}
      />

      <div className="max-w-4xl mx-auto w-full space-y-10">
        {/* Exam Details Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-card p-6 rounded-2xl border border-border shadow-md group hover:border-primary/50 transition-all">
            <div className="size-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary mb-4 group-hover:scale-110 transition-transform">
              <Layers className="w-6 h-6" />
            </div>
            <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">
              Subject
            </p>
            <h3 className="text-lg font-bold text-foreground mt-1 truncate">
              {exam?.title}
            </h3>
          </div>

          <div className="bg-card p-6 rounded-2xl border border-border shadow-md group hover:border-primary/50 transition-all">
            <div className="size-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary mb-4 group-hover:scale-110 transition-transform">
              <Clock className="w-6 h-6" />
            </div>
            <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">
              Duration
            </p>
            <h3 className="text-lg font-bold text-foreground mt-1">
              {exam?.durationMinutes} Minutes
            </h3>
          </div>

          <div className="bg-card p-6 rounded-2xl border border-border shadow-md group hover:border-primary/50 transition-all">
            <div className="size-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary mb-4 group-hover:scale-110 transition-transform">
              <HelpCircle className="w-6 h-6" />
            </div>
            <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">
              Total Questions
            </p>
            <h3 className="text-lg font-bold text-foreground mt-1">
              {totalQuestions} Questions
            </h3>
          </div>
        </div>

        {/* Instructions Card */}
        <div className="bg-card rounded-[2.5rem] border border-border shadow-2xl overflow-hidden">
          <div className="p-8 border-b border-border flex items-center gap-4 bg-muted/30">
            <div className="p-3 bg-amber-500/10 rounded-xl text-amber-500">
              <ShieldAlert className="w-7 h-7" />
            </div>
            <h2 className="text-2xl font-black tracking-tight text-foreground">
              Examination Rules & Instructions
            </h2>
          </div>

          <div className="p-10 space-y-8">
            <div className="flex gap-6">
              <div className="flex-shrink-0 size-10 rounded-2xl bg-muted flex items-center justify-center text-sm font-black text-primary border border-primary/20">
                1
              </div>
              <p className="text-muted-foreground font-medium pt-1.5 leading-relaxed">
                Once you click{" "}
                <span className="text-foreground font-black italic underline decoration-primary/30 underline-offset-4">
                  "Start Examination Now"
                </span>
                , the timer will begin and cannot be paused or stopped under any
                circumstances.
              </p>
            </div>

            <div className="flex gap-6">
              <div className="flex-shrink-0 size-10 rounded-2xl bg-muted flex items-center justify-center text-sm font-black text-primary border border-primary/20">
                2
              </div>
              <p className="text-muted-foreground font-medium pt-1.5 leading-relaxed">
                Switching tabs, minimizing the browser window, or attempting to
                use external resources will be recorded by AI proctoring and may
                lead to immediate disqualification.
              </p>
            </div>

            <div className="flex gap-6">
              <div className="flex-shrink-0 size-10 rounded-2xl bg-muted flex items-center justify-center text-sm font-black text-primary border border-primary/20">
                3
              </div>
              <p className="text-muted-foreground font-medium pt-1.5 leading-relaxed">
                Ensure you have a stable internet connection. In case of
                unexpected power or network failure, your progress is saved
                every minute automatically.
              </p>
            </div>

            <div className="flex gap-6">
              <div className="flex-shrink-0 size-10 rounded-2xl bg-muted flex items-center justify-center text-sm font-black text-primary border border-primary/20">
                4
              </div>
              <p className="text-muted-foreground font-medium pt-1.5 leading-relaxed">
                All questions are multiple-choice. Use the navigation panel on
                the dashboard to jump between questions or flag them for later
                review.
              </p>
            </div>
          </div>

          <div className="px-10 py-6 bg-primary/5 flex items-start gap-4 border-t border-border">
            <Info className="w-5 h-5 text-primary shrink-0 mt-0.5" />
            <p className="text-xs text-muted-foreground font-bold italic leading-relaxed opacity-70">
              By starting the exam, you acknowledge that you have read and agree
              to comply with the institution's academic integrity policies and
              examination regulations.
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col items-center gap-8 pt-4">
          <button
            onClick={handleStart}
            disabled={isStarting}
            className="w-full md:w-auto min-w-[360px] h-20 bg-primary text-primary-foreground text-xl font-black rounded-3xl shadow-[0_20px_50px_rgba(var(--primary),0.3)] hover:bg-primary/90 hover:scale-[1.03] active:scale-95 transition-all flex items-center justify-center gap-4 group disabled:opacity-50 disabled:grayscale uppercase tracking-widest px-8"
          >
            {isStarting ? (
              <>
                <Loader2 className="size-7 animate-spin" />
                <span>PREPARING...</span>
              </>
            ) : (
              <>
                <span>Start Examination Now</span>
                <Play className="size-6 fill-current group-hover:translate-x-1 transition-transform" />
              </>
            )}
          </button>

          <Link
            to="/"
            className="text-muted-foreground font-black hover:text-primary transition-colors uppercase tracking-[0.2em] text-xs border-b border-transparent hover:border-primary/30 pb-1"
          >
            Cancel and Return to Dashboard
          </Link>
        </div>

      </div>
    </DashboardLayout>
  );
}
