import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { Navbar } from "@/components/Navbar";
import { Player } from "@/components/Player";
import { Episode, getEpisode, resolveAudioUrl } from "@/lib/api";
import { ArrowLeft, Calendar, Headphones, User } from "lucide-react";

const EpisodePage = () => {
  const { id } = useParams<{ id: string }>();
  const [episode, setEpisode] = useState<Episode | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    getEpisode(id).then(setEpisode).catch(e => setError(e.message));
  }, [id]);

  if (error) return (
    <div className="min-h-screen"><Navbar />
      <main className="container py-20 text-center">
        <p className="text-destructive text-xl">{error}</p>
        <Link to="/episodes" className="text-primary hover:underline mt-4 inline-block">← Back</Link>
      </main>
    </div>
  );

  if (!episode) return (
    <div className="min-h-screen"><Navbar />
      <main className="container py-20">
        <div className="max-w-2xl mx-auto space-y-4">
          <div className="h-8 w-32 bg-muted rounded animate-pulse" />
          <div className="h-12 w-3/4 bg-muted rounded animate-pulse" />
          <div className="h-4 w-full bg-muted rounded animate-pulse" />
          <div className="h-4 w-2/3 bg-muted rounded animate-pulse" />
        </div>
      </main>
    </div>
  );

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="container py-12 md:py-20 max-w-2xl">
        <Link to="/episodes" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-8 transition">
          <ArrowLeft className="w-4 h-4" /> All episodes
        </Link>

        <div className="bg-card border border-border rounded-3xl p-8">
          <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground mb-4">
            <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5" />
              {new Date(episode.created_at).toLocaleDateString(undefined, { month: "long", day: "numeric", year: "numeric" })}
            </span>
            <span className="flex items-center gap-1"><User className="w-3.5 h-3.5" /> {episode.author}</span>
            <span className="flex items-center gap-1"><Headphones className="w-3.5 h-3.5" /> {episode.play_count} plays</span>
            {episode.duration_label && <span>{episode.duration_label}</span>}
          </div>

          <h1 className="font-display text-3xl md:text-4xl font-semibold mb-4 leading-tight">
            {episode.title}
          </h1>
          <p className="text-muted-foreground mb-8 leading-relaxed">{episode.description}</p>

          <div className="bg-background border border-border rounded-2xl p-4">
            <Player
              src={resolveAudioUrl(episode.audio_url)}
              episodeId={episode.id}
              downloadUrl={episode.download_url}
              isActive={true}
              onPlay={() => {}}
            />
          </div>
        </div>
      </main>
    </div>
  );
};

export default EpisodePage;
