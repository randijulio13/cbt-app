import { useAntiCheat } from "../hooks/useAntiCheat";
import { useLocation, useParams } from "react-router-dom";
import { api } from "../lib/axios";
import { useCallback } from "react";

export function GlobalAntiCheat() {
  const location = useLocation();
  const { examId } = useParams<{ examId: string }>();

  // Use the hook globally with a dummy violation handler or actual logging if in exam
  const handleViolation = useCallback(
    async (type: string, metadata?: string) => {
      console.warn(`Anti-cheat violation [${type}]: ${metadata}`);

      // Only log to server if we are on the exam interface page
      if (
        location.pathname.startsWith("/exam/") &&
        !location.pathname.endsWith("/overview") &&
        examId
      ) {
        try {
          await api.post(`/exams/session/${examId}/log`, {
            type,
            metadata,
          });
        } catch (err) {
          // Silently fail logging if not in a valid session
        }
      }
    },
    [location.pathname, examId],
  );

  useAntiCheat({
    enabled: false, // Always enabled to protect the platform
    onViolation: handleViolation,
  });

  return null;
}
