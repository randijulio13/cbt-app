interface ExamNavigationProps {
  totalQuestions: number;
  currentIndex: number;
  answeredIndices: number[];
  flaggedIndices: number[];
  onPageChange: (index: number) => void;
}

export function ExamNavigation({
  totalQuestions,
  currentIndex,
  answeredIndices,
  flaggedIndices,
  onPageChange,
}: ExamNavigationProps) {
  return (
    <div className="bg-card p-6 rounded-xl shadow-lg border border-border">
      <h3 className="text-lg font-semibold mb-4 border-b pb-2">Question List</h3>
      <div className="grid grid-cols-5 gap-3">
        {Array.from({ length: totalQuestions }).map((_, i) => (
          <button
            key={i}
            onClick={() => onPageChange(i)}
            className={`w-10 h-10 rounded-md flex items-center justify-center text-sm font-bold transition-all relative ${
              currentIndex === i
                ? 'bg-primary text-primary-foreground scale-110 shadow-md ring-2 ring-primary ring-offset-2'
                : answeredIndices.includes(i)
                ? 'bg-green-500 text-white shadow-sm'
                : 'bg-muted text-muted-foreground hover:bg-accent hover:text-accent-foreground'
            } ${flaggedIndices.includes(i) ? 'border-2 border-orange-500' : ''}`}
          >
            {i + 1}
            {flaggedIndices.includes(i) && (
              <span className="absolute -top-1 -right-1 w-3 h-3 bg-orange-500 rounded-full border-2 border-card"></span>
            )}
          </button>
        ))}
      </div>
      <div className="mt-6 flex flex-col gap-2 text-xs text-muted-foreground">
         <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-primary rounded"></div>
            <span>Current Question</span>
         </div>
         <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-green-500 rounded"></div>
            <span>Answered</span>
         </div>
         <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-orange-500 rounded"></div>
            <span>Flagged for Review</span>
         </div>
         <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-muted rounded"></div>
            <span>Unanswered</span>
         </div>
      </div>
    </div>
  );
}
