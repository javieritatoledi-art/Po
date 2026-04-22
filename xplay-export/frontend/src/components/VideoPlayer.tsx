import { X } from "lucide-react";

interface Props {
  trailerKey?: string;
  /** Optional self-hosted video URL (e.g. /uploads/movies/xyz.mp4) */
  videoSrc?: string;
  poster?: string;
  onClose?: () => void;
}

/**
 * Reproductor:
 *  - Si hay videoSrc (servidor propio) → reproductor HTML5 nativo con controles.
 *  - Si solo hay trailerKey de YouTube → embed.
 *  - Si no hay nada → mensaje amistoso.
 */
export const VideoPlayer = ({ trailerKey, videoSrc, poster, onClose }: Props) => {
  return (
    <div className="absolute inset-0 bg-black flex items-center justify-center">
      {onClose && (
        <button
          onClick={onClose}
          aria-label="Cerrar reproductor"
          className="absolute top-3 right-3 z-20 size-9 rounded-full bg-background/80 hover:bg-background flex items-center justify-center"
        >
          <X className="size-5" />
        </button>
      )}

      {videoSrc ? (
        <video
          src={videoSrc}
          poster={poster}
          controls
          autoPlay
          className="w-full h-full object-contain bg-black"
        >
          Tu navegador no soporta el reproductor de video HTML5.
        </video>
      ) : trailerKey ? (
        <iframe
          src={`https://www.youtube.com/embed/${trailerKey}?autoplay=1&rel=0`}
          title="Trailer"
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen
          className="w-full h-full"
        />
      ) : (
        <div className="text-center text-muted-foreground p-6">
          <p>No hay vídeo disponible para esta película.</p>
        </div>
      )}
    </div>
  );
};
