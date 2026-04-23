import { useEffect, useRef, useState } from "react";
import { Pause, Play, Download, Lock } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/lib/auth";
import { incrementPlay, resolveDownloadUrl } from "@/lib/api";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";

type Props = {
  src: string;
  episodeId: string;
  downloadUrl: string;
  isActive: boolean;
  onPlay: () => void;
};

export const Player = ({ src, episodeId, downloadUrl, isActive, onPlay }: Props) => {
  const { isLoggedIn } = useAuth();
  const navigate = useNavigate();
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [currentTime, setCurrentTime] = useState("0:00");
  const [duration, setDuration] = useState("–:––");
  const countedRef = useRef(false);

  useEffect(() => {
    if (!isActive && audioRef.current && !audioRef.current.paused) {
      audioRef.current.pause();
      setPlaying(false);
    }
  }, [isActive]);

  const fmt = (s: number) => {
    if (!isFinite(s)) return "–:––";
    return `${Math.floor(s / 60)}:${Math.floor(s % 60).toString().padStart(2, "0")}`;
  };

  const toggle = () => {
    const a = audioRef.current;
    if (!a) return;
    if (a.paused) {
      onPlay();
      a.play().catch(() => {});
      setPlaying(true);
    } else {
      a.pause();
      setPlaying(false);
    }
  };

  const seek = (e: React.MouseEvent<HTMLDivElement>) => {
    const a = audioRef.current;
    if (!a?.duration) return;
    const r = e.currentTarget.getBoundingClientRect();
    a.currentTime = ((e.clientX - r.left) / r.width) * a.duration;
  };

  const handleDownload = () => {
    if (!isLoggedIn) {
      toast.error("Please log in to download episodes");
      navigate("/login");
      return;
    }
    // Trigger download via auth link
    const a = document.createElement("a");
    a.href = resolveDownloadUrl(downloadUrl) + `?token=${JSON.parse(localStorage.getItem("spc_auth") || "{}").token}`;
    a.click();
  };

  return (
    <div className="w-full space-y-2">
      <div className="flex items-center gap-3">
        <button onClick={toggle}
          className={cn(
            "shrink-0 grid place-items-center w-11 h-11 rounded-full transition shadow-sm",
            playing ? "bg-foreground text-background" : "bg-primary text-primary-foreground hover:scale-105"
          )}
          aria-label={playing ? "Pause" : "Play"}>
          {playing ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
        </button>

        <div className="flex-1 h-2 rounded-full bg-muted overflow-hidden cursor-pointer" onClick={seek}>
          <div className="h-full bg-primary transition-all rounded-full" style={{ width: `${progress}%` }} />
        </div>

        {/* Download button */}
        <button onClick={handleDownload}
          title={isLoggedIn ? "Download episode" : "Login to download"}
          className={cn(
            "shrink-0 grid place-items-center w-8 h-8 rounded-full transition",
            isLoggedIn
              ? "bg-muted hover:bg-primary hover:text-primary-foreground"
              : "bg-muted text-muted-foreground cursor-not-allowed opacity-60"
          )}>
          {isLoggedIn ? <Download className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
        </button>
      </div>

      <div className="flex justify-between text-[10px] text-muted-foreground px-0.5 font-mono">
        <span>{currentTime}</span>
        <span>{duration}</span>
      </div>

      <audio ref={audioRef} src={src} preload="metadata"
        onLoadedMetadata={e => setDuration(fmt(e.currentTarget.duration))}
        onTimeUpdate={e => {
          const a = e.currentTarget;
          setProgress((a.currentTime / (a.duration || 1)) * 100);
          setCurrentTime(fmt(a.currentTime));
          // Count play after 10 seconds
          if (a.currentTime > 10 && !countedRef.current) {
            countedRef.current = true;
            incrementPlay(episodeId);
          }
        }}
        onEnded={() => { setPlaying(false); setProgress(0); setCurrentTime("0:00"); countedRef.current = false; }}
      />
    </div>
  );
};
