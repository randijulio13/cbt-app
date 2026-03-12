import { ReactNode } from "react";
import { Link, useLocation } from "react-router-dom";
import { useAuthStore } from "../hooks/useAuthStore";
import {
  LayoutDashboard,
  PlayCircle,
  History,
  UserCircle,
  LogOut,
  BookOpen,
  ShieldCheck,
  ChevronRight,
} from "lucide-react";
import { GlobalAlertDialog } from "./GlobalAlertDialog";

interface DashboardLayoutProps {
  children: ReactNode;
}

export function DashboardLayout({ children }: DashboardLayoutProps) {
  const { user, logout, isAuthenticated } = useAuthStore();
  const location = useLocation();

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 bg-background">
        <div className="text-center bg-card p-12 rounded-3xl shadow-2xl border border-border max-w-2xl w-full">
          <h1 className="text-5xl font-black mb-6 bg-gradient-to-br from-primary to-primary/40 bg-clip-text text-transparent">
            CBT Portal
          </h1>
          <p className="text-xl text-muted-foreground mb-10 max-w-md mx-auto">
            Welcome to the premium Computer Based Testing platform. Please login
            to access your dashboard.
          </p>
          <Link
            to="/login"
            className="inline-block bg-primary text-primary-foreground px-8 py-4 rounded-2xl font-bold shadow-lg hover:shadow-primary/40 hover:scale-105 transition-all text-center"
          >
            Go to Login
          </Link>
        </div>
      </div>
    );
  }

  const navItems = [
    { label: "Dashboard", path: "/", icon: LayoutDashboard },
    { label: "Join Exam", path: "/exam/join", icon: PlayCircle },
    { label: "Exam History", path: "/history", icon: History },
  ];

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      {/* Sidebar Navigation */}
      <aside className="w-64 bg-card border-r border-border hidden md:flex flex-col">
        <div className="p-6 flex items-center gap-3">
          <div className="bg-primary text-primary-foreground p-2 rounded-lg shadow-lg shadow-primary/20">
            <BookOpen className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-primary font-black text-lg leading-tight tracking-tight uppercase">
              CBT Portal
            </h1>
            <p className="text-[10px] text-muted-foreground uppercase tracking-widest font-black">
              Student Access
            </p>
          </div>
        </div>

        <nav className="flex-1 px-4 py-6 space-y-1">
          <div className="px-3 mb-4 flex items-center justify-between">
            <h2 className="text-primary text-[10px] font-black uppercase tracking-[0.2em]">
              Main Menu
            </h2>
          </div>

          {navItems.map((item) => {
            const isActive = location.pathname === item.path;
            const Icon = item.icon;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all group ${
                  isActive
                    ? "bg-primary text-primary-foreground shadow-lg shadow-primary/20 scale-[1.02]"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
              >
                <Icon
                  className={`w-5 h-5 transition-colors ${isActive ? "text-primary-foreground" : "group-hover:text-primary"}`}
                />
                <span className="font-bold text-sm tracking-tight">
                  {item.label}
                </span>
                {isActive && (
                  <ChevronRight className="w-4 h-4 ml-auto opacity-50" />
                )}
              </Link>
            );
          })}

          {user?.role === "admin" && (
            <div className="pt-6">
              <div className="px-3 mb-4">
                <h2 className="text-destructive text-[10px] font-black uppercase tracking-[0.2em]">
                  Administration
                </h2>
              </div>
              <Link
                to="/admin"
                className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all group ${
                  location.pathname.startsWith("/admin")
                    ? "bg-destructive/10 text-destructive border border-destructive/20"
                    : "text-muted-foreground hover:bg-muted font-medium"
                }`}
              >
                <ShieldCheck
                  className={`w-5 h-5 transition-colors ${location.pathname.startsWith("/admin") ? "text-destructive" : "group-hover:text-destructive"}`}
                />
                <span className="font-bold text-sm tracking-tight">
                  Admin Dashboard
                </span>
              </Link>
            </div>
          )}
        </nav>

        <div className="p-4 space-y-4">
          {/* <div className="bg-primary/5 p-4 rounded-2xl flex items-center gap-4 border border-primary/10">
            <div className="bg-primary/10 p-2.5 rounded-xl text-primary flex items-center justify-center">
               <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-black text-foreground">Need Help?</p>
              <p className="text-[10px] text-muted-foreground font-bold leading-tight">Contact Proctor</p>
            </div>
          </div> */}

          <div className="pt-4 border-t border-border">
            <div className="flex items-center gap-3 p-2 group cursor-pointer">
              <div className="size-10 rounded-full bg-primary/10 flex items-center justify-center text-primary border-2 border-transparent group-hover:border-primary/20 transition-all">
                <UserCircle className="w-6 h-6" />
              </div>
              <div className="overflow-hidden">
                <p className="text-sm font-black text-foreground truncate">
                  {user?.username}
                </p>
                <p className="text-[10px] text-muted-foreground truncate uppercase font-bold tracking-widest">
                  {user?.role}
                </p>
              </div>
            </div>
            <button
              onClick={logout}
              className="w-full mt-4 flex items-center justify-center gap-2 px-4 py-3 border-2 border-destructive/20 text-destructive hover:bg-destructive hover:text-white rounded-xl text-xs font-black transition-all uppercase tracking-widest"
            >
              <LogOut className="w-4 h-4" /> Sign Out
            </button>
          </div>
        </div>
      </aside>

      <main className="flex-1 overflow-y-auto bg-background p-6 lg:p-10">
        <div className="max-w-7xl mx-auto">{children}</div>
      </main>
      <GlobalAlertDialog />
    </div>
  );
}
