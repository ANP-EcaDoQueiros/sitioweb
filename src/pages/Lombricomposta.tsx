import { useState } from "react";
import { Leaf, Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useAdmin } from "@/contexts/AdminContext";
import { InfoBlock, ServiceShell } from "./Ecobloque";

const Lombricomposta = () => {
  const { isAdmin } = useAdmin();
  const [content, setContent] = useState({
    description: "La lombricomposta convierte residuos orgánicos en abono rico para la tierra. Es un proceso vivo que ayuda a regenerar suelos y a reducir desperdicios.",
    price: "Precio o aportación pendiente de confirmar.",
  });
  const [draft, setDraft] = useState(content);

  return (
    <ServiceShell
      title="Lombricomposta"
      eyebrow="Composta viva"
      image="https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=1200&h=700&fit=crop"
      icon={<Leaf className="h-6 w-6" />}
      adminAction={isAdmin && (
        <Dialog>
          <DialogTrigger asChild>
            <Button variant="outline" className="gap-2" onClick={() => setDraft(content)}>
              <Pencil className="h-4 w-4" /> Editar servicio
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>Editar Lombricomposta</DialogTitle></DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Descripción</Label>
                <Textarea value={draft.description} onChange={(e) => setDraft({ ...draft, description: e.target.value })} rows={6} />
              </div>
              <div className="space-y-2">
                <Label>Precio</Label>
                <Input value={draft.price} onChange={(e) => setDraft({ ...draft, price: e.target.value })} />
              </div>
              <Button onClick={() => setContent(draft)} className="w-full bg-[#2d6a4f] hover:bg-[#24583f]">Guardar</Button>
            </div>
          </DialogContent>
        </Dialog>
      )}
    >
      <p>{content.description}</p>
      <InfoBlock title="Precio" body={content.price} />
      <p>Pide informes usando cualquiera de los medios de contacto del pie de página.</p>
    </ServiceShell>
  );
};

export default Lombricomposta;
