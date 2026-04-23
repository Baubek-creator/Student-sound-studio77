import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Navbar } from "@/components/Navbar";
import { useAuth } from "@/lib/auth";
import { apiLogin } from "@/lib/api";
import { toast } from "sonner";
import { Loader2, Mic } from "lucide-react";

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username || !password) { toast.error("Fill in all fields"); return; }
    try {
      setLoading(true);
      const data = await apiLogin(username, password);
      login(data.token, data.role, data.username);
      toast.success(`Welcome back, ${data.username}!`);
      navigate("/episodes");
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Login failed");
    } finally {
      setLoading(false);
    }
  };

  const field = "w-full bg-card border border-border rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary transition";

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="container py-16 max-w-md">
        <div className="text-center mb-8">
          <div className="w-14 h-14 rounded-full bg-primary text-primary-foreground grid place-items-center mx-auto mb-4">
            <Mic className="w-6 h-6" />
          </div>
          <h1 className="font-display text-3xl font-semibold">Welcome back</h1>
          <p className="text-muted-foreground mt-1">Log in to download episodes</p>
        </div>

        <div className="bg-card border border-border rounded-3xl p-8">
          <form onSubmit={onSubmit} className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-1.5 block">Username</label>
              <input className={field} placeholder="your_username" value={username}
                onChange={e => setUsername(e.target.value)} />
            </div>
            <div>
              <label className="text-sm font-medium mb-1.5 block">Password</label>
              <input className={field} type="password" placeholder="••••••••" value={password}
                onChange={e => setPassword(e.target.value)} />
            </div>
            <button type="submit" disabled={loading}
              className="w-full inline-flex items-center justify-center gap-2 bg-primary text-primary-foreground font-medium rounded-xl px-6 py-3.5 hover:opacity-95 disabled:opacity-60 transition">
              {loading ? <><Loader2 className="w-4 h-4 animate-spin" /> Logging in…</> : "Log in"}
            </button>
          </form>

          <div className="mt-6 text-center text-sm text-muted-foreground">
            Forgot your password?{" "}
            <Link to="/forgot-password" className="text-primary hover:underline font-medium">
              Reset it
            </Link>
          </div>
          <div className="mt-3 text-center text-sm text-muted-foreground">
            No account?{" "}
            <Link to="/register" className="text-primary hover:underline font-medium">
              Sign up
            </Link>
          </div>

          {/* Demo hint */}
          <div className="mt-4 p-3 bg-muted rounded-xl text-xs text-muted-foreground text-center">
            Admin: <code className="font-mono">admin</code> / <code className="font-mono">admin123</code>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Login;
