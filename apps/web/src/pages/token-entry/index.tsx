import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../../lib/axios";
import { DashboardLayout } from "../../components/DashboardLayout";
import { PageHeader } from "../../components/PageHeader";
import { 
  Key, 
  ArrowRight, 
  Shield, 
  Timer, 
  Wifi, 
  CameraOff, 
  BookOpen 
} from "lucide-react";
import { 
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogFooter,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogAction,
} from "../../components/ui/alert-dialog";

export function TokenEntry() {
  const [token, setToken] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showErrorDialog, setShowErrorDialog] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await api.post("/exams/token/validate", { token });

      navigate(`/exam/${response.data.examId}/overview`, {
        state: {
          token,
          exam: response.data,
        },
      });
    } catch (err: any) {
      const message = err.response?.data?.message || "Invalid token. Please try again.";
      setError(message);
      setShowErrorDialog(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardLayout>
      <PageHeader 
        title="Examination Access"
        subtitle="Please enter the specific entry token provided for your scheduled session."
        breadcrumbs={[
          { label: 'Home', href: '/' },
          { label: 'Join Exam' }
        ]}
      />

      <AlertDialog open={showErrorDialog} onOpenChange={setShowErrorDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <div className="bg-destructive/10 w-16 h-16 rounded-2xl flex items-center justify-center text-destructive mb-4 mx-auto sm:mx-0">
               <Shield className="w-8 h-8" />
            </div>
            <AlertDialogTitle className="text-destructive">Access Denied</AlertDialogTitle>
            <AlertDialogDescription>
              {error}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogAction 
              onClick={() => setShowErrorDialog(false)}
              className="bg-destructive hover:bg-destructive/90 shadow-destructive/20"
            >
              TRY AGAIN
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <div className="max-w-4xl mx-auto w-full space-y-8">
        {/* Token Input Card */}
        <div className="bg-card rounded-[2.5rem] shadow-2xl border border-border overflow-hidden">
          <div className="grid md:grid-cols-2">
            {/* Left: Illustration/Info */}
            <div className="bg-primary p-12 text-primary-foreground flex flex-col justify-center relative overflow-hidden">
              <div className="absolute top-0 right-0 w-48 h-48 bg-white/10 rounded-full -mr-24 -mt-24 blur-2xl"></div>
              <div className="absolute bottom-0 left-0 w-32 h-32 bg-white/5 rounded-full -ml-16 -mb-16 blur-2xl"></div>
              
              <div className="relative z-10">
                <div className="bg-white/20 p-4 rounded-2xl w-fit mb-8 backdrop-blur-md">
                   <Key className="w-10 h-10 text-white" />
                </div>
                <h3 className="text-3xl font-black mb-6 tracking-tight">Access Instructions</h3>
                <ul className="space-y-6">
                  <li className="flex items-start gap-4 text-xs font-bold text-primary-foreground/90 leading-relaxed">
                    <div className="bg-white/20 p-2 rounded-lg">
                      <Wifi className="w-5 h-5 shrink-0 text-white" />
                    </div>
                    <span>
                      <strong className="block text-white text-sm mb-1 uppercase tracking-wider">Stable Connection</strong>
                      Ensure a reliable internet connection before starting the session.
                    </span>
                  </li>
                  <li className="flex items-start gap-4 text-xs font-bold text-primary-foreground/90 leading-relaxed">
                    <div className="bg-white/20 p-2 rounded-lg">
                      <CameraOff className="w-5 h-5 shrink-0 text-white" />
                    </div>
                    <span>
                      <strong className="block text-white text-sm mb-1 uppercase tracking-wider">Academic Integrity</strong>
                      Window switching or external help is strictly monitored.
                    </span>
                  </li>
                  <li className="flex items-start gap-4 text-xs font-bold text-primary-foreground/90 leading-relaxed">
                    <div className="bg-white/20 p-2 rounded-lg">
                      <BookOpen className="w-5 h-5 shrink-0 text-white" />
                    </div>
                    <span>
                      <strong className="block text-white text-sm mb-1 uppercase tracking-wider">Read Carefully</strong>
                      Detailed instructions appear after successful verification.
                    </span>
                  </li>
                </ul>
              </div>
            </div>

            {/* Right: Form */}
            <div className="p-10 md:p-16 flex flex-col justify-center">
              <form onSubmit={handleSubmit} className="flex flex-col gap-10">
                <div>
                  <label className="block text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em] mb-4" htmlFor="token">Entry Token</label>
                  <div className="relative group">
                    <Key className="absolute left-5 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-primary transition-colors w-6 h-6" />
                    <input 
                      id="token"
                      type="text"
                      value={token}
                      onChange={(e) => setToken(e.target.value.toUpperCase())}
                      placeholder="e.g. WEB123"
                      maxLength={6}
                      className="block w-full pl-16 pr-6 py-6 border-2 border-muted rounded-2xl bg-muted/30 text-foreground placeholder:text-muted-foreground focus:border-primary focus:ring-8 focus:ring-primary/5 transition-all outline-none uppercase font-mono tracking-[0.3em] text-3xl font-black"
                      required
                    />
                  </div>
                  <p className="mt-4 text-xs text-muted-foreground font-medium">Contact your instructor if you haven't received a token.</p>
                </div>

                <div className="flex flex-col gap-5">
                  <button 
                    type="submit"
                    disabled={loading || token.length < 3}
                    className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-black h-20 rounded-2xl shadow-2xl shadow-primary/30 transition-all flex items-center justify-center gap-3 group disabled:opacity-50 disabled:grayscale text-lg uppercase tracking-widest"
                  >
                    {loading ? "VERIFYING..." : "VERIFY TOKEN"}
                    <ArrowRight className="w-6 h-6 group-hover:translate-x-1 transition-transform" />
                  </button>
                  <button 
                    type="button"
                    className="w-full bg-transparent border-2 border-primary/20 text-primary font-black py-5 rounded-2xl hover:bg-primary/5 transition-all text-xs uppercase tracking-[0.2em]"
                  >
                    View Scheduled Exams
                  </button>
                </div>

                <div className="pt-10 border-t border-border">
                  <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-[10px] text-muted-foreground uppercase font-black tracking-widest">
                    <span className="flex items-center gap-2">
                      <Shield className="w-4 h-4 text-green-500" />
                      Safe Exam Browser ready
                    </span>
                    <span className="flex items-center gap-2">
                      <Timer className="w-4 h-4" />
                      System Time Sync: OK
                    </span>
                  </div>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
