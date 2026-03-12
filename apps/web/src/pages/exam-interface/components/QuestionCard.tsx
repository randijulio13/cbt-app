import { Question, Option, seededShuffle } from "@cbt/shared";

interface QuestionCardProps {
  question: Question;
  seed: number;
  selectedOptionId?: string;
  onSelectOption: (optionId: string | any) => void;
  index: number;
}

export function QuestionCard({
  question,
  seed,
  selectedOptionId,
  onSelectOption,
  index,
}: QuestionCardProps) {
  // Shuffled options deterministically based on seed + question.id
  // We use sum of seed and a hash of question.id to ensure different questions have different option shuffles
  const questionSeed =
    seed +
    question.id.split("").reduce((acc, char) => acc + char.charCodeAt(0), 0);
  const options = seededShuffle(question.options, questionSeed);

  return (
    <div className="bg-card p-8 rounded-3xl shadow-xl border border-border animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex justify-between items-start mb-6">
        <div className="flex items-center gap-3">
          <span className="bg-primary text-primary-foreground w-10 h-10 rounded-full flex items-center justify-center font-bold">
            {index + 1}
          </span>
          <span className="bg-primary/10 text-primary px-4 py-1 rounded-full text-xs font-black uppercase tracking-widest">
            {question.category || "General"}
          </span>
        </div>
        <span className="text-muted-foreground text-xs font-bold uppercase">
          {question.type.replace("_", " ")}
        </span>
      </div>

      <h2 className="text-2xl font-bold mb-10 leading-relaxed">
        {question.text}
      </h2>

      {question.type === "essay" ? (
        <textarea
          className="w-full bg-muted p-6 rounded-2xl border-2 border-border focus:border-primary outline-none min-h-[200px] text-lg transition-all"
          placeholder="Type your answer here..."
          value={selectedOptionId || ""}
          onChange={(e) => onSelectOption(e.target.value)}
        />
      ) : (
        <div className="space-y-4">
          {options.map((option, i) => (
            <button
              key={option.id}
              onClick={() => onSelectOption(option.id)}
              className={`w-full text-left p-6 rounded-2xl border-2 transition-all flex items-center gap-4 group ${
                selectedOptionId === option.id
                  ? "border-primary bg-primary/5 shadow-md scale-[1.02]"
                  : "border-border hover:border-primary/30 hover:bg-muted/50"
              }`}
            >
              <div
                className={`w-8 h-8 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-colors ${
                  selectedOptionId === option.id
                    ? "bg-primary border-primary text-primary-foreground"
                    : "border-muted-foreground group-hover:border-primary"
                }`}
              >
                {String.fromCharCode(65 + i)}
              </div>
              <span className="text-lg font-medium flex-1">{option.text}</span>
              {/* {question.type === 'weighted' && (
                <span className="text-xs font-bold text-muted-foreground bg-muted px-2 py-1 rounded-md">
                  Weight: {option.score}
                </span>
              )} */}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
