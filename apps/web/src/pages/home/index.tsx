import { Link } from "react-router-dom";
import { useAuthStore } from "../../hooks/useAuthStore";
import { DashboardLayout } from "../../components/DashboardLayout";
import { PageHeader } from "../../components/PageHeader";
import {
  Calendar,
  CheckCircle,
  BarChart3,
  Clock,
  MapPin,
  ArrowRight,
} from "lucide-react";

export function Home() {
  const { user } = useAuthStore();

  return (
    <DashboardLayout>
      <PageHeader
        title={`Welcome back, ${user?.username}!`}
        subtitle="Ready to conquer your next challenge? Your progress is looking great this semester."
        breadcrumbs={[{ label: "Dashboard" }]}
        actions={
          <Link
            to="/exam/join"
            className="bg-primary text-primary-foreground px-6 py-3 rounded-xl font-bold shadow-lg shadow-primary/20 hover:scale-105 transition-all flex items-center gap-2"
          >
            Join New Exam
            <ArrowRight className="w-4 h-4" />
          </Link>
        }
      />

      <div className="space-y-10">
        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-card p-6 rounded-2xl border border-border shadow-sm group hover:border-primary/50 transition-all">
            <div className="flex items-center justify-between mb-4">
              <span className="text-muted-foreground text-[10px] font-black uppercase tracking-widest">
                Upcoming Exams
              </span>
              <div className="bg-primary/10 p-2 rounded-lg text-primary">
                <Calendar className="w-5 h-5" />
              </div>
            </div>
            <p className="text-4xl font-black text-foreground">02</p>
            <div className="mt-3 text-[10px] text-green-600 font-black bg-green-500/10 px-2 py-1 rounded-md inline-block uppercase tracking-wider">
              Next in 2 days
            </div>
          </div>

          <div className="bg-card p-6 rounded-2xl border border-border shadow-sm group hover:border-primary/50 transition-all">
            <div className="flex items-center justify-between mb-4">
              <span className="text-muted-foreground text-[10px] font-black uppercase tracking-widest">
                Completed
              </span>
              <div className="bg-primary/10 p-2 rounded-lg text-primary">
                <CheckCircle className="w-5 h-5" />
              </div>
            </div>
            <p className="text-4xl font-black text-foreground">15</p>
            <div className="mt-3 text-[10px] text-primary font-black bg-primary/10 px-2 py-1 rounded-md inline-block uppercase tracking-wider">
              82% Overall progress
            </div>
          </div>

          <div className="bg-card p-6 rounded-2xl border border-border shadow-sm group hover:border-primary/50 transition-all">
            <div className="flex items-center justify-between mb-4">
              <span className="text-muted-foreground text-[10px] font-black uppercase tracking-widest">
                Average Score
              </span>
              <div className="bg-primary/10 p-2 rounded-lg text-primary">
                <BarChart3 className="w-5 h-5" />
              </div>
            </div>
            <p className="text-4xl font-black text-foreground">88%</p>
            <div className="mt-3 text-[10px] text-muted-foreground font-black bg-muted px-2 py-1 rounded-md inline-block uppercase tracking-wider">
              +5% from last month
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Upcoming Exam Card */}
          <div className="lg:col-span-2 space-y-6">
            <div className="flex items-center justify-between px-2">
              <h3 className="text-xl font-black text-foreground">
                Next Scheduled Exam
              </h3>
              <Link
                to="#"
                className="text-xs text-primary font-black hover:underline uppercase tracking-widest"
              >
                View all schedule
              </Link>
            </div>
            <div className="relative overflow-hidden bg-primary rounded-[2rem] p-10 text-primary-foreground shadow-2xl shadow-primary/20">
              <div className="absolute top-0 right-0 w-96 h-96 bg-white/10 rounded-full -mr-32 -mt-32 blur-3xl animate-pulse"></div>
              <div className="relative z-10">
                <span className="bg-white/20 text-white text-[10px] font-black px-4 py-1.5 rounded-full uppercase tracking-[0.2em] backdrop-blur-md">
                  Physics 201
                </span>
                <h4 className="text-4xl font-black mt-6 tracking-tight">
                  Advanced Thermodynamics
                </h4>
                <div className="flex flex-wrap gap-8 mt-8">
                  <div className="flex items-center gap-3">
                    <div className="bg-white/10 p-2 rounded-lg">
                      <Calendar className="w-5 h-5 text-white/70" />
                    </div>
                    <span className="text-sm font-bold opacity-90">
                      October 24, 2023
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="bg-white/10 p-2 rounded-lg">
                      <Clock className="w-5 h-5 text-white/70" />
                    </div>
                    <span className="text-sm font-bold opacity-90">
                      10:00 AM - 12:00 PM
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="bg-white/10 p-2 rounded-lg">
                      <MapPin className="w-5 h-5 text-white/70" />
                    </div>
                    <span className="text-sm font-bold opacity-90">
                      Main Lab 04
                    </span>
                  </div>
                </div>
                <div className="mt-10 flex flex-wrap gap-4">
                  <button className="bg-white text-primary px-10 py-4 rounded-2xl font-black shadow-xl hover:scale-105 transition-all text-sm uppercase tracking-widest">
                    Prepare Now
                  </button>
                  <button className="bg-white/10 text-white px-8 py-4 rounded-2xl font-black hover:bg-white/20 transition-all text-sm uppercase tracking-widest border border-white/20 backdrop-blur-md">
                    View Materials
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Recent Performance */}
          <div className="space-y-6">
            <div className="px-2">
              <h3 className="text-xl font-black text-foreground">
                Recent Results
              </h3>
            </div>
            <div className="bg-card rounded-[2rem] border border-border divide-y divide-border shadow-xl overflow-hidden">
              <div className="p-6 flex items-center justify-between hover:bg-muted/50 transition-colors cursor-pointer group">
                <div className="flex items-center gap-4">
                  <div className="size-12 rounded-2xl bg-green-500/10 text-green-600 flex items-center justify-center font-black text-lg border border-green-500/20 group-hover:scale-110 transition-transform">
                    A
                  </div>
                  <div>
                    <p className="text-sm font-black text-foreground">
                      Chemistry Lab
                    </p>
                    <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest">
                      2 days ago
                    </p>
                  </div>
                </div>
                <span className="text-lg font-black text-foreground">
                  92/100
                </span>
              </div>

              <div className="p-6 flex items-center justify-between hover:bg-muted/50 transition-colors cursor-pointer group">
                <div className="flex items-center gap-4">
                  <div className="size-12 rounded-2xl bg-primary/10 text-primary flex items-center justify-center font-black text-lg border border-primary/20 group-hover:scale-110 transition-transform">
                    B+
                  </div>
                  <div>
                    <p className="text-sm font-black text-foreground">
                      Mathematics III
                    </p>
                    <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest">
                      1 week ago
                    </p>
                  </div>
                </div>
                <span className="text-lg font-black text-foreground">
                  85/100
                </span>
              </div>

              <div className="p-6 flex items-center justify-between hover:bg-muted/50 transition-colors cursor-pointer group">
                <div className="flex items-center gap-4">
                  <div className="size-12 rounded-2xl bg-green-500/10 text-green-600 flex items-center justify-center font-black text-lg border border-green-500/20 group-hover:scale-110 transition-transform">
                    A-
                  </div>
                  <div>
                    <p className="text-sm font-black text-foreground">
                      Intro to Python
                    </p>
                    <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest">
                      2 weeks ago
                    </p>
                  </div>
                </div>
                <span className="text-lg font-black text-foreground">
                  89/100
                </span>
              </div>

              <div className="p-6 bg-muted/30 text-center">
                <button className="text-primary text-xs font-black hover:underline uppercase tracking-[0.2em]">
                  Download Performance Report
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
