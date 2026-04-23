import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Navbar } from "@/components/Navbar";
import { useAuth } from "@/lib/auth";
import { apiRegister } from "@/lib/api";
import { toast } from "sonner";
import { Loader2, Mic } from "lucide-react";

const Register = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username || !email || !password) { toast.error("Fill in all fields"); return; }
    if (password.length < 6) { toast.error("Password must be at least 6 characters"); return; }
    try {
      setLoading(true);
      const data = await apiRegister(username, email, password);
      login(data.token, data.role, data.username);
      toast.success("Account created! Welcome 🎙️");
      navigate("/episodes");
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Register failed");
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
          <h1 className="font-display text-3xl font-semibold">Join the channel</h1>
          <p className="text-muted-foreground mt-1">Create an account to download episodes</p>
        </div>

        <div className="bg-card border border-border rounded-3xl p-8">
          <form onSubmit={onSubmit} className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-1.5 block">Username</label>
              <input className={field} placeholder="cool_student" value={username}
                onChange={e => setUsername(e.target.value)} />
            </div>
            <div>
              <label className="text-sm font-medium mb-1.5 block">Email</label>
              <input className={field} type="email" placeholder="you@university.edu" value={email}
                onChange={e => setEmail(e.target.value)} />
            </div>
            <div>
              <label className="text-sm font-medium mb-1.5 block">Password</label>
              <input className={field} type="password" placeholder="min 6 characters" value={password}
                onChange={e => setPassword(e.target.value)} />
            </div>
            <button type="submit" disabled={loading}
              className="w-full inline-flex items-center justify-center gap-2 bg-primary text-primary-foreground font-medium rounded-xl px-6 py-3.5 hover:opacity-95 disabled:opacity-60 transition">
              {loading ? <><Loader2 className="w-4 h-4 animate-spin" /> Creating…</> : "Create account"}
            </button>
          </form>
          <div className="mt-6 text-center text-sm text-muted-foreground">
            Already have an account?{" "}
            <Link to="/login" className="text-primary hover:underline font-medium">Log in</Link>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Register;
