import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { api } from "../../../lib/axios";
import { Exam } from "@cbt/shared";
import { DashboardLayout } from "../../../components/DashboardLayout";
import { PageHeader } from "../../../components/PageHeader";
import {
  Plus,
  Search,
  MoreVertical,
  Clock,
  HelpCircle,
  ExternalLink,
} from "lucide-react";

export function AdminDashboard() {
  const [exams, setExams] = useState<Exam[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchExams = async () => {
      try {
        const res = await api.get("/exams");
        setExams(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchExams();
  }, []);

  return (
    <DashboardLayout>
      <PageHeader
        title="Admin Dashboard"
        subtitle="Manage examinations, assignment banks, and student sessions."
        breadcrumbs={[
          { label: "Dashboard", href: "/" },
          { label: "Administration" },
        ]}
        actions={
          <button className="bg-primary text-primary-foreground px-6 py-4 rounded-2xl font-black shadow-xl shadow-primary/20 hover:scale-105 transition-all flex items-center gap-3 uppercase tracking-widest text-xs">
            <Plus className="w-5 h-5" />
            Create New Exam
          </button>
        }
      />

      <div className="max-w-6xl w-full mx-auto">
        {loading ? (
          <div className="p-20 flex flex-col items-center justify-center opacity-50">
            <div className="size-12 border-4 border-primary border-t-transparent rounded-full animate-spin mb-4"></div>
            <p className="text-xs font-black uppercase tracking-widest">
              Loading Dashboard...
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {exams.map((exam) => (
              <div
                key={exam.id}
                className="bg-card p-8 rounded-[2rem] shadow-xl border border-border group hover:border-primary/50 transition-all flex flex-col h-full"
              >
                <div className="flex justify-between items-start mb-6">
                  <div
                    className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest ${exam.isActive ? "bg-green-500/10 text-green-500 border border-green-500/20" : "bg-destructive/10 text-destructive border border-destructive/20"}`}
                  >
                    {exam.isActive ? "Active" : "Inactive"}
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-muted-foreground font-mono text-[10px] font-bold bg-muted px-2 py-1 rounded tracking-widest">
                      {exam.token}
                    </span>
                    <button className="text-muted-foreground hover:text-foreground">
                      <MoreVertical className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <h3 className="text-2xl font-black mb-3 group-hover:text-primary transition-colors tracking-tight leading-tight">
                  {exam.title}
                </h3>
                <p className="text-muted-foreground text-xs mb-8 line-clamp-2 font-medium leading-relaxed">
                  {exam.description ||
                    "No description provided for this examination."}
                </p>

                <div className="mt-auto">
                  <div className="flex items-center gap-6 text-[11px] font-black uppercase tracking-widest text-muted-foreground mb-8">
                    <span className="flex items-center gap-2">
                      <Clock className="w-4 h-4 text-primary" />
                      {exam.durationMinutes}M
                    </span>
                    <span className="flex items-center gap-2">
                      <HelpCircle className="w-4 h-4 text-primary" />
                      {(exam as any).questions?.length || 0} QUESTS
                    </span>
                  </div>

                  <div className="flex gap-3">
                    <Link
                      to={`/admin/exams/${exam.id}`}
                      className="flex-[2] bg-primary/10 text-primary hover:bg-primary hover:text-primary-foreground text-center py-4 rounded-xl font-black text-xs transition-all uppercase tracking-widest flex items-center justify-center gap-2"
                    >
                      Edit Session
                      <ExternalLink className="w-3 h-3" />
                    </Link>
                    <button className="flex-1 bg-muted hover:bg-muted/80 text-center py-4 rounded-xl font-black text-xs transition-all uppercase tracking-widest text-muted-foreground">
                      Stats
                    </button>
                  </div>
                </div>
              </div>
            ))}

            {/* Empty State / Add New Placeholder */}
            {exams.length === 0 && (
              <div className="col-span-full py-20 border-2 border-dashed border-border rounded-[3rem] flex flex-col items-center justify-center opacity-50 grayscale hover:grayscale-0 transition-all hover:border-primary/30">
                <div className="size-20 rounded-full bg-muted flex items-center justify-center mb-6">
                  <Plus className="w-10 h-10" />
                </div>
                <h4 className="text-xl font-black mb-2 uppercase tracking-widest">
                  No Examinations Found
                </h4>
                <p className="text-sm font-bold text-center max-w-xs">
                  Start building your assessment engine by creating your first
                  exam session.
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
