import { Loader2 } from "lucide-react";

export const Loader = ({ label }: { label?: string }) => (
  <div className="flex flex-col items-center justify-center gap-3 py-16 text-muted-foreground">
    <Loader2 className="size-10 text-primary animate-spin" />
    {label && <p className="text-sm">{label}</p>}
  </div>
);
