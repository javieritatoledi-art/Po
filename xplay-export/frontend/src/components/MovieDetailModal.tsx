import { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { VisuallyHidden } from "@radix-ui/react-visually-hidden";
import {
  TmdbMovieDetails,
  TmdbCastMember,
  TmdbVideo,
  getMovieDetails,
  getMovieCredits,
  getMovieVideos,
  TMDB_IMG,
} from "@/lib/tmdb";
import { Loader } from "./Loader";
import { Button } from "@/components/ui/button";
import { Play, Star, X } from "lucide-react";
import { VideoPlayer } from "./VideoPlayer";

interface Props {
  movieId: number | null;
  open: boolean;
  onClose: () => void;
}

export const MovieDetailModal = ({ movieId, open, onClose }: Props) => {
  const [details, setDetails] = useState<TmdbMovieDetails | null>(null);
  const [cast, setCast] = useState<TmdbCastMember[]>([]);
  const [trailer, setTrailer] = useState<TmdbVideo | null>(null);
  const [loading, setLoading] = useState(false);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (!movieId || !open) {
      setDetails(null);
      setCast([]);
      setTrailer(null);
      setPlaying(false);
      return;
    }
    let active = true;
    setLoading(true);
    Promise.all([getMovieDetails(movieId), getMovieCredits(movieId), getMovieVideos(movieId)])
      .then(([d, c, v]) => {
        if (!active) return;
        setDetails(d);
        setCast(c.slice(0, 10));
        const t =
          v.find((x) => x.site === "YouTube" && x.type === "Trailer" && x.official) ||
          v.find((x) => x.site === "YouTube" && x.type === "Trailer") ||
          v.find((x) => x.site === "YouTube") ||
          null;
        setTrailer(t);
      })
      .catch((e) => console.error("[XPlay] detalle:", e))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [movieId, open]);

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-4xl p-0 overflow-hidden bg-card border-border max-h-[92vh] overflow-y-auto scrollbar-hide">
        <VisuallyHidden>
          <DialogTitle>{details?.title || "Detalle de película"}</DialogTitle>
          <DialogDescription>{details?.overview || "Información de la película"}</DialogDescription>
        </VisuallyHidden>
        {loading && <Loader label="Cargando película..." />}
        {!loading && details && (
          <div className="animate-fade-in">
            {/* Header */}
            <div className="relative h-64 md:h-96">
              {playing ? (
                <VideoPlayer
                  trailerKey={trailer?.key}
                  poster={TMDB_IMG(details.backdrop_path, "w1280")}
                  onClose={() => setPlaying(false)}
                />
              ) : (
                <>
                  <img
                    src={TMDB_IMG(details.backdrop_path, "w1280")}
                    alt={`Backdrop de ${details.title}`}
                    className="absolute inset-0 w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-card via-card/40 to-transparent" />
                  <button
                    onClick={onClose}
                    aria-label="Cerrar"
                    className="absolute top-3 right-3 z-10 size-9 rounded-full bg-background/80 hover:bg-background flex items-center justify-center"
                  >
                    <X className="size-5" />
                  </button>
                  <div className="absolute bottom-4 left-4 right-4 md:bottom-6 md:left-8">
                    <h2 className="text-3xl md:text-4xl font-extrabold text-shadow-hero">{details.title}</h2>
                    {details.tagline && (
                      <p className="text-sm md:text-base text-muted-foreground italic mt-1">{details.tagline}</p>
                    )}
                    <Button onClick={() => setPlaying(true)} className="mt-4 gap-2" size="lg">
                      <Play className="size-5 fill-primary-foreground" /> Reproducir
                    </Button>
                  </div>
                </>
              )}
            </div>

            {/* Body */}
            <div className="p-6 md:p-8 space-y-5">
              <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
                <span className="flex items-center gap-1 text-primary font-semibold">
                  <Star className="size-4 fill-primary" /> {details.vote_average.toFixed(1)}
                </span>
                {details.release_date && <span>{new Date(details.release_date).getFullYear()}</span>}
                {details.runtime > 0 && <span>{details.runtime} min</span>}
                <div className="flex flex-wrap gap-1">
                  {details.genres.map((g) => (
                    <span key={g.id} className="px-2 py-0.5 text-xs rounded-full border border-border">
                      {g.name}
                    </span>
                  ))}
                </div>
              </div>

              <p className="text-foreground/90 leading-relaxed">{details.overview || "Sin descripción disponible."}</p>

              {cast.length > 0 && (
                <div>
                  <h3 className="text-lg font-semibold mb-3">Reparto principal</h3>
                  <div className="flex gap-3 overflow-x-auto scrollbar-hide pb-2">
                    {cast.map((c) => (
                      <div key={c.id} className="shrink-0 w-24 text-center">
                        <div className="w-24 h-24 rounded-full overflow-hidden bg-secondary mb-2 mx-auto">
                          {c.profile_path ? (
                            <img
                              src={TMDB_IMG(c.profile_path, "w200")}
                              alt={c.name}
                              loading="lazy"
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-2xl text-muted-foreground">
                              {c.name.charAt(0)}
                            </div>
                          )}
                        </div>
                        <p className="text-xs font-medium leading-tight">{c.name}</p>
                        <p className="text-[10px] text-muted-foreground leading-tight mt-0.5">{c.character}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};
