import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../../lib/axios";

export function TokenEntry() {
  const [token, setToken] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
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
      setError(
        err.response?.data?.message || "Invalid token. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md w-full mx-auto bg-card p-10 rounded-2xl shadow-2xl border border-border">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-extrabold mb-2 bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
          Join Exam
        </h1>
        <p className="text-muted-foreground">
          Enter your 6-character access token to begin.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <input
            type="text"
            value={token}
            onChange={(e) => setToken(e.target.value.toUpperCase())}
            placeholder="A1B2C3"
            maxLength={6}
            className="w-full text-center text-4xl font-mono tracking-widest p-4 rounded-xl border-2 border-muted focus:border-primary focus:ring-4 focus:ring-primary/20 transition-all uppercase outline-none"
            required
          />
        </div>

        {error && (
          <div className="bg-destructive/10 text-destructive text-sm p-4 rounded-lg flex items-center border border-destructive/20">
            <span className="mr-2">⚠️</span> {error}
          </div>
        )}

        <button
          type="submit"
          disabled={loading || token.length < 3}
          className="w-full bg-primary text-primary-foreground text-xl font-bold py-4 rounded-xl shadow-lg hover:shadow-primary/30 hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-50 disabled:grayscale"
        >
          {loading ? "Validating..." : "START EXAM"}
        </button>
      </form>

      <p className="mt-8 text-center text-xs text-muted-foreground uppercase tracking-widest">
        Computer Based Test System v1.0
      </p>
    </div>
  );
}
