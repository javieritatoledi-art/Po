import { FormEvent, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { useProfiles } from "@/context/ProfileContext";
import { Loader } from "@/components/Loader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";

const AVATARS = ["🦊", "🐼", "🦁", "🐱", "🐯", "🐸", "🐵", "🦄", "🐙", "🐶"];

const Profiles = () => {
  const { user, loading: authLoading } = useAuth();
  const { profiles, loading, createProfile, deleteProfile, selectProfile, maxProfiles } = useProfiles();
  const navigate = useNavigate();

  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [avatar, setAvatar] = useState(AVATARS[0]);
  const [creating, setCreating] = useState(false);

  if (authLoading) return <Loader />;
  if (!user) {
    navigate("/auth");
    return null;
  }

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error("Ingresa un nombre");
      return;
    }
    setCreating(true);
    try {
      await createProfile(name, avatar);
      toast.success("Perfil creado");
      setOpen(false);
      setName("");
      setAvatar(AVATARS[0]);
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setCreating(false);
    }
  };

  const handleSelect = (id: string) => {
    selectProfile(id);
    navigate("/");
  };

  const handleDelete = async (id: string, profileName: string) => {
    if (!confirm(`¿Eliminar el perfil "${profileName}"?`)) return;
    await deleteProfile(id);
    toast.success("Perfil eliminado");
  };

  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-4">
      <h1 className="text-3xl md:text-5xl font-bold mb-2">¿Quién está viendo?</h1>
      <p className="text-muted-foreground mb-10">Selecciona un perfil para continuar</p>

      {loading ? (
        <Loader />
      ) : (
        <div className="flex flex-wrap justify-center gap-6 max-w-4xl">
          {profiles.map((p) => (
            <div key={p.id} className="group relative animate-fade-in">
              <button
                onClick={() => handleSelect(p.id)}
                className="size-28 md:size-36 rounded-lg bg-secondary text-5xl md:text-6xl flex items-center justify-center transition-all duration-300 group-hover:ring-4 group-hover:ring-primary group-hover:scale-105"
                aria-label={`Seleccionar perfil ${p.name}`}
              >
                <span aria-hidden>{p.avatar}</span>
              </button>
              <p className="mt-2 text-center text-sm md:text-base text-muted-foreground group-hover:text-foreground transition-colors">
                {p.name}
              </p>
              <button
                onClick={() => handleDelete(p.id, p.name)}
                aria-label={`Eliminar perfil ${p.name}`}
                className="absolute -top-2 -right-2 size-7 rounded-full bg-destructive text-destructive-foreground opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center"
              >
                <Trash2 className="size-3.5" />
              </button>
            </div>
          ))}

          {profiles.length < maxProfiles && (
            <Dialog open={open} onOpenChange={setOpen}>
              <DialogTrigger asChild>
                <button
                  className="size-28 md:size-36 rounded-lg border-2 border-dashed border-border text-muted-foreground flex flex-col items-center justify-center gap-2 hover:border-primary hover:text-primary transition-colors"
                  aria-label="Crear nuevo perfil"
                >
                  <Plus className="size-8" />
                  <span className="text-xs">Añadir</span>
                </button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Nuevo perfil</DialogTitle>
                  <DialogDescription>
                    Elige un avatar y un nombre para identificar este perfil.
                  </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleCreate} className="space-y-4">
                  <div>
                    <label className="text-sm font-medium block mb-2">Avatar</label>
                    <div className="flex flex-wrap gap-2">
                      {AVATARS.map((a) => (
                        <button
                          key={a}
                          type="button"
                          onClick={() => setAvatar(a)}
                          className={`size-12 rounded-md text-2xl flex items-center justify-center transition-all ${
                            avatar === a ? "bg-primary ring-2 ring-primary-glow" : "bg-secondary hover:bg-muted"
                          }`}
                          aria-label={`Avatar ${a}`}
                        >
                          {a}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className="text-sm font-medium block mb-2" htmlFor="profile-name">
                      Nombre
                    </label>
                    <Input
                      id="profile-name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      maxLength={30}
                      placeholder="Ej. Carlos"
                      required
                    />
                  </div>
                  <Button type="submit" className="w-full" disabled={creating}>
                    {creating ? "Creando..." : "Crear perfil"}
                  </Button>
                </form>
              </DialogContent>
            </Dialog>
          )}
        </div>
      )}

      <p className="text-xs text-muted-foreground mt-10">
        {profiles.length}/{maxProfiles} perfiles
      </p>
    </main>
  );
};

export default Profiles;
