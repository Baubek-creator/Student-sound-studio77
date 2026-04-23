import { useState } from "react";
import { Link } from "react-router-dom";
import { Episode, resolveAudioUrl, deleteEpisode, editEpisode } from "@/lib/api";
import { Player } from "./Player";
import { Trash2, Loader2, Pencil, Check, X, Headphones } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/lib/auth";

type Props = {
  episode: Episode;
  activeId: string | null;
  setActiveId: (id: string) => void;
  index: number;
  onDeleted: (id: string) => void;
  onEdited: (ep: Episode) => void;
};

export const EpisodeCard = ({ episode, activeId, setActiveId, index, onDeleted, onEdited }: Props) => {
  const { isAdmin } = useAuth();
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editTitle, setEditTitle] = useState(episode.title);
  const [editDesc, setEditDesc] = useState(episode.description);
  const [editAuthor, setEditAuthor] = useState(episode.author);

  const date = new Date(episode.created_at).toLocaleDateString(undefined, {
    month: "short", day: "numeric", year: "numeric",
  });

  const audioSrc = resolveAudioUrl(episode.audio_url);

  const handleDelete = async () => {
    if (!confirming) {
      setConfirming(true);
      setTimeout(() => setConfirming(false), 3000);
      return;
    }
    try {
      setDeleting(true);
      await deleteEpisode(episode.id);
      toast.success("Episode deleted");
      onDeleted(episode.id);
    } catch {
      toast.error("Failed to delete");
      setDeleting(false);
      setConfirming(false);
    }
  };

  const handleSave = async () => {
    if (!editTitle || !editDesc || !editAuthor) { toast.error("All fields required"); return; }
    try {
      setSaving(true);
      const updated = await editEpisode(episode.id, { title: editTitle, description: editDesc, author: editAuthor });
      onEdited(updated);
      setEditing(false);
      toast.success("Episode updated");
    } catch {
      toast.error("Failed to update");
    } finally {
      setSaving(false);
    }
  };

  const field = "w-full bg-background border border-border rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary/40 transition";

  return (
    <article className="group relative bg-card rounded-3xl p-6 border border-border shadow-[0_1px_0_hsl(var(--border))] hover:shadow-xl hover:-translate-y-0.5 transition-all">
      {/* Header */}
      <div className="flex items-start justify-between gap-4 mb-3">
        <span className="font-display text-5xl text-muted-foreground/40 leading-none">
          {String(index + 1).padStart(2, "0")}
        </span>
        <div className="flex items-center gap-2">
          <span className="text-xs uppercase tracking-widest text-muted-foreground">{date}</span>
          {isAdmin && !editing && (
            <>
              <button onClick={() => setEditing(true)}
                className="opacity-0 group-hover:opacity-100 inline-flex items-center gap-1 rounded-full px-2 py-1 text-xs bg-muted text-muted-foreground hover:bg-blue-100 hover:text-blue-600 transition">
                <Pencil className="w-3 h-3" />
              </button>
              <button onClick={handleDelete} disabled={deleting}
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium transition
                  ${confirming ? "bg-destructive text-destructive-foreground" : "opacity-0 group-hover:opacity-100 bg-muted text-muted-foreground hover:bg-destructive/10 hover:text-destructive"}`}>
                {deleting ? <Loader2 className="w-3 h-3 animate-spin" /> : <Trash2 className="w-3 h-3" />}
                {confirming && !deleting && "Sure?"}
              </button>
            </>
          )}
        </div>
      </div>

      {/* Edit mode */}
      {editing ? (
        <div className="space-y-2 mb-4">
          <input className={field} value={editTitle} onChange={e => setEditTitle(e.target.value)} placeholder="Title" />
          <input className={field} value={editAuthor} onChange={e => setEditAuthor(e.target.value)} placeholder="Author" />
          <textarea className={`${field} min-h-20 resize-y`} value={editDesc} onChange={e => setEditDesc(e.target.value)} placeholder="Description" />
          <div className="flex gap-2">
            <button onClick={handleSave} disabled={saving}
              className="flex-1 inline-flex items-center justify-center gap-1.5 bg-primary text-primary-foreground rounded-lg px-3 py-2 text-sm font-medium transition hover:opacity-90 disabled:opacity-60">
              {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5" />}
              Save
            </button>
            <button onClick={() => setEditing(false)}
              className="inline-flex items-center gap-1.5 bg-muted text-muted-foreground rounded-lg px-3 py-2 text-sm transition hover:bg-secondary">
              <X className="w-3.5 h-3.5" /> Cancel
            </button>
          </div>
        </div>
      ) : (
        <>
          <Link to={`/episodes/${episode.id}`}>
            <h3 className="font-display text-2xl font-semibold mb-2 leading-tight hover:text-primary transition">
              {episode.title}
            </h3>
          </Link>
          <p className="text-sm text-muted-foreground mb-4 line-clamp-3">{episode.description}</p>
        </>
      )}

      <div className="flex items-center gap-2 mb-5 text-xs">
        <span className="px-2.5 py-1 rounded-full bg-secondary text-secondary-foreground font-medium">
          {episode.author}
        </span>
        {episode.duration_label && <span className="text-muted-foreground">· {episode.duration_label}</span>}
        <span className="ml-auto flex items-center gap-1 text-muted-foreground">
          <Headphones className="w-3 h-3" /> {episode.play_count}
        </span>
      </div>

      <Player
        src={audioSrc}
        episodeId={episode.id}
        downloadUrl={episode.download_url}
        isActive={activeId === episode.id}
        onPlay={() => setActiveId(episode.id)}
      />
    </article>
  );
};
