import { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { useProfiles } from "@/context/ProfileContext";
import { Navbar } from "@/components/Navbar";
import { HeroSlider } from "@/components/HeroSlider";
import { MovieRow } from "@/components/MovieRow";
import { ServerMovieRow } from "@/components/ServerMovieRow";
import { MovieDetailModal } from "@/components/MovieDetailModal";
import { ServerMovieModal } from "@/components/ServerMovieModal";
import { Loader } from "@/components/Loader";
import { TmdbMovie, getTrending, getPopular, getTopRated, getNowPlaying } from "@/lib/tmdb";
import { ServerMovie, fetchServerMovies, getServerUrl } from "@/lib/xplayServer";
import { toast } from "sonner";

const Index = () => {
  const { user, loading: authLoading } = useAuth();
  const { activeProfile, profiles, loading: profilesLoading } = useProfiles();
  const navigate = useNavigate();

  const [trending, setTrending] = useState<TmdbMovie[]>([]);
  const [popular, setPopular] = useState<TmdbMovie[]>([]);
  const [topRated, setTopRated] = useState<TmdbMovie[]>([]);
  const [nowPlaying, setNowPlaying] = useState<TmdbMovie[]>([]);
  const [serverMovies, setServerMovies] = useState<ServerMovie[]>([]);
  const [loading, setLoading] = useState(true);

  const [selectedTmdbId, setSelectedTmdbId] = useState<number | null>(null);
  const [tmdbModalOpen, setTmdbModalOpen] = useState(false);

  const [selectedServerMovie, setSelectedServerMovie] = useState<ServerMovie | null>(null);
  const [serverModalOpen, setServerModalOpen] = useState(false);

  // Auth + profile gating
  useEffect(() => {
    if (authLoading || profilesLoading) return;
    if (!user) navigate("/auth");
    else if (profiles.length === 0 || !activeProfile) navigate("/profiles");
  }, [authLoading, profilesLoading, user, profiles.length, activeProfile, navigate]);

  // Carga catálogo TMDB
  useEffect(() => {
    if (!user || !activeProfile) return;
    let active = true;
    setLoading(true);
    Promise.all([getTrending(), getPopular(), getTopRated(), getNowPlaying()])
      .then(([t, p, tr, np]) => {
        if (!active) return;
        setTrending(t);
        setPopular(p);
        setTopRated(tr);
        setNowPlaying(np);
      })
      .catch((e) => {
        console.error("[XPlay] TMDB error:", e);
        toast.error("No se pudieron cargar las películas de TMDB");
      })
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [user, activeProfile]);

  // Carga películas del servidor propio (si está configurado) + recarga al cambiar URL
  const loadServerMovies = useCallback(async () => {
    if (!getServerUrl()) {
      setServerMovies([]);
      return;
    }
    try {
      const list = await fetchServerMovies();
      setServerMovies(list);
    } catch (e) {
      console.error("[XPlay] Servidor:", e);
      setServerMovies([]);
    }
  }, []);

  useEffect(() => {
    if (!user || !activeProfile) return;
    loadServerMovies();
    const onChange = () => loadServerMovies();
    window.addEventListener("xplay:server-changed", onChange);
    // refrescar al volver al tab
    const onFocus = () => loadServerMovies();
    window.addEventListener("focus", onFocus);
    return () => {
      window.removeEventListener("xplay:server-changed", onChange);
      window.removeEventListener("focus", onFocus);
    };
  }, [user, activeProfile, loadServerMovies]);

  const openTmdbMovie = (id: number) => {
    setSelectedTmdbId(id);
    setTmdbModalOpen(true);
  };

  const openServerMovie = (m: ServerMovie) => {
    setSelectedServerMovie(m);
    setServerModalOpen(true);
  };

  if (authLoading || profilesLoading || !user || !activeProfile) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader />
      </div>
    );
  }

  return (
    <>
      <Navbar />
      <main className="min-h-screen pb-20">
        {loading ? (
          <div className="pt-24">
            <Loader label="Cargando catálogo..." />
          </div>
        ) : (
          <>
            <HeroSlider movies={trending} onSelect={openTmdbMovie} />
            <div className="-mt-16 md:-mt-24 relative z-10 space-y-2">
              {/* Películas subidas a tu servidor: van primero, son las tuyas */}
              <ServerMovieRow movies={serverMovies} onSelect={openServerMovie} />
              <MovieRow title="Tendencias esta semana" movies={trending} onSelect={openTmdbMovie} />
              <MovieRow title="Populares" movies={popular} onSelect={openTmdbMovie} />
              <MovieRow title="Mejor valoradas" movies={topRated} onSelect={openTmdbMovie} />
              <MovieRow title="En cartelera" movies={nowPlaying} onSelect={openTmdbMovie} />
            </div>
          </>
        )}
      </main>

      <MovieDetailModal
        movieId={selectedTmdbId}
        open={tmdbModalOpen}
        onClose={() => setTmdbModalOpen(false)}
      />
      <ServerMovieModal
        movie={selectedServerMovie}
        open={serverModalOpen}
        onClose={() => setServerModalOpen(false)}
      />

      <footer className="border-t border-border py-8 text-center text-xs text-muted-foreground">
        <p>
          XPlay · Datos de películas cortesía de{" "}
          <a
            href="https://www.themoviedb.org/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary hover:underline"
          >
            TMDB
          </a>
          {getServerUrl() && <> · Servidor propio conectado</>}
        </p>
      </footer>
    </>
  );
};

export default Index;
