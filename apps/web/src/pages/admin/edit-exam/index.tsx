import { useState, useEffect, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api } from '../../../lib/axios';
import { Exam, Question } from '@cbt/shared';
import { QuestionBankModal } from './components/QuestionBankModal';
import { CreateQuestionModal } from './components/CreateQuestionModal';

export function EditExam() {
  const { id } = useParams();
  const [exam, setExam] = useState<Exam | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [isBankOpen, setIsBankOpen] = useState(false);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  const authHeader = { Authorization: `Bearer ${localStorage.getItem('token')}` };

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

  if (loading) return <div className="p-10 text-2xl font-bold animate-pulse">Loading Exam Details...</div>;
  if (!exam) return <div className="p-10 text-destructive font-bold text-2xl text-center">Exam Not Found</div>;

  return (
    <div className="max-w-4xl w-full mx-auto p-8">
      <div className="flex justify-between items-center mb-10">
        <div>
          <h1 className="text-3xl font-black mb-2">{exam.title}</h1>
          <p className="text-muted-foreground">Manage metadata and assigned questions.</p>
        </div>
        <Link to="/admin" className="text-primary hover:underline font-bold">← Back to Dashboard</Link>
      </div>

      <div className="bg-card p-8 rounded-3xl shadow-xl border border-border mb-10">
         <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
           <span className="w-1.5 h-6 bg-primary rounded-full"></span>
           Assigned Questions ({questions.length})
         </h3>
         
         <div className="space-y-4 mb-8">
           {questions.map((q, i) => (
             <div key={q.id} className="bg-muted/50 p-4 rounded-xl border border-border flex justify-between items-center group">
               <div className="flex gap-4">
                 <span className="text-muted-foreground font-mono font-bold">#{i+1}</span>
                 <p className="font-medium group-hover:text-primary transition-colors">{q.text}</p>
               </div>
               <button 
                 onClick={() => handleUnlinkQuestion(q.id)}
                 className="text-muted-foreground hover:text-destructive p-2 transition-colors"
                >
                 UNLINK
               </button>
             </div>
           ))}
           {questions.length === 0 && (
             <div className="text-center py-10 border-2 border-dashed border-border rounded-xl text-muted-foreground">
               No questions assigned to this exam yet.
             </div>
           )}
         </div>

         <div className="flex gap-4">
            <button 
              onClick={() => setIsCreateOpen(true)}
              className="flex-1 bg-muted hover:bg-accent py-3 rounded-xl font-bold shadow-md transition-all"
            >
               + ADD NEW QUESTION
            </button>
            <button 
              onClick={() => setIsBankOpen(true)}
              className="flex-1 bg-primary text-primary-foreground py-3 rounded-xl font-bold shadow-lg hover:scale-105 transition-all"
            >
               BROWSE FROM BANK
            </button>
         </div>
      </div>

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
  );
}
