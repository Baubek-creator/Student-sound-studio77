import { Link, useNavigate } from "react-router-dom";
import { Mic, LogIn, LogOut, BarChart2, User } from "lucide-react";
import { useAuth } from "@/lib/auth";

export const Navbar = () => {
  const { isLoggedIn, isAdmin, username, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <header className="border-b border-border bg-background/80 backdrop-blur sticky top-0 z-50">
      <div className="container flex items-center justify-between h-16">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2 font-display font-semibold text-lg">
          <span className="w-8 h-8 rounded-full bg-primary text-primary-foreground grid place-items-center">
            <Mic className="w-4 h-4" />
          </span>
          SPC
        </Link>

        {/* Nav links */}
        <nav className="hidden sm:flex items-center gap-1">
          <NavLink to="/">Home</NavLink>
          <NavLink to="/episodes">Episodes</NavLink>
          {isAdmin && <NavLink to="/upload">Upload</NavLink>}
          {isAdmin && <NavLink to="/analytics">Analytics</NavLink>}
        </nav>

        {/* Auth */}
        <div className="flex items-center gap-2">
          {isLoggedIn ? (
            <>
              <span className="hidden sm:flex items-center gap-1.5 text-sm text-muted-foreground">
                <User className="w-3.5 h-3.5" />
                {username}
                {isAdmin && (
                  <span className="text-[10px] bg-primary text-primary-foreground px-1.5 py-0.5 rounded-full font-medium uppercase tracking-wide">
                    Admin
                  </span>
                )}
              </span>
              <button
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 text-sm bg-muted hover:bg-destructive/10 hover:text-destructive px-3 py-1.5 rounded-full transition"
              >
                <LogOut className="w-3.5 h-3.5" /> Logout
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="inline-flex items-center gap-1.5 text-sm px-3 py-1.5 rounded-full border border-border hover:bg-muted transition"
              >
                <LogIn className="w-3.5 h-3.5" /> Login
              </Link>
              <Link
                to="/register"
                className="inline-flex items-center gap-1.5 text-sm px-3 py-1.5 rounded-full bg-primary text-primary-foreground hover:opacity-90 transition"
              >
                Sign up
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
};

const NavLink = ({ to, children }: { to: string; children: React.ReactNode }) => (
  <Link
    to={to}
    className="px-3 py-1.5 rounded-full text-sm hover:bg-muted transition text-foreground/80 hover:text-foreground"
  >
    {children}
  </Link>
);
