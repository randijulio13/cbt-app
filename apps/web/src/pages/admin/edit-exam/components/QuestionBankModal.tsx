import { useState, useEffect } from 'react';
import { api } from '../../../../lib/axios';
import { Question } from '@cbt/shared';

interface QuestionBankModalProps {
  onLink: (questionIds: string[]) => void;
  onClose: () => void;
  excludeIds: string[];
}

export function QuestionBankModal({ onLink, onClose, excludeIds }: QuestionBankModalProps) {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [selected, setSelected] = useState<string[]>([]);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const fetchQuestions = async () => {
      try {
        const res = await api.get('/questions');
        // Filter out questions already in the exam
        setQuestions(res.data.filter((q: Question) => !excludeIds.includes(q.id)));
      } catch (err) {
        console.error(err);
      }
    };
    fetchQuestions();
  }, [excludeIds]);

  const filteredQuestions = questions.filter(q => 
    q.text.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="fixed inset-0 bg-background/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-card w-full max-w-2xl rounded-3xl shadow-2xl border border-border flex flex-col max-h-[90vh]">
        <div className="p-6 border-b border-border flex justify-between items-center">
          <h2 className="text-2xl font-black">Question Bank</h2>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground text-2xl px-2">✕</button>
        </div>

        <div className="p-4 border-b border-border">
          <input 
            type="text" 
            placeholder="Search questions..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-muted p-3 rounded-xl border border-border focus:ring-2 focus:ring-primary outline-none"
          />
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {filteredQuestions.map(q => (
            <div 
              key={q.id}
              onClick={() => setSelected(prev => prev.includes(q.id) ? prev.filter(id => id !== q.id) : [...prev, q.id])}
              className={`p-4 rounded-xl border-2 transition-all cursor-pointer flex items-center gap-4 ${
                selected.includes(q.id) ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/30'
              }`}
            >
              <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${
                selected.includes(q.id) ? 'bg-primary border-primary text-primary-foreground' : 'border-muted-foreground'
              }`}>
                {selected.includes(q.id) && '✓'}
              </div>
              <p className="flex-1 font-medium">{q.text}</p>
            </div>
          ))}
          {filteredQuestions.length === 0 && (
            <div className="text-center py-10 text-muted-foreground">No questions found matching your search.</div>
          )}
        </div>

        <div className="p-6 border-t border-border flex justify-end gap-3">
          <button 
            onClick={onClose}
            className="px-6 py-2 rounded-xl font-bold hover:bg-muted transition-all"
          >
            CANCEL
          </button>
          <button 
            disabled={selected.length === 0}
            onClick={() => onLink(selected)}
            className="px-6 py-2 bg-primary text-primary-foreground rounded-xl font-bold shadow-lg hover:scale-105 disabled:opacity-50 transition-all"
          >
            ADD SELECTED ({selected.length})
          </button>
        </div>
      </div>
    </div>
  );
}
