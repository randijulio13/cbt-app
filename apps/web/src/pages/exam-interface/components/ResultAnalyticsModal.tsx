import React, { useMemo } from "react";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
} from "../../../components/ui/alert-dialog";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
} from "recharts";
import { motion, AnimatePresence } from "framer-motion";
import {
  CheckCircle2,
  XCircle,
  HelpCircle,
  Trophy,
  BarChart3,
  ArrowRight,
} from "lucide-react";
import { ExamSession } from "@cbt/shared";

interface ResultAnalyticsModalProps {
  isOpen: boolean;
  onClose: () => void;
  session: ExamSession;
}

export function ResultAnalyticsModal({
  isOpen,
  onClose,
  session,
}: ResultAnalyticsModalProps) {
  const stats = useMemo(() => {
    const totalQuestions = session.exam.questions?.length || 0;
    const answeredCount = session.responses.length;
    const unansweredCount = totalQuestions - answeredCount;

    // For multiple choice and weighted, we can determine "correctness"
    // For essay, it's usually pending grade, but let's assume if it has data it's "answered"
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

  const pieData = [
    { name: "Correct", value: stats.correctCount, color: "#10b981" },
    { name: "Incorrect", value: stats.incorrectCount, color: "#ef4444" },
    { name: "Unanswered", value: stats.unansweredCount, color: "#94a3b8" },
  ];

  const barData = [
    {
      name: "Progress",
      Answered: stats.answeredCount,
      Total: stats.totalQuestions,
    },
  ];

  return (
    <AlertDialog
      className="max-w-full rounded-none"
      open={isOpen}
      onOpenChange={(open: boolean) => !open && onClose()}
    >
      <AlertDialogContent className="overflow-hidden p-0 rounded-[2.5rem] border-none">
        <div className="p-10 lg:p-14 space-y-10">
          <AlertDialogHeader className="text-center sm:text-left">
            <div className="flex flex-col sm:flex-row sm:items-center gap-6">
              <div className="flex items-center justify-center w-20 h-20 bg-primary/10 rounded-[2rem] text-primary shadow-inner">
                <Trophy className="w-10 h-10" />
              </div>
              <div className="space-y-1">
                <AlertDialogTitle className="text-4xl lg:text-5xl font-black tracking-tighter bg-clip-text text-transparent bg-gradient-to-r from-foreground to-foreground/70">
                  EXAM COMPLETED
                </AlertDialogTitle>
                <AlertDialogDescription className="text-lg lg:text-xl font-medium text-muted-foreground/80">
                  Impressive effort! Here is your performance overview for{" "}
                  <span className="text-foreground font-black underline decoration-primary/30 decoration-4 underline-offset-4">
                    {session.exam.title}
                  </span>
                  .
                </AlertDialogDescription>
              </div>
            </div>
          </AlertDialogHeader>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
            {/* Column 1: Primary Score */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="relative group lg:col-span-1"
            >
              <div className="absolute inset-0 bg-primary/10 rounded-[3rem] blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              <div className="relative h-full bg-card p-10 rounded-[3rem] border border-border shadow-[0_8px_30px_rgb(0,0,0,0.04)] flex flex-col justify-between overflow-hidden">
                <div className="absolute top-0 right-0 p-8 opacity-10">
                  <BarChart3 className="w-24 h-24" />
                </div>

                <div className="space-y-6">
                  <div className="space-y-1">
                    <p className="text-sm font-black text-muted-foreground uppercase tracking-[0.2em]">
                      Final Achievement
                    </p>
                    <h3 className="text-7xl font-black text-primary tracking-tighter">
                      {stats.totalScore}
                    </h3>
                  </div>

                  <div className="space-y-3">
                    <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest">
                      Completion Progress
                    </p>
                    <div className="h-4 w-full bg-muted rounded-full overflow-hidden p-1">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{
                          width: `${(stats.answeredCount / stats.totalQuestions) * 100}%`,
                        }}
                        transition={{ delay: 0.5, duration: 1 }}
                        className="h-full bg-gradient-to-r from-primary to-blue-500 rounded-full"
                      />
                    </div>
                    <p className="text-right text-[10px] font-black text-muted-foreground">
                      {stats.answeredCount} OF {stats.totalQuestions} QUESTIONS
                      ANSWERED
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Column 2: Detailed Breakdown */}
            <div className="lg:col-span-1 space-y-6">
              <div className="grid grid-cols-1 gap-6 h-full">
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.2 }}
                  className="bg-green-500/[0.03] p-8 rounded-[2.5rem] border border-green-500/10 flex items-center justify-between group hover:bg-green-500/[0.06] transition-colors"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-5 h-5 text-green-500" />
                      <p className="text-xs font-black text-green-600 uppercase tracking-widest">
                        Accurate
                      </p>
                    </div>
                    <p className="text-4xl font-black text-green-700">
                      {stats.correctCount}
                    </p>
                  </div>
                  <div className="text-[10px] font-black py-2 px-4 bg-green-500/10 rounded-full text-green-600">
                    SUCCESS
                  </div>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.3 }}
                  className="bg-red-500/[0.03] p-8 rounded-[2.5rem] border border-red-500/10 flex items-center justify-between group hover:bg-red-500/[0.06] transition-colors"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <XCircle className="w-5 h-5 text-red-500" />
                      <p className="text-xs font-black text-red-600 uppercase tracking-widest">
                        Incorrect
                      </p>
                    </div>
                    <p className="text-4xl font-black text-red-700">
                      {stats.incorrectCount}
                    </p>
                  </div>
                  <div className="text-[10px] font-black py-2 px-4 bg-red-500/10 rounded-full text-red-600">
                    REVIEW
                  </div>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 }}
                  className="bg-muted/50 p-8 rounded-[2.5rem] border border-border flex items-center justify-between group hover:bg-muted transition-colors"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <HelpCircle className="w-5 h-5 text-muted-foreground" />
                      <p className="text-xs font-black text-muted-foreground uppercase tracking-widest">
                        Skipped
                      </p>
                    </div>
                    <p className="text-4xl font-black">
                      {stats.unansweredCount}
                    </p>
                  </div>
                  <div className="text-[10px] font-black py-2 px-4 bg-muted-foreground/10 rounded-full text-muted-foreground">
                    MISSED
                  </div>
                </motion.div>
              </div>
            </div>

            {/* Column 3: Visualization */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.5 }}
              className="lg:col-span-1 bg-card p-10 rounded-[3rem] border border-border shadow-sm flex flex-col items-center justify-center min-h-[400px]"
            >
              <div className="text-center mb-6 space-y-1">
                <h4 className="text-lg font-black tracking-tight">
                  Performance Ratio
                </h4>
                <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest">
                  Visual Analysis
                </p>
              </div>
              <div className="h-full w-full">
                <ResponsiveContainer width="100%" height={280}>
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={80}
                      outerRadius={105}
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
                        padding: "16px",
                        fontWeight: "900",
                      }}
                    />
                    <Legend
                      verticalAlign="bottom"
                      height={40}
                      iconType="circle"
                      formatter={(value) => (
                        <span className="text-[10px] font-black uppercase text-muted-foreground ml-1">
                          {value}
                        </span>
                      )}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </motion.div>
          </div>

          <div className="pt-6">
            <button
              onClick={onClose}
              className="group relative w-full overflow-hidden rounded-[2rem] bg-foreground p-px font-black transition-all hover:shadow-[0_20px_40px_-10px_rgba(0,0,0,0.3)] active:scale-[0.99]"
            >
              <div className="relative flex items-center justify-center gap-4 bg-foreground py-6 text-xl text-background transition-all group-hover:bg-foreground/90">
                RETURN TO DASHBOARD
                <ArrowRight className="w-8 h-8 transition-transform group-hover:translate-x-2" />
              </div>
            </button>
          </div>
        </div>
      </AlertDialogContent>
    </AlertDialog>
  );
}
