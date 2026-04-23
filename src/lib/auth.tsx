import { createContext, useContext, useState, useEffect, ReactNode } from "react";

export type UserRole = "admin" | "user" | null;

interface AuthState {
  token: string | null;
  role: UserRole;
  username: string | null;
}

interface AuthContextType extends AuthState {
  login: (token: string, role: string, username: string) => void;
  logout: () => void;
  isLoggedIn: boolean;
  isAdmin: boolean;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [auth, setAuth] = useState<AuthState>(() => {
    try {
      const raw = localStorage.getItem("spc_auth");
      if (raw) return JSON.parse(raw);
    } catch {}
    return { token: null, role: null, username: null };
  });

  const login = (token: string, role: string, username: string) => {
    const next = { token, role: role as UserRole, username };
    setAuth(next);
    localStorage.setItem("spc_auth", JSON.stringify(next));
  };

  const logout = () => {
    setAuth({ token: null, role: null, username: null });
    localStorage.removeItem("spc_auth");
  };

  return (
    <AuthContext.Provider value={{
      ...auth,
      login, logout,
      isLoggedIn: !!auth.token,
      isAdmin: auth.role === "admin",
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be inside AuthProvider");
  return ctx;
}
