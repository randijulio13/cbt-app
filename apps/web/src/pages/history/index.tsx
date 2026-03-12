import { useEffect, useState, useMemo } from "react";
import { Link } from "react-router-dom";
import { DashboardLayout } from "../../components/DashboardLayout";
import { PageHeader } from "../../components/PageHeader";
import { api } from "../../lib/axios";
import { 
  Calendar, 
  CheckCircle2, 
  ArrowRight, 
  Search, 
  Filter,
  BarChart3,
  Clock,
  History as HistoryIcon
} from "lucide-react";
import { ExamSession } from "@cbt/shared";

export function History() {
  const [sessions, setSessions] = useState<ExamSession[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const response = await api.get("/exams/sessions/history");
        setSessions(response.data);
      } catch (error) {
        console.error("Failed to fetch history:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchHistory();
  }, []);

  const filteredSessions = useMemo(() => {
    return sessions.filter(session => 
      session.exam.title.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [sessions, searchQuery]);

  return (
    <DashboardLayout>
      <PageHeader
        title="Exam History"
        subtitle="Review your past performances and track your educational journey."
        breadcrumbs={[{ label: "Dashboard", href: "/" }, { label: "History" }]}
      />

      <div className="space-y-8">
        {/* Search and Filters */}
        <div className="flex flex-col md:flex-row gap-4 items-center justify-between bg-card p-4 rounded-[1.5rem] border border-border shadow-sm">
          <div className="relative w-full md:w-96">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search by exam title..."
              className="w-full pl-11 pr-4 py-3 bg-muted/50 border-none rounded-xl text-sm focus:ring-2 focus:ring-primary/20 transition-all outline-none"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <button className="flex items-center gap-2 px-6 py-3 bg-muted text-muted-foreground rounded-xl text-xs font-black uppercase tracking-widest hover:bg-muted/80 transition-all">
            <Filter className="w-4 h-4" />
            Filter
          </button>
        </div>

        {/* History List */}
        <div className="grid grid-cols-1 gap-4">
          {isLoading ? (
            Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-32 bg-card rounded-[2rem] border border-border animate-pulse" />
            ))
          ) : filteredSessions.length > 0 ? (
            filteredSessions.map((session) => {
              const totalScore = session.responses.reduce((sum, r) => sum + r.score, 0);
              const date = new Date(session.createdAt).toLocaleDateString("en-US", {
                month: "long",
                day: "numeric",
                year: "numeric",
              });

              return (
                <Link
                  key={session.id}
                  to={`/history/${session.id}`}
                  className="group relative bg-card p-8 rounded-[2rem] border border-border shadow-sm hover:shadow-xl hover:shadow-primary/5 hover:border-primary/20 transition-all overflow-hidden flex flex-col md:flex-row md:items-center justify-between gap-6"
                >
                  <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 transition-opacity">
                    <HistoryIcon className="w-24 h-24" />
                  </div>

                  <div className="flex items-center gap-6">
                    <div className="flex items-center justify-center w-16 h-16 bg-primary/10 rounded-2xl text-primary shadow-inner group-hover:scale-110 transition-transform">
                      <BarChart3 className="w-8 h-8" />
                    </div>
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-black uppercase tracking-[0.2em] text-primary bg-primary/10 px-3 py-1 rounded-full">
                          {session.status.replace("_", " ")}
                        </span>
                        <span className="flex items-center gap-1 text-[10px] font-bold text-muted-foreground uppercase tracking-widest">
                          <Calendar className="w-3 h-3" />
                          {date}
                        </span>
                      </div>
                      <h4 className="text-2xl font-black tracking-tight group-hover:text-primary transition-colors">
                        {session.exam.title}
                      </h4>
                    </div>
                  </div>

                  <div className="flex items-center gap-12">
                    <div className="hidden md:flex flex-col items-end">
                      <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mb-1">
                        Final Score
                      </p>
                      <p className="text-3xl font-black text-foreground tabular-nums">
                        {totalScore}
                      </p>
                    </div>
                    
                    <div className="flex items-center gap-3 bg-primary/5 px-6 py-4 rounded-2xl border border-primary/10 group-hover:bg-primary group-hover:text-primary-foreground transition-all">
                      <span className="text-xs font-black uppercase tracking-widest">Details</span>
                      <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                    </div>
                  </div>
                </Link>
              );
            })
          ) : (
            <div className="text-center py-20 bg-card rounded-[3rem] border border-dashed border-border">
              <div className="bg-muted w-20 h-20 rounded-[2rem] flex items-center justify-center mx-auto mb-6">
                <Search className="w-10 h-10 text-muted-foreground" />
              </div>
              <h3 className="text-2xl font-black mb-2">No history found</h3>
              <p className="text-muted-foreground max-w-sm mx-auto">
                We couldn't find any completed exams matching your criteria.
              </p>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
