import { useEffect, useState } from "react";
import { TmdbMovie, TMDB_IMG } from "@/lib/tmdb";
import { Button } from "@/components/ui/button";
import { Play, Info, Star } from "lucide-react";

interface Props {
  movies: TmdbMovie[];
  onSelect: (id: number) => void;
}

export const HeroSlider = ({ movies, onSelect }: Props) => {
  const [index, setIndex] = useState(0);
  const slides = movies.slice(0, 5);

  useEffect(() => {
    if (slides.length === 0) return;
    const t = setInterval(() => setIndex((i) => (i + 1) % slides.length), 7000);
    return () => clearInterval(t);
  }, [slides.length]);

  if (slides.length === 0) return null;
  const m = slides[index];

  return (
    <section className="relative h-[60vh] min-h-[440px] md:h-[80vh] w-full overflow-hidden">
      {slides.map((s, i) => (
        <div
          key={s.id}
          className={`absolute inset-0 transition-opacity duration-1000 ${i === index ? "opacity-100" : "opacity-0"}`}
          aria-hidden={i !== index}
        >
          <img
            src={TMDB_IMG(s.backdrop_path, "original")}
            alt={`Backdrop de ${s.title}`}
            className="w-full h-full object-cover"
            loading={i === 0 ? "eager" : "lazy"}
          />
          <div className="absolute inset-0 bg-gradient-hero-side" />
          <div className="absolute inset-0 bg-gradient-hero" />
        </div>
      ))}

      <div className="relative z-10 h-full flex items-end md:items-center pb-16 md:pb-0">
        <div className="px-4 md:px-10 max-w-2xl animate-fade-in" key={m.id}>
          <h1 className="text-4xl md:text-6xl font-extrabold text-foreground text-shadow-hero leading-tight">
            {m.title}
          </h1>
          <div className="mt-3 flex items-center gap-3 text-sm text-muted-foreground">
            <span className="flex items-center gap-1 text-primary font-semibold">
              <Star className="size-4 fill-primary" /> {m.vote_average.toFixed(1)}
            </span>
            {m.release_date && <span>{new Date(m.release_date).getFullYear()}</span>}
          </div>
          <p className="mt-4 text-base md:text-lg text-foreground/90 line-clamp-3 text-shadow-hero">
            {m.overview}
          </p>
          <div className="mt-6 flex gap-3">
            <Button size="lg" onClick={() => onSelect(m.id)} className="gap-2">
              <Play className="size-5 fill-primary-foreground" /> Reproducir
            </Button>
            <Button size="lg" variant="secondary" onClick={() => onSelect(m.id)} className="gap-2">
              <Info className="size-5" /> Más info
            </Button>
          </div>
        </div>
      </div>

      {/* Dots */}
      <div className="absolute bottom-6 right-6 z-10 flex gap-2">
        {slides.map((_, i) => (
          <button
            key={i}
            onClick={() => setIndex(i)}
            aria-label={`Ir al slide ${i + 1}`}
            className={`h-1.5 rounded-full transition-all ${i === index ? "w-8 bg-primary" : "w-4 bg-muted-foreground/50"}`}
          />
        ))}
      </div>
    </section>
  );
};
