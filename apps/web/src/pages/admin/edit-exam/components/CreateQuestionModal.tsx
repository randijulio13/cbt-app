import { useState } from 'react';
import { api } from '../../../../lib/axios';

interface CreateQuestionModalProps {
  onCreated: () => void;
  onClose: () => void;
  examId: string;
}

export function CreateQuestionModal({ onCreated, onClose, examId }: CreateQuestionModalProps) {
  const [text, setText] = useState('');
  const [category, setCategory] = useState('');
  const [type, setType] = useState<'multiple_choice' | 'essay' | 'weighted'>('multiple_choice');
  const [options, setOptions] = useState([
    { text: '', isCorrect: true, score: 1 },
    { text: '', isCorrect: false, score: 0 },
    { text: '', isCorrect: false, score: 0 },
    { text: '', isCorrect: false, score: 0 },
  ]);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post(`/exams/${examId}/questions`, 
        { text, type, category, options: type === 'essay' ? [] : options }
      );
      onCreated();
    } catch (err) {
      alert('Failed to create question');
    } finally {
      setLoading(false);
    }
  };

  const updateOption = (index: number, field: string, value: any) => {
    const newOptions = [...options];
    (newOptions[index] as any)[field] = value;
    setOptions(newOptions);
  };

  return (
    <div className="fixed inset-0 bg-background/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <form onSubmit={handleSubmit} className="bg-card w-full max-w-2xl rounded-3xl shadow-2xl border border-border overflow-hidden flex flex-col max-h-[90vh]">
        <div className="p-6 border-b border-border flex justify-between items-center">
          <h2 className="text-2xl font-black">Create New Question</h2>
          <button type="button" onClick={onClose} className="text-muted-foreground hover:text-foreground text-2xl px-2">✕</button>
        </div>

        <div className="p-8 space-y-6 overflow-y-auto">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-bold mb-2 uppercase tracking-tight text-muted-foreground">Type</label>
              <select 
                value={type}
                onChange={(e: any) => setType(e.target.value)}
                className="w-full bg-muted p-3 rounded-xl border border-border focus:ring-2 focus:ring-primary outline-none"
              >
                <option value="multiple_choice">Multiple Choice</option>
                <option value="essay">Essay</option>
                <option value="weighted">Weighted Scoring</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-bold mb-2 uppercase tracking-tight text-muted-foreground">Category</label>
              <input 
                type="text"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full bg-muted p-3 rounded-xl border border-border focus:ring-2 focus:ring-primary outline-none"
                placeholder="e.g. Math, Science"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-bold mb-2 uppercase tracking-tight text-muted-foreground">Question Text</label>
            <textarea 
              required
              value={text}
              onChange={(e) => setText(e.target.value)}
              className="w-full bg-muted p-4 rounded-xl border border-border focus:ring-2 focus:ring-primary outline-none min-h-[100px]"
              placeholder="Enter question here..."
            />
          </div>

          {type !== 'essay' && (
            <div className="space-y-4">
              <label className="block text-sm font-bold uppercase tracking-tight text-muted-foreground">Answer Options & Scores</label>
              {options.map((opt, i) => (
                <div key={i} className="flex gap-3 items-center">
                  <span className="font-mono font-bold text-muted-foreground">{String.fromCharCode(65 + i)}</span>
                  <input 
                    type="text" 
                    required
                    placeholder="Option text..."
                    value={opt.text}
                    onChange={(e) => updateOption(i, 'text', e.target.value)}
                    className="flex-1 bg-muted p-3 rounded-xl border border-border focus:border-primary outline-none"
                  />
                  <input 
                    type="number"
                    value={opt.score}
                    onChange={(e) => updateOption(i, 'score', parseInt(e.target.value))}
                    className="w-20 bg-muted p-3 rounded-xl border border-border focus:border-primary outline-none text-center"
                    placeholder="Score"
                  />
                  {type === 'multiple_choice' && (
                    <button 
                      type="button"
                      onClick={() => updateOption(i, 'isCorrect', !opt.isCorrect)}
                      className={`px-3 py-3 rounded-xl font-bold text-[10px] transition-all flex-shrink-0 ${
                        opt.isCorrect ? 'bg-green-500 text-white shadow-md' : 'bg-muted text-muted-foreground'
                      }`}
                    >
                      {opt.isCorrect ? 'VALID' : 'INVALID'}
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="p-6 bg-muted/30 border-t border-border flex justify-end gap-3">
          <button type="button" onClick={onClose} className="px-6 py-2 rounded-xl font-bold">CANCEL</button>
          <button 
            type="submit" 
            disabled={loading}
            className="px-8 py-2 bg-primary text-primary-foreground rounded-xl font-bold shadow-lg hover:scale-105 transition-all"
          >
            {loading ? 'SAVING...' : 'SAVE & LINK'}
          </button>
        </div>
      </form>
    </div>
  );
}
