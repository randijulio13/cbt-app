import { useState, useEffect } from 'react';

interface ExamTimerProps {
  endTime: string | Date;
  onTimeUp: () => void;
}

export function ExamTimer({ endTime, onTimeUp }: ExamTimerProps) {
  const [timeLeft, setTimeLeft] = useState<string>('');

  useEffect(() => {
    const end = new Date(endTime).getTime();

    const timer = setInterval(() => {
      const now = new Date().getTime();
      const distance = end - now;

      if (distance < 0) {
        clearInterval(timer);
        setTimeLeft('00:00:00');
        onTimeUp();
        return;
      }

      const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((distance % (1000 * 60)) / 1000);

      setTimeLeft(
        `${hours.toString().padStart(2, '0')}:${minutes
          .toString()
          .padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`
      );
    }, 1000);

    return () => clearInterval(timer);
  }, [endTime, onTimeUp]);

  return (
    <div className="bg-primary text-primary-foreground px-4 py-2 rounded-lg font-mono text-xl shadow-lg border-2 border-primary-foreground/20 animate-pulse">
      <span className="text-sm uppercase mr-2 opacity-80">Remaining Time:</span>
      {timeLeft || '--:--:--'}
    </div>
  );
}
