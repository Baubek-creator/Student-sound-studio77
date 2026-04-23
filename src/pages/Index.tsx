import { Link } from "react-router-dom";
import { Navbar } from "@/components/Navbar";
import { ArrowRight, Headphones, Mic, Radio } from "lucide-react";

const Index = () => {
  return (
    <div className="min-h-screen grain">
      <Navbar />
      <main className="container py-16 md:py-24">
        {/* Hero */}
        <section className="grid md:grid-cols-12 gap-10 items-center">
          <div className="md:col-span-7">
            <span className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-muted-foreground mb-6">
              <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
              On air · Season 01
            </span>
            <h1 className="font-display text-5xl sm:text-6xl md:text-7xl font-semibold leading-[0.95] mb-6">
              Student <em className="not-italic text-primary">Podcast</em><br />
              Channel.
            </h1>
            <p className="text-lg text-muted-foreground max-w-xl mb-8">
              A homemade radio station for students, by students. Record from
              your dorm, share with the campus, and discover voices you'd
              never meet in the lecture hall.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link
                to="/upload"
                className="inline-flex items-center gap-2 bg-primary text-primary-foreground rounded-full px-6 py-3.5 font-medium shadow-sm hover:scale-[1.02] transition"
              >
                Upload Episode <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/episodes"
                className="inline-flex items-center gap-2 bg-card border border-border rounded-full px-6 py-3.5 font-medium hover:bg-secondary transition"
              >
                Browse episodes
              </Link>
            </div>
          </div>

          {/* Decorative card */}
          <div className="md:col-span-5">
            <div className="relative aspect-square max-w-md mx-auto">
              <div className="absolute inset-0 rounded-[2.5rem] bg-foreground text-background p-8 flex flex-col justify-between shadow-2xl rotate-2">
                <div className="flex items-center justify-between">
                  <Mic className="w-6 h-6" />
                  <span className="text-xs uppercase tracking-widest opacity-70">REC · 01</span>
                </div>
                <div>
                  <div className="font-display text-3xl leading-tight mb-2">
                    "Press record. Say something true."
                  </div>
                  <div className="text-xs opacity-60">— SPC manifesto</div>
                </div>
              </div>
              <div className="absolute -bottom-4 -left-4 bg-primary text-primary-foreground rounded-2xl px-4 py-3 shadow-lg -rotate-3 font-display text-sm">
                ♪ Now playing
              </div>
            </div>
          </div>
        </section>

        {/* Feature row */}
        <section className="mt-24 grid sm:grid-cols-3 gap-4">
          {[
            { icon: Mic, title: "Record anywhere", text: "Phone, laptop mic, library closet — we don't judge." },
            { icon: Radio, title: "Publish in seconds", text: "Drag, drop, describe. Your episode goes live instantly." },
            { icon: Headphones, title: "Listen on campus", text: "A growing library of student voices, free to stream." },
          ].map((f) => (
            <div key={f.title} className="bg-card border border-border rounded-2xl p-6">
              <f.icon className="w-5 h-5 text-primary mb-3" />
              <h3 className="font-display text-xl mb-1">{f.title}</h3>
              <p className="text-sm text-muted-foreground">{f.text}</p>
            </div>
          ))}
        </section>
      </main>
      <footer className="container py-10 text-center text-sm text-muted-foreground border-t border-border">
        Built by students · Student Podcast Channel © {new Date().getFullYear()}
      </footer>
    </div>
  );
};

export default Index;
