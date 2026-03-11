import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '../../../lib/axios';
import { Exam, Question } from '@cbt/shared';
import { QuestionBankModal } from './components/QuestionBankModal';
import { CreateQuestionModal } from './components/CreateQuestionModal';
import { DashboardLayout } from '../../../components/DashboardLayout';
import { PageHeader } from '../../../components/PageHeader';
import { 
  Plus, 
  Library, 
  Trash2, 
  FileText, 
  AlertCircle 
} from 'lucide-react';

export function EditExam() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [exam, setExam] = useState<Exam | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [isBankOpen, setIsBankOpen] = useState(false);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  const fetchExam = useCallback(async () => {
    try {
      const res = await api.get(`/exams`);
      const currentExam = res.data.find((e: Exam) => e.id === id);
      setExam(currentExam);
      setQuestions((currentExam as any).questions || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => { fetchExam(); }, [fetchExam]);

  const handleLinkQuestions = async (questionIds: string[]) => {
    try {
      await api.post(`/exams/${id}/questions/link`, { questionIds });
      setIsBankOpen(false);
      fetchExam();
    } catch (err) {
      alert('Failed to link questions');
    }
  };

  const handleUnlinkQuestion = async (qId: string) => {
    if (!confirm('Unlink this question? (It will still remain in the bank)')) return;
    try {
      await api.delete(`/exams/${id}/questions/${qId}/unlink`);
      fetchExam();
    } catch (err) {
      alert('Failed to unlink question');
    }
  };

  return (
    <DashboardLayout>
      <PageHeader 
        title={exam?.title || "Loading Exam..."}
        subtitle="Configure examination properties and manage question pool."
        breadcrumbs={[
          { label: 'Dashboard', href: '/' },
          { label: 'Administration', href: '/admin' },
          { label: 'Edit Session' }
        ]}
      />

      <div className="max-w-4xl w-full mx-auto pb-10">
        {loading ? (
          <div className="p-20 flex flex-col items-center justify-center opacity-50 grayscale">
             <div className="size-12 border-4 border-primary border-t-transparent rounded-full animate-spin mb-4"></div>
             <p className="text-xs font-black uppercase tracking-widest text-muted-foreground">Syncing Database...</p>
          </div>
        ) : !exam ? (
          <div className="p-20 bg-destructive/5 rounded-3xl border border-destructive/20 text-center flex flex-col items-center">
             <AlertCircle className="size-16 text-destructive mb-6 opacity-50" />
             <h3 className="text-2xl font-black text-destructive uppercase tracking-widest mb-2">Exam Not Found</h3>
             <p className="text-muted-foreground font-bold mb-8">The requested examination session ID does not exist or has been removed.</p>
             <button onClick={() => navigate('/admin')} className="bg-destructive text-white px-8 py-3 rounded-xl font-black text-xs uppercase tracking-widest">Back to Admin</button>
          </div>
        ) : (
          <div className="space-y-10">
            {/* Questions Bank Section */}
            <div className="bg-card rounded-[2.5rem] shadow-2xl border border-border overflow-hidden">
               <div className="p-10 border-b border-border flex flex-col md:flex-row md:items-center justify-between gap-6 bg-muted/30">
                  <div className="flex items-center gap-5">
                    <div className="size-12 rounded-2xl bg-primary text-primary-foreground flex items-center justify-center shadow-lg shadow-primary/20">
                       <FileText className="w-6 h-6" />
                    </div>
                    <div>
                      <h3 className="text-xl font-black text-foreground tracking-tight">Assigned Questions</h3>
                      <p className="text-[10px] text-muted-foreground font-black uppercase tracking-widest">{questions.length} Active Items in Set</p>
                    </div>
                  </div>
                  
                  <div className="flex gap-3">
                    <button 
                      onClick={() => setIsBankOpen(true)}
                      className="bg-primary text-primary-foreground px-6 py-3 rounded-xl font-black text-[10px] uppercase tracking-widest shadow-lg shadow-primary/20 hover:scale-105 transition-all flex items-center gap-2"
                    >
                      <Library className="w-4 h-4" />
                      Browse Bank
                    </button>
                    <button 
                      onClick={() => setIsCreateOpen(true)}
                      className="bg-card text-foreground border-2 border-primary/20 hover:border-primary/50 px-6 py-3 rounded-xl font-black text-[10px] uppercase tracking-widest transition-all flex items-center gap-2"
                    >
                      <Plus className="w-4 h-4" />
                      Create New
                    </button>
                  </div>
               </div>
               
               <div className="p-6 md:p-10">
                 <div className="space-y-3">
                   {questions.map((q, i) => (
                     <div key={q.id} className="bg-muted/30 hover:bg-muted/50 p-6 rounded-[1.5rem] border border-border flex justify-between items-center group transition-all">
                       <div className="flex gap-6 items-center">
                         <span className="text-primary font-black font-mono text-sm opacity-50">#{String(i+1).padStart(2, '0')}</span>
                         <div>
                            <p className="font-bold text-foreground group-hover:text-primary transition-colors leading-relaxed line-clamp-1">{q.text}</p>
                            <span className="text-[10px] text-muted-foreground font-black uppercase tracking-widest">{q.type.replace('_', ' ')}</span>
                         </div>
                       </div>
                       <button 
                         onClick={() => handleUnlinkQuestion(q.id)}
                         className="size-10 rounded-xl hover:bg-destructive/10 text-muted-foreground hover:text-destructive flex items-center justify-center transition-all group/btn"
                         title="Remove from exam"
                        >
                         <Trash2 className="size-5 group-hover/btn:scale-110" />
                       </button>
                     </div>
                   ))}
                   
                   {questions.length === 0 && (
                     <div className="text-center py-20 border-4 border-dotted border-border rounded-[2rem] flex flex-col items-center justify-center opacity-40">
                        <Plus className="size-12 mb-4" />
                        <h4 className="font-black text-lg uppercase tracking-widest mb-1">Set is Empty</h4>
                        <p className="text-xs font-bold font-mono">LINK QUESTIONS FROM BANK TO BEGIN</p>
                     </div>
                   )}
                 </div>
               </div>
            </div>

            {/* Quick Actions / Session Info Placeholder */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
               <div className="bg-card p-8 rounded-[2rem] border border-border shadow-xl space-y-4 opacity-50 grayscale cursor-not-allowed">
                  <h4 className="text-xs font-black uppercase tracking-widest text-muted-foreground">Session Configuration</h4>
                  <p className="text-sm font-bold">Standardize time limits, attempt rules, and proctoring sensitivity settings.</p>
                  <div className="pt-4 flex gap-2">
                    <div className="h-2 w-16 bg-muted rounded-full"></div>
                    <div className="h-2 w-10 bg-muted rounded-full"></div>
                  </div>
               </div>
               
               <div className="bg-card p-8 rounded-[2rem] border border-border shadow-xl space-y-4 opacity-50 grayscale cursor-not-allowed">
                  <h4 className="text-xs font-black uppercase tracking-widest text-muted-foreground">Publishing Controls</h4>
                  <p className="text-sm font-bold">Manage token life cycle, generation algorithms, and session availability.</p>
                  <div className="pt-4 flex gap-2">
                    <div className="h-2 w-20 bg-muted rounded-full"></div>
                    <div className="h-2 w-8 bg-muted rounded-full"></div>
                  </div>
               </div>
            </div>
          </div>
        )}

        {isBankOpen && (
          <QuestionBankModal 
            excludeIds={questions.map(q => q.id)}
            onClose={() => setIsBankOpen(false)}
            onLink={handleLinkQuestions}
          />
        )}

        {isCreateOpen && (
          <CreateQuestionModal 
            examId={id!}
            onClose={() => setIsCreateOpen(false)}
            onCreated={() => {
              setIsCreateOpen(false);
              fetchExam();
            }}
          />
        )}
      </div>
    </DashboardLayout>
  );
}
