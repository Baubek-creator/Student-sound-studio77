import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Navbar } from "@/components/Navbar";
import { getAnalytics, Analytics as AnalyticsType } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { BarChart2, Headphones, Mic, Users } from "lucide-react";

const Analytics = () => {
  const { isAdmin } = useAuth();
  const navigate = useNavigate();
  const [data, setData] = useState<AnalyticsType | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isAdmin) { navigate("/"); return; }
    getAnalytics().then(setData).catch(e => setError(e.message));
  }, [isAdmin]);

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="container py-12 md:py-20">
        <span className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Dashboard</span>
        <h1 className="font-display text-4xl md:text-5xl font-semibold mt-2 mb-10">Analytics</h1>

        {error && <p className="text-destructive">{error}</p>}

        {data && (
          <>
            {/* Stats */}
            <div className="grid sm:grid-cols-3 gap-4 mb-10">
              {[
                { icon: Mic, label: "Total Episodes", value: data.total_episodes },
                { icon: Headphones, label: "Total Plays", value: data.total_plays },
                { icon: Users, label: "Registered Users", value: data.total_users },
              ].map(s => (
                <div key={s.label} className="bg-card border border-border rounded-2xl p-6">
                  <s.icon className="w-5 h-5 text-primary mb-3" />
                  <div className="font-display text-4xl font-semibold">{s.value}</div>
                  <div className="text-sm text-muted-foreground mt-1">{s.label}</div>
                </div>
              ))}
            </div>

            {/* Top episodes */}
            <div className="bg-card border border-border rounded-2xl p-6">
              <h2 className="font-display text-2xl font-semibold mb-4 flex items-center gap-2">
                <BarChart2 className="w-5 h-5 text-primary" /> Top Episodes
              </h2>
              {data.top_episodes.length === 0 ? (
                <p className="text-muted-foreground text-sm">No plays yet.</p>
              ) : (
                <div className="space-y-3">
                  {data.top_episodes.map((ep, i) => (
                    <div key={ep.id} className="flex items-center gap-4">
                      <span className="font-display text-2xl text-muted-foreground/40 w-8">
                        {i + 1}
                      </span>
                      <div className="flex-1 min-w-0">
                        <div className="font-medium truncate">{ep.title}</div>
                        <div className="text-xs text-muted-foreground">{ep.author}</div>
                      </div>
                      <div className="flex items-center gap-1.5 text-sm font-medium">
                        <Headphones className="w-4 h-4 text-primary" />
                        {ep.play_count}
                      </div>
                      {/* Bar */}
                      <div className="w-24 h-2 rounded-full bg-muted overflow-hidden">
                        <div className="h-full bg-primary rounded-full"
                          style={{ width: `${data.top_episodes[0].play_count > 0 ? (ep.play_count / data.top_episodes[0].play_count) * 100 : 0}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* RSS link */}
            <div className="mt-6 p-4 bg-muted rounded-2xl flex items-center justify-between">
              <div>
                <div className="font-medium text-sm">RSS Feed</div>
                <div className="text-xs text-muted-foreground">Subscribe in any podcast app</div>
              </div>
              <a href="http://localhost:5000/rss.xml" target="_blank" rel="noopener"
                className="px-4 py-2 bg-primary text-primary-foreground rounded-full text-sm font-medium hover:opacity-90 transition">
                Open RSS
              </a>
            </div>
          </>
        )}

        {!data && !error && (
          <div className="grid sm:grid-cols-3 gap-4">
            {[0,1,2].map(i => <div key={i} className="h-32 rounded-2xl bg-muted animate-pulse" />)}
          </div>
        )}
      </main>
    </div>
  );
};

export default Analytics;
