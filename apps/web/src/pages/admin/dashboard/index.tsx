import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../../lib/axios';
import { Exam } from '@cbt/shared';

export function AdminDashboard() {
  const [exams, setExams] = useState<Exam[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchExams = async () => {
      try {
        const res = await api.get('/exams');
        setExams(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchExams();
  }, []);

  if (loading) return <div className="p-10 text-2xl font-bold animate-pulse">Loading Dashboard...</div>;

  return (
    <div className="max-w-6xl w-full mx-auto p-8">
      <div className="flex justify-between items-center mb-10">
        <div>
           <h1 className="text-4xl font-black mb-2">Admin Dashboard</h1>
           <p className="text-muted-foreground text-lg">Manage exams, questions, and view results.</p>
        </div>
        <button className="bg-primary text-primary-foreground px-6 py-3 rounded-xl font-bold shadow-lg hover:scale-105 transition-all">
          + CREATE NEW EXAM
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {exams.map((exam) => (
          <div key={exam.id} className="bg-card p-6 rounded-2xl shadow-xl border border-border group hover:border-primary/50 transition-all">
            <div className="flex justify-between items-start mb-4">
              <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${exam.isActive ? 'bg-green-500/10 text-green-500' : 'bg-destructive/10 text-destructive'}`}>
                {exam.isActive ? 'Active' : 'Inactive'}
              </span>
              <span className="text-muted-foreground font-mono text-xs">{exam.token}</span>
            </div>
            <h3 className="text-xl font-bold mb-2 group-hover:text-primary transition-colors">{exam.title}</h3>
            <p className="text-muted-foreground text-sm mb-6 line-clamp-2">{exam.description}</p>
            
            <div className="flex items-center gap-4 text-sm text-muted-foreground mb-6">
              <span className="flex items-center gap-1">⏱️ {exam.durationMinutes}m</span>
              <span className="flex items-center gap-1">❓ {(exam as any).questions?.length || 0} Questions</span>
            </div>

            <div className="flex gap-2">
               <Link 
                 to={`/admin/exams/${exam.id}`}
                 className="flex-1 bg-muted hover:bg-primary hover:text-primary-foreground text-center py-2 rounded-lg font-bold transition-all"
               >
                 EDIT
               </Link>
               <button className="flex-1 bg-muted hover:bg-accent text-center py-2 rounded-lg font-bold transition-all">
                 STATS
               </button>
            </div>
          </div>
        ))}
      </div>
      
      <Link to="/" className="mt-12 block text-center text-primary hover:underline font-bold">
        ← Back to Portal
      </Link>
    </div>
  );
}
