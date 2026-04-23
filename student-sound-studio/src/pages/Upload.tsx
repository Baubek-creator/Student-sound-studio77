import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Navbar } from "@/components/Navbar";
import { UploadForm } from "@/components/UploadForm";
import { useAuth } from "@/lib/auth";
import { toast } from "sonner";

const Upload = () => {
  const { isAdmin } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isAdmin) {
      toast.error("Admin access required");
      navigate("/");
    }
  }, [isAdmin]);

  if (!isAdmin) return null;

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="container py-12 md:py-20 max-w-2xl">
        <span className="text-xs uppercase tracking-[0.2em] text-muted-foreground">New episode</span>
        <h1 className="font-display text-4xl md:text-5xl font-semibold mt-2 mb-3">Share your voice.</h1>
        <p className="text-muted-foreground mb-10">Upload a new podcast episode. Only admins can publish.</p>
        <UploadForm />
      </main>
    </div>
  );
};

export default Upload;
