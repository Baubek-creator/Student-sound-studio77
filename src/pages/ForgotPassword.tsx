import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Navbar } from "@/components/Navbar";
import { useAuth } from "@/lib/auth";
import { apiForgotPassword, apiResetPassword } from "@/lib/api";
import { toast } from "sonner";
import { Loader2, KeyRound, CheckCircle2, ArrowLeft } from "lucide-react";

type Step = "verify" | "reset" | "done";

const ForgotPassword = () => {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [step, setStep] = useState<Step>("verify");
  const [loading, setLoading] = useState(false);

  // Step 1
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [resetToken, setResetToken] = useState("");

  // Step 2
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const field =
    "w-full bg-card border border-border rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary transition";

  // ── Step 1: verify identity ───────────────────────────────────────────────
  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username || !email) { toast.error("Fill in all fields"); return; }
    try {
      setLoading(true);
      const data = await apiForgotPassword(username, email);
      setResetToken(data.reset_token);
      setStep("reset");
      toast.success("Identity confirmed! Set your new password.");
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Not found");
    } finally {
      setLoading(false);
    }
  };

  // ── Step 2: set new password ──────────────────────────────────────────────
  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPassword || !confirmPassword) { toast.error("Fill in all fields"); return; }
    if (newPassword.length < 6) { toast.error("Password must be at least 6 characters"); return; }
    if (newPassword !== confirmPassword) { toast.error("Passwords do not match"); return; }
    try {
      setLoading(true);
      const data = await apiResetPassword(resetToken, newPassword);
      login(data.token, data.role, data.username);
      setStep("done");
      toast.success("Password changed! You are now logged in.");
      setTimeout(() => navigate("/episodes"), 2000);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Reset failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="container py-16 max-w-md">
        {/* Icon + title */}
        <div className="text-center mb-8">
          <div className="w-14 h-14 rounded-full bg-primary text-primary-foreground grid place-items-center mx-auto mb-4">
            <KeyRound className="w-6 h-6" />
          </div>
          <h1 className="font-display text-3xl font-semibold">
            {step === "verify" && "Forgot password?"}
            {step === "reset" && "Set new password"}
            {step === "done" && "All done!"}
          </h1>
          <p className="text-muted-foreground mt-1">
            {step === "verify" && "Enter your username and email to continue"}
            {step === "reset" && "Choose a strong new password"}
            {step === "done" && "Redirecting you to episodes…"}
          </p>
        </div>

        <div className="bg-card border border-border rounded-3xl p-8">

          {/* Step indicator */}
          <div className="flex items-center gap-2 mb-6">
            {["verify", "reset", "done"].map((s, i) => (
              <div key={s} className="flex items-center gap-2 flex-1">
                <div className={`w-7 h-7 rounded-full grid place-items-center text-xs font-bold transition
                  ${step === s ? "bg-primary text-primary-foreground" :
                    ["verify","reset","done"].indexOf(step) > i
                      ? "bg-primary/20 text-primary" : "bg-muted text-muted-foreground"}`}>
                  {["verify","reset","done"].indexOf(step) > i ? "✓" : i + 1}
                </div>
                {i < 2 && <div className={`flex-1 h-0.5 rounded ${["verify","reset","done"].indexOf(step) > i ? "bg-primary/40" : "bg-muted"}`} />}
              </div>
            ))}
          </div>

          {/* ── Step 1 ── */}
          {step === "verify" && (
            <form onSubmit={handleVerify} className="space-y-4">
              <div>
                <label className="text-sm font-medium mb-1.5 block">Username</label>
                <input className={field} placeholder="your_username" value={username}
                  onChange={e => setUsername(e.target.value)} />
              </div>
              <div>
                <label className="text-sm font-medium mb-1.5 block">Email</label>
                <input className={field} type="email" placeholder="you@university.edu" value={email}
                  onChange={e => setEmail(e.target.value)} />
              </div>
              <button type="submit" disabled={loading}
                className="w-full inline-flex items-center justify-center gap-2 bg-primary text-primary-foreground font-medium rounded-xl px-6 py-3.5 hover:opacity-95 disabled:opacity-60 transition">
                {loading ? <><Loader2 className="w-4 h-4 animate-spin" /> Checking…</> : "Confirm identity"}
              </button>
            </form>
          )}

          {/* ── Step 2 ── */}
          {step === "reset" && (
            <form onSubmit={handleReset} className="space-y-4">
              <div>
                <label className="text-sm font-medium mb-1.5 block">New password</label>
                <input className={field} type="password" placeholder="min 6 characters"
                  value={newPassword} onChange={e => setNewPassword(e.target.value)} />
              </div>
              <div>
                <label className="text-sm font-medium mb-1.5 block">Confirm password</label>
                <input className={field} type="password" placeholder="repeat password"
                  value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} />
                {confirmPassword && newPassword !== confirmPassword && (
                  <p className="text-xs text-destructive mt-1">Passwords do not match</p>
                )}
                {confirmPassword && newPassword === confirmPassword && (
                  <p className="text-xs text-green-600 mt-1">✓ Passwords match</p>
                )}
              </div>
              <button type="submit" disabled={loading || newPassword !== confirmPassword}
                className="w-full inline-flex items-center justify-center gap-2 bg-primary text-primary-foreground font-medium rounded-xl px-6 py-3.5 hover:opacity-95 disabled:opacity-60 transition">
                {loading ? <><Loader2 className="w-4 h-4 animate-spin" /> Saving…</> : "Save new password"}
              </button>
              <button type="button" onClick={() => setStep("verify")}
                className="w-full flex items-center justify-center gap-2 text-sm text-muted-foreground hover:text-foreground transition">
                <ArrowLeft className="w-3.5 h-3.5" /> Back
              </button>
            </form>
          )}

          {/* ── Step 3: done ── */}
          {step === "done" && (
            <div className="text-center py-6">
              <CheckCircle2 className="w-16 h-16 text-green-500 mx-auto mb-4" />
              <p className="text-lg font-medium">Password changed successfully!</p>
              <p className="text-sm text-muted-foreground mt-1">You are now logged in.</p>
            </div>
          )}

          {/* Back to login */}
          {step !== "done" && (
            <div className="mt-6 text-center text-sm text-muted-foreground">
              Remembered it?{" "}
              <Link to="/login" className="text-primary hover:underline font-medium">Log in</Link>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default ForgotPassword;
