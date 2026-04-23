import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Navbar } from "@/components/Navbar";
import { EpisodeCard } from "@/components/EpisodeCard";
import { Episode, getEpisodes } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { Mic, RefreshCw, Search } from "lucide-react";

const Episodes = () => {
  const { isAdmin } = useAuth();
  const [episodes, setEpisodes] = useState<Episode[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [searching, setSearching] = useState(false);

  const load = (q = "") => {
    setEpisodes(null); setError(null);
    getEpisodes(q || undefined)
      .then(setEpisodes)
      .catch(e => setError(e.message));
  };

  useEffect(() => { load(); }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setSearching(true);
    load(query);
    setSearching(false);
  };

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="container py-12 md:py-20">
        <div className="flex items-end justify-between flex-wrap gap-4 mb-8">
          <div>
            <span className="text-xs uppercase tracking-[0.2em] text-muted-foreground">The library</span>
            <h1 className="font-display text-4xl md:text-5xl font-semibold mt-2">All episodes</h1>
          </div>
          <div className="flex gap-3">
            <button onClick={() => load(query)}
              className="inline-flex items-center gap-2 bg-card border border-border rounded-full px-4 py-2.5 text-sm font-medium hover:bg-secondary transition">
              <RefreshCw className="w-4 h-4" /> Refresh
            </button>
            {isAdmin && (
              <Link to="/upload"
                className="inline-flex items-center gap-2 bg-foreground text-background rounded-full px-5 py-2.5 text-sm font-medium hover:opacity-90 transition">
                <Mic className="w-4 h-4" /> Upload
              </Link>
            )}
          </div>
        </div>

        {/* Search */}
        <form onSubmit={handleSearch} className="flex gap-2 mb-8">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder="Search episodes, authors…"
              className="w-full pl-9 pr-4 py-2.5 bg-card border border-border rounded-full text-sm outline-none focus:ring-2 focus:ring-primary/40 transition"
            />
          </div>
          <button type="submit" disabled={searching}
            className="px-5 py-2.5 bg-primary text-primary-foreground rounded-full text-sm font-medium hover:opacity-90 transition">
            Search
          </button>
          {query && (
            <button type="button" onClick={() => { setQuery(""); load(""); }}
              className="px-4 py-2.5 bg-muted text-muted-foreground rounded-full text-sm hover:bg-secondary transition">
              Clear
            </button>
          )}
        </form>

        {/* Loading */}
        {episodes === null && !error && (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {[0,1,2].map(i => <div key={i} className="h-64 rounded-3xl bg-muted animate-pulse" />)}
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="text-center py-20 border border-dashed border-destructive/40 rounded-3xl">
            <p className="text-destructive font-display text-xl mb-2">Connection error</p>
            <p className="text-muted-foreground text-sm mb-4">{error}</p>
            <p className="text-xs text-muted-foreground mb-6">Run: <code className="bg-muted px-2 py-1 rounded">python server/app.py</code></p>
            <button onClick={() => load(query)}
              className="inline-flex items-center gap-2 bg-primary text-primary-foreground rounded-full px-5 py-2.5 text-sm font-medium">
              <RefreshCw className="w-4 h-4" /> Retry
            </button>
          </div>
        )}

        {/* Empty */}
        {episodes?.length === 0 && (
          <div className="text-center py-20 border border-dashed border-border rounded-3xl">
            <Mic className="w-8 h-8 mx-auto text-muted-foreground mb-3" />
            <p className="font-display text-2xl mb-2">{query ? "No results found." : "Silence on the airwaves."}</p>
            {!query && isAdmin && (
              <Link to="/upload" className="inline-flex bg-primary text-primary-foreground rounded-full px-5 py-2.5 text-sm font-medium mt-4">
                Upload first episode
              </Link>
            )}
          </div>
        )}

        {/* List */}
        {episodes && episodes.length > 0 && (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {episodes.map((ep, i) => (
              <EpisodeCard key={ep.id} episode={ep} index={i}
                activeId={activeId} setActiveId={setActiveId}
                onDeleted={id => { setEpisodes(p => p?.filter(e => e.id !== id) ?? p); if (activeId === id) setActiveId(null); }}
                onEdited={updated => setEpisodes(p => p?.map(e => e.id === updated.id ? updated : e) ?? p)}
              />
            ))}
          </div>
        )}
      </main>
    </div>
  );
};

export default Episodes;
