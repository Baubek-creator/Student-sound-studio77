import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { uploadEpisode } from "@/lib/api";
import { toast } from "sonner";
import { Loader2, Upload } from "lucide-react";

export const UploadForm = () => {
  const navigate = useNavigate();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [author, setAuthor] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !description || !author || !file) {
      toast.error("Please fill in every field and pick an audio file.");
      return;
    }
    if (!file.type.startsWith("audio")) {
      toast.error("Please upload an audio file (MP3, WAV...).");
      return;
    }

    try {
      setLoading(true);
      await uploadEpisode({ title, description, author, file });
      toast.success("Episode published 🎙️");
      navigate("/episodes");
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Something went wrong.";
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  const field =
    "w-full bg-card border border-border rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary transition";

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      <div>
        <label className="text-sm font-medium mb-1.5 block">Episode title</label>
        <input
          className={field}
          placeholder="e.g. Late-night thoughts on midterms"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
      </div>
      <div>
        <label className="text-sm font-medium mb-1.5 block">Author</label>
        <input
          className={field}
          placeholder="Your name or crew"
          value={author}
          onChange={(e) => setAuthor(e.target.value)}
        />
      </div>
      <div>
        <label className="text-sm font-medium mb-1.5 block">Description</label>
        <textarea
          className={`${field} min-h-32 resize-y`}
          placeholder="What is this episode about?"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
      </div>
      <div>
        <label className="text-sm font-medium mb-1.5 block">Audio file (MP3 / WAV)</label>
        <label className="flex items-center gap-3 cursor-pointer bg-card border border-dashed border-border rounded-xl px-4 py-6 hover:border-primary/60 transition">
          <Upload className="w-5 h-5 text-primary" />
          <span className="text-sm text-muted-foreground truncate">
            {file ? file.name : "Click to choose an MP3 / WAV file"}
          </span>
          <input
            type="file"
            accept="audio/*"
            className="hidden"
            onChange={(e) => setFile(e.target.files?.[0] ?? null)}
          />
        </label>
      </div>
      <button
        type="submit"
        disabled={loading}
        className="w-full inline-flex items-center justify-center gap-2 bg-primary text-primary-foreground font-medium rounded-xl px-6 py-3.5 hover:opacity-95 disabled:opacity-60 transition shadow-sm"
      >
        {loading ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" /> Publishing…
          </>
        ) : (
          "Publish Episode"
        )}
      </button>
    </form>
  );
};
