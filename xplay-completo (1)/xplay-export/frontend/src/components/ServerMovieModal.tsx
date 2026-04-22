import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { VisuallyHidden } from "@radix-ui/react-visually-hidden";
import { ServerMovie } from "@/lib/xplayServer";
import { VideoPlayer } from "./VideoPlayer";
import { Button } from "@/components/ui/button";
import { Play, X } from "lucide-react";
import { useEffect, useState } from "react";

interface Props {
  movie: ServerMovie | null;
  open: boolean;
  onClose: () => void;
}

export const ServerMovieModal = ({ movie, open, onClose }: Props) => {
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (!open) setPlaying(false);
  }, [open]);

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-4xl p-0 overflow-hidden bg-card border-border max-h-[92vh] overflow-y-auto scrollbar-hide">
        <VisuallyHidden>
          <DialogTitle>{movie?.title || "Película"}</DialogTitle>
          <DialogDescription>{movie?.description || "Película del servidor XPlay"}</DialogDescription>
        </VisuallyHidden>

        {movie && (
          <div className="animate-fade-in">
            <div className="relative aspect-video bg-black">
              {playing ? (
                <VideoPlayer
                  videoSrc={movie.videoUrl}
                  poster={movie.posterUrl}
                  onClose={() => setPlaying(false)}
                />
              ) : (
                <>
                  {movie.posterUrl ? (
                    <img
                      src={movie.posterUrl}
                      alt={`Póster de ${movie.title}`}
                      className="absolute inset-0 w-full h-full object-cover"
                    />
                  ) : (
                    <div className="absolute inset-0 bg-gradient-to-br from-secondary to-card" />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-card via-card/40 to-transparent" />
                  <button
                    onClick={onClose}
                    aria-label="Cerrar"
                    className="absolute top-3 right-3 z-10 size-9 rounded-full bg-background/80 hover:bg-background flex items-center justify-center"
                  >
                    <X className="size-5" />
                  </button>
                  <div className="absolute bottom-4 left-4 right-4 md:bottom-6 md:left-8">
                    <span className="inline-block px-2 py-0.5 text-[10px] font-semibold rounded-full bg-gradient-red text-primary-foreground mb-2">
                      EN XPLAY
                    </span>
                    <h2 className="text-3xl md:text-4xl font-extrabold text-shadow-hero">
                      {movie.title}
                    </h2>
                    <Button onClick={() => setPlaying(true)} className="mt-4 gap-2" size="lg">
                      <Play className="size-5 fill-primary-foreground" /> Reproducir
                    </Button>
                  </div>
                </>
              )}
            </div>

            <div className="p-6 md:p-8 space-y-3">
              {movie.category && (
                <span className="px-2 py-0.5 text-xs rounded-full border border-border inline-block">
                  {movie.category}
                </span>
              )}
              <p className="text-foreground/90 leading-relaxed">
                {movie.description || "Sin descripción."}
              </p>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};
