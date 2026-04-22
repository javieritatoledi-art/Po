import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { useProfiles } from "@/context/ProfileContext";
import { Button } from "@/components/ui/button";
import { LogOut, Server, UserCircle2 } from "lucide-react";
import { useEffect, useState } from "react";
import { ServerConfigDialog } from "./ServerConfigDialog";
import { getServerUrl } from "@/lib/xplayServer";

export const Navbar = () => {
  const { user, logout } = useAuth();
  const { activeProfile, selectProfile } = useProfiles();
  const navigate = useNavigate();
  const [scrolled, setScrolled] = useState(false);
  const [serverOpen, setServerOpen] = useState(false);
  const [hasServer, setHasServer] = useState(!!getServerUrl());

  useEffect(() => {
    const sync = () => setHasServer(!!getServerUrl());
    window.addEventListener("xplay:server-changed", sync);
    return () => window.removeEventListener("xplay:server-changed", sync);
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleLogout = async () => {
    await logout();
    navigate("/auth");
  };

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${
        scrolled ? "bg-background/90 backdrop-blur-md border-b border-border" : "bg-gradient-to-b from-background/90 to-transparent"
      }`}
    >
      <nav className="flex items-center justify-between px-4 md:px-10 h-16">
        <Link to="/" className="flex items-center gap-1 group">
          <span className="text-2xl md:text-3xl font-extrabold tracking-tight text-primary group-hover:text-primary-glow transition-colors">
            X
          </span>
          <span className="text-2xl md:text-3xl font-extrabold tracking-tight text-foreground">Play</span>
        </Link>

        <div className="flex items-center gap-2 md:gap-3">
          {user ? (
            <>
              {activeProfile && (
                <button
                  onClick={() => {
                    selectProfile(null);
                    navigate("/profiles");
                  }}
                  className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-md hover:bg-secondary transition-colors"
                  aria-label="Cambiar perfil"
                >
                  <span className="text-xl" aria-hidden>{activeProfile.avatar}</span>
                  <span className="text-sm font-medium">{activeProfile.name}</span>
                </button>
              )}
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setServerOpen(true)}
                className="gap-1.5 relative"
                aria-label="Configurar servidor XPlay"
                title="Servidor XPlay"
              >
                <Server className="size-4" />
                {hasServer && (
                  <span className="absolute top-1 right-1 size-1.5 rounded-full bg-primary" aria-hidden />
                )}
              </Button>
              <Button variant="ghost" size="sm" onClick={handleLogout} className="gap-1.5">
                <LogOut className="size-4" />
                <span className="hidden sm:inline">Cerrar sesión</span>
              </Button>
            </>
          ) : (
            <>
              <Button variant="ghost" size="sm" onClick={() => navigate("/auth?mode=login")}>
                <UserCircle2 className="size-4 mr-1" />
                Iniciar sesión
              </Button>
              <Button variant="default" size="sm" onClick={() => navigate("/auth?mode=register")}>
                Registrarse
              </Button>
            </>
          )}
        </div>
      </nav>
      <ServerConfigDialog open={serverOpen} onOpenChange={setServerOpen} />
    </header>
  );
};
