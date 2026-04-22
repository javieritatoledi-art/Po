import { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { getServerUrl, setServerUrl } from "@/lib/xplayServer";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

interface Props {
  open: boolean;
  onOpenChange: (v: boolean) => void;
}

export const ServerConfigDialog = ({ open, onOpenChange }: Props) => {
  const [url, setUrl] = useState("");
  const [testing, setTesting] = useState(false);

  useEffect(() => {
    if (open) setUrl(getServerUrl());
  }, [open]);

  const handleTest = async () => {
    if (!url.trim()) {
      toast.error("Ingresa una URL");
      return;
    }
    setTesting(true);
    try {
      const res = await fetch(`${url.trim().replace(/\/+$/, "")}/api/movies`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      toast.success(`✓ Conectado · ${data.length} película(s) en el servidor`);
    } catch (e) {
      toast.error(`No se pudo conectar: ${(e as Error).message}`);
    } finally {
      setTesting(false);
    }
  };

  const handleSave = () => {
    setServerUrl(url);
    toast.success(url ? "Servidor guardado" : "Servidor desconectado");
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Servidor XPlay</DialogTitle>
          <DialogDescription>
            Conecta tu backend para mostrar películas subidas desde el panel Admin.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div>
            <Label htmlFor="serverUrl">URL del servidor</Label>
            <Input
              id="serverUrl"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="http://localhost:3000"
              className="mt-1"
            />
            <p className="mt-1 text-xs text-muted-foreground">
              Sin barra final. Ej: <code>http://192.168.1.50:3000</code> o{" "}
              <code>https://api.tudominio.com</code>
            </p>
          </div>
          <div className="flex gap-2">
            <Button variant="secondary" onClick={handleTest} disabled={testing} className="flex-1">
              {testing && <Loader2 className="size-4 mr-2 animate-spin" />}
              Probar conexión
            </Button>
            <Button onClick={handleSave} className="flex-1">
              Guardar
            </Button>
          </div>
          {url && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setUrl("");
                setServerUrl("");
                toast.success("Servidor desconectado");
                onOpenChange(false);
              }}
              className="w-full text-muted-foreground"
            >
              Desconectar servidor
            </Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};
