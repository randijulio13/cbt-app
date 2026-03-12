import { useEffect, useState, useMemo } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { api } from "../../lib/axios";
import { DashboardLayout } from "../../components/DashboardLayout";
import { PageHeader } from "../../components/PageHeader";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  Legend,
} from "recharts";
import { motion } from "framer-motion";
import {
  CheckCircle2,
  XCircle,
  HelpCircle,
  Trophy,
  BarChart3,
  ArrowLeft,
  Calendar,
  Clock,
  ExternalLink,
  Flag,
} from "lucide-react";
import { ExamSession } from "@cbt/shared";

export function HistoryDetail() {
  const { sessionId } = useParams();
  const navigate = useNavigate();
  const [session, setSession] = useState<ExamSession | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchSessionDetails = async () => {
      try {
        const response = await api.get(`/exams/sessions/${sessionId}`);
        setSession(response.data);
      } catch (error) {
        console.error("Failed to fetch session details:", error);
      } finally {
        setIsLoading(false);
      }
    };

    if (sessionId) fetchSessionDetails();
  }, [sessionId]);

  const stats = useMemo(() => {
    if (!session) return null;
    const totalQuestions = session.exam.questions?.length || 0;
    const answeredCount = session.responses.length;
    const unansweredCount = totalQuestions - answeredCount;

    const correctCount = session.responses.filter((r) => r.score > 0).length;
    const incorrectCount = session.responses.filter(
      (r) => r.score <= 0 && r.selectedOption,
    ).length;
    const totalScore = session.responses.reduce((sum, r) => sum + r.score, 0);

    return {
      totalQuestions,
      answeredCount,
      unansweredCount,
      correctCount,
      incorrectCount,
      totalScore,
    };
  }, [session]);

  const pieData = useMemo(() => {
    if (!stats) return [];
    return [
      { name: "Correct", value: stats.correctCount, color: "#10b981" },
      { name: "Incorrect", value: stats.incorrectCount, color: "#ef4444" },
      { name: "Unanswered", value: stats.unansweredCount, color: "#94a3b8" },
    ];
  }, [stats]);

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="animate-pulse space-y-8">
          <div className="h-10 w-64 bg-muted rounded-lg" />
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="h-96 lg:col-span-2 bg-muted rounded-[3rem]" />
            <div className="h-96 bg-muted rounded-[3rem]" />
          </div>
        </div>
      </DashboardLayout>
    );
  }

  if (!session || !stats) {
    return (
      <DashboardLayout>
        <div className="text-center py-20">
          <h2 className="text-2xl font-black">Session not found</h2>
          <button onClick={() => navigate("/history")} className="mt-4 text-primary font-black uppercase tracking-widest hover:underline">
            Back to History
          </button>
        </div>
      </DashboardLayout>
    );
  }

  const completionRate = (stats.answeredCount / stats.totalQuestions) * 100;
  const accuracyRate = (stats.correctCount / stats.totalQuestions) * 100;

  return (
    <DashboardLayout>
      <PageHeader
        title="Performance Analytics"
        subtitle={`Detailed breakdown for ${session.exam.title}`}
        breadcrumbs={[
          { label: "Dashboard", href: "/" },
          { label: "History", href: "/history" },
          { label: "Result" },
        ]}
        actions={
          <button
            onClick={() => navigate("/history")}
            className="flex items-center gap-2 px-6 py-3 bg-card border border-border rounded-xl font-bold hover:bg-muted transition-all"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to List
          </button>
        }
      />

      <div className="space-y-10">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          {/* Column 1: Primary Score */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="lg:col-span-1"
          >
            <div className="h-full bg-card p-10 rounded-[3rem] border border-border shadow-xl flex flex-col justify-between relative overflow-hidden group">
              <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 transition-opacity">
                <Trophy className="w-32 h-32 text-primary" />
              </div>

              <div className="space-y-8 relative z-10">
                <div className="space-y-1">
                  <p className="text-xs font-black text-muted-foreground uppercase tracking-[0.2em]">
                    Final Achievement
                  </p>
                  <h3 className="text-8xl font-black text-primary tracking-tighter tabular-nums leading-none">
                    {stats.totalScore}
                  </h3>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-widest text-muted-foreground">
                    <span>Completion Progress</span>
                    <span>{Math.round(completionRate)}%</span>
                  </div>
                  <div className="h-4 w-full bg-muted rounded-full overflow-hidden p-1">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${completionRate}%` }}
                      transition={{ duration: 1 }}
                      className="h-full bg-gradient-to-r from-primary to-blue-500 rounded-full"
                    />
                  </div>
                  <p className="text-right text-[10px] font-black text-muted-foreground uppercase tracking-widest">
                    {stats.answeredCount} OF {stats.totalQuestions} ANSWERED
                  </p>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Column 2: Detailed Breakdown */}
          <div className="lg:col-span-1 grid grid-cols-1 gap-6">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-green-500/5 p-8 rounded-[2.5rem] border border-green-500/20 flex items-center justify-between group hover:bg-green-500/10 transition-colors"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-green-500" />
                  <p className="text-xs font-black text-green-600 uppercase tracking-widest">Correct</p>
                </div>
                <p className="text-4xl font-black text-green-700 tabular-nums">{stats.correctCount}</p>
              </div>
              <div className="text-[10px] font-black py-2 px-4 bg-green-500/10 rounded-full text-green-600 uppercase tracking-widest">SUCCESS</div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-red-500/5 p-8 rounded-[2.5rem] border border-red-500/20 flex items-center justify-between group hover:bg-red-500/10 transition-colors"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <XCircle className="w-5 h-5 text-red-500" />
                  <p className="text-xs font-black text-red-600 uppercase tracking-widest">Incorrect</p>
                </div>
                <p className="text-4xl font-black text-red-700 tabular-nums">{stats.incorrectCount}</p>
              </div>
              <div className="text-[10px] font-black py-2 px-4 bg-red-500/10 rounded-full text-red-600 uppercase tracking-widest">REVIEW</div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="bg-muted/50 p-8 rounded-[2.5rem] border border-border flex items-center justify-between group hover:bg-muted transition-colors"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <HelpCircle className="w-5 h-5 text-muted-foreground" />
                  <p className="text-xs font-black text-muted-foreground uppercase tracking-widest">Skipped</p>
                </div>
                <p className="text-4xl font-black tabular-nums">{stats.unansweredCount}</p>
              </div>
              <div className="text-[10px] font-black py-2 px-4 bg-background border border-border rounded-full text-muted-foreground uppercase tracking-widest">MISSED</div>
            </motion.div>
          </div>

          {/* Column 3: Visualization */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.4 }}
            className="lg:col-span-1 bg-card p-10 rounded-[3rem] border border-border shadow-sm flex flex-col items-center justify-center min-h-[400px]"
          >
            <div className="text-center mb-6 space-y-1">
              <h4 className="text-xl font-black tracking-tight">Performance Ratio</h4>
              <p className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em]">Accuracy Analysis</p>
            </div>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={85}
                    paddingAngle={8}
                    stroke="none"
                    dataKey="value"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      borderRadius: "24px",
                      border: "none",
                      boxShadow: "0 25px 50px -12px rgb(0 0 0 / 0.15)",
                      fontSize: "12px",
                      fontWeight: "900",
                    }}
                  />
                  <Legend
                    verticalAlign="bottom"
                    iconType="circle"
                    formatter={(value) => <span className="text-[10px] font-black uppercase text-muted-foreground tracking-widest ml-1">{value}</span>}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-6 text-center">
              <div className="text-3xl font-black text-primary">{Math.round(accuracyRate)}%</div>
              <div className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">Total Accuracy</div>
            </div>
          </motion.div>
        </div>

        {/* Info Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-card/50 p-8 rounded-[2.5rem] border border-border flex items-start gap-6">
            <div className="w-14 h-14 bg-primary/10 rounded-2xl flex items-center justify-center text-primary border border-primary/20 shrink-0">
               <Calendar className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">Exam Date</p>
              <h5 className="text-xl font-black">
                {new Date(session.createdAt).toLocaleDateString("en-US", {
                  weekday: 'long',
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric'
                })}
              </h5>
              <p className="text-xs text-muted-foreground font-medium">Session recorded on the production server</p>
            </div>
          </div>

          <div className="bg-card/50 p-8 rounded-[2.5rem] border border-border flex items-start gap-6">
            <div className="w-14 h-14 bg-primary/10 rounded-2xl flex items-center justify-center text-primary border border-primary/20 shrink-0">
               <Clock className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">Session Duration</p>
              <h5 className="text-xl font-black">
                {session.exam.durationMinutes} Minutes
              </h5>
              <p className="text-xs text-muted-foreground font-medium flex items-center gap-1">
                Started at {new Date(session.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </p>
            </div>
          </div>
      </div>

      {/* Detailed Question Breakdown */}
      <div className="pt-10 space-y-8">
        <div className="flex items-center justify-between px-2">
          <div className="space-y-1">
            <h3 className="text-3xl font-black tracking-tight">Question Breakdown</h3>
            <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest">In-depth review of every attempt</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 px-4 py-2 bg-card border border-border rounded-xl text-[10px] font-black uppercase tracking-widest">
              <span className="w-2 h-2 rounded-full bg-green-500" /> Correct
            </div>
            <div className="flex items-center gap-2 px-4 py-2 bg-card border border-border rounded-xl text-[10px] font-black uppercase tracking-widest">
              <span className="w-2 h-2 rounded-full bg-red-500" /> Incorrect
            </div>
            <div className="flex items-center gap-2 px-4 py-2 bg-card border border-border rounded-xl text-[10px] font-black uppercase tracking-widest">
              <span className="w-2 h-2 rounded-full bg-muted-foreground" /> Skipped
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6">
          {session.exam.questions?.map((question, index) => {
            const response = session.responses.find(r => r.question.id === question.id);
            const isCorrect = response && response.score > 0;
            const isAnswered = !!(response?.selectedOption || response?.essayAnswer);
            const isSkipped = !isAnswered;
            
            return (
              <div 
                key={question.id}
                className={`group bg-card rounded-[2.5rem] border p-8 transition-all hover:shadow-lg ${
                  isCorrect 
                  ? 'border-green-500/20 hover:border-green-500/40' 
                  : isSkipped 
                  ? 'border-border' 
                  : 'border-red-500/20 hover:border-red-500/40'
                }`}
              >
                <div className="flex flex-col md:flex-row gap-8">
                  <div className="flex flex-col items-center gap-4">
                    <div className={`w-14 h-14 rounded-2xl flex items-center justify-center font-black text-xl shadow-inner ${
                      isCorrect 
                      ? 'bg-green-500/10 text-green-600' 
                      : isSkipped 
                      ? 'bg-muted text-muted-foreground' 
                      : 'bg-red-500/10 text-red-600'
                    }`}>
                      {index + 1}
                    </div>
                    {response?.isFlagged && (
                      <div className="text-amber-500 flex flex-col items-center gap-1">
                        <Flag className="w-5 h-5 fill-amber-500" />
                        <span className="text-[8px] font-black uppercase tracking-widest">Flagged</span>
                      </div>
                    )}
                  </div>

                  <div className="flex-1 space-y-6">
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest bg-muted px-3 py-1 rounded-full">
                          {question.type} question
                        </span>
                        <div className="flex items-center gap-2">
                          {isCorrect ? (
                            <div className="flex items-center gap-2 text-green-600 bg-green-500/10 px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest">
                              <CheckCircle2 className="w-3 h-3" /> Correct
                            </div>
                          ) : isSkipped ? (
                             <div className="flex items-center gap-2 text-muted-foreground bg-muted px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest">
                              <HelpCircle className="w-3 h-3" /> Skipped
                            </div>
                          ) : (
                            <div className="flex items-center gap-2 text-red-600 bg-red-500/10 px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest">
                              <XCircle className="w-3 h-3" /> Incorrect
                            </div>
                          )}
                        </div>
                      </div>
                      <h4 className="text-xl font-bold leading-tight text-foreground/90">
                        {question.text}
                      </h4>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4">
                      {question.type !== 'essay' ? (
                        <div className="space-y-3">
                          <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">Your Selection</p>
                          <div className={`p-4 rounded-xl border font-medium text-sm flex items-center justify-between ${
                            isCorrect ? 'bg-green-500/5 border-green-500/20 text-green-700' : 
                            isSkipped ? 'bg-muted/50 border-border text-muted-foreground italic' :
                            'bg-red-500/5 border-red-500/20 text-red-700'
                          }`}>
                            {response?.selectedOption?.text || 'No option selected'}
                            {isCorrect && <CheckCircle2 className="w-4 h-4" />}
                            {!isCorrect && !isSkipped && <XCircle className="w-4 h-4" />}
                          </div>
                        </div>
                      ) : (
                        <div className="space-y-3 col-span-2">
                          <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">Your Essay Response</p>
                          <div className="p-6 rounded-2xl bg-muted/30 border border-border text-sm leading-relaxed whitespace-pre-wrap">
                            {response?.essayAnswer || <span className="italic text-muted-foreground">No response provided</span>}
                          </div>
                        </div>
                      )}
                      
                      {question.type !== 'essay' && (
                        <div className="space-y-3">
                          <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">Scoring</p>
                          <div className="p-4 rounded-xl bg-card border border-border flex items-center justify-between">
                             <span className="text-sm font-bold">Earned Points</span>
                             <span className={`text-lg font-black ${isCorrect ? 'text-green-600' : 'text-red-500'}`}>
                               {response?.score || 0}
                             </span>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
    </DashboardLayout>
  );
}
