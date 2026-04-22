import { TmdbMovie, TMDB_IMG } from "@/lib/tmdb";
import { useRef } from "react";
import { ChevronLeft, ChevronRight, Star } from "lucide-react";

interface Props {
  title: string;
  movies: TmdbMovie[];
  onSelect: (id: number) => void;
}

export const MovieRow = ({ title, movies, onSelect }: Props) => {
  const scrollerRef = useRef<HTMLDivElement>(null);

  const scroll = (dir: 1 | -1) => {
    const el = scrollerRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * el.clientWidth * 0.85, behavior: "smooth" });
  };

  if (movies.length === 0) return null;

  return (
    <section className="relative group/row py-4">
      <h2 className="px-4 md:px-10 text-xl md:text-2xl font-bold mb-3 text-foreground">{title}</h2>

      <div className="relative">
        <button
          onClick={() => scroll(-1)}
          aria-label="Desplazar a la izquierda"
          className="hidden md:flex absolute left-0 top-0 bottom-0 z-20 w-12 items-center justify-center bg-background/60 opacity-0 group-hover/row:opacity-100 transition-opacity hover:bg-background/80"
        >
          <ChevronLeft className="size-8" />
        </button>

        <div
          ref={scrollerRef}
          className="flex gap-3 overflow-x-auto scrollbar-hide scroll-smooth px-4 md:px-10 pb-2"
        >
          {movies.map((m) => (
            <button
              key={m.id}
              onClick={() => onSelect(m.id)}
              className="relative shrink-0 w-[150px] md:w-[200px] aspect-[2/3] rounded-md overflow-hidden bg-card transition-all duration-300 hover:scale-105 hover:shadow-glow hover:z-10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              aria-label={`Ver ${m.title}`}
            >
              {m.poster_path ? (
                <img
                  src={TMDB_IMG(m.poster_path, "w500")}
                  alt={`Póster de ${m.title}`}
                  loading="lazy"
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-muted-foreground text-xs p-2 text-center">
                  {m.title}
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-background/95 via-background/30 to-transparent opacity-0 hover:opacity-100 transition-opacity flex flex-col justify-end p-3">
                <p className="text-sm font-semibold text-foreground line-clamp-2">{m.title}</p>
                <span className="mt-1 flex items-center gap-1 text-xs text-primary">
                  <Star className="size-3 fill-primary" /> {m.vote_average.toFixed(1)}
                </span>
              </div>
            </button>
          ))}
        </div>

        <button
          onClick={() => scroll(1)}
          aria-label="Desplazar a la derecha"
          className="hidden md:flex absolute right-0 top-0 bottom-0 z-20 w-12 items-center justify-center bg-background/60 opacity-0 group-hover/row:opacity-100 transition-opacity hover:bg-background/80"
        >
          <ChevronRight className="size-8" />
        </button>
      </div>
    </section>
  );
};
