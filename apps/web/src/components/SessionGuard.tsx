import { useEffect } from "react";
import { api } from "../lib/axios";
import { useAuthStore } from "../hooks/useAuthStore";

export function SessionGuard() {
  const { isAuthenticated, token } = useAuthStore();

  useEffect(() => {
    if (!isAuthenticated || !token) return;

    // Initial check
    const checkSession = async () => {
      try {
        await api.get("/auth/validate");
      } catch (err) {
        // Interceptor handles logout on 401
        console.error("Session validation failed", err);
      }
    };

    const intervalId = setInterval(checkSession, 30000); // Check every 30 seconds

    return () => clearInterval(intervalId);
  }, [isAuthenticated, token]);

  return null; // Side-effect only component
}
