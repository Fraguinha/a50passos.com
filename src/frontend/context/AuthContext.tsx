import { createContext, useEffect, useState, type ReactNode } from "react";
import { checkAuthStatus, logout as apiLogout } from "@/lib/api";
import type { User } from "@/types/user";

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  logout: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextType>({
  user: null,
  isLoading: true,
  logout: async () => {},
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    checkAuthStatus()
      .then((status) => {
        if (status.authenticated && status.user) {
          setUser(status.user);
        }
      })
      .catch(() => {})
      .finally(() => setIsLoading(false));
  }, []);

  const logout = async () => {
    const res = await apiLogout();
    setUser(null);
    if (res.logoutUrl && /^https?:\/\//.test(res.logoutUrl)) {
      window.location.href = res.logoutUrl;
    }
  };

  return (
    <AuthContext.Provider value={{ user, isLoading, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
