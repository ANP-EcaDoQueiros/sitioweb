import { useState } from "react";
import { Pencil, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { useAdmin } from "@/contexts/AdminContext";
import { InfoBlock, ServiceShell } from "./Ecobloque";

const SalonUsosMultiples = () => {
  const { isAdmin } = useAdmin();
  const [description, setDescription] = useState(
    "El salón de usos múltiples es un espacio comunitario para reuniones, talleres y encuentros. Incluye baños y puede utilizarse con una donación voluntaria que apoya directamente el mantenimiento del parque.",
  );
  const [draft, setDraft] = useState(description);

  return (
    <ServiceShell
      title="Salón de usos múltiples"
      eyebrow="Espacio comunitario"
      image="https://images.unsplash.com/photo-1517048676732-d65bc937f952?w=1200&h=700&fit=crop"
      icon={<Users className="h-6 w-6" />}
      adminAction={isAdmin && (
        <Dialog>
          <DialogTrigger asChild>
            <Button variant="outline" className="gap-2" onClick={() => setDraft(description)}>
              <Pencil className="h-4 w-4" /> Editar descripción
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>Editar Salón</DialogTitle></DialogHeader>
            <Textarea value={draft} onChange={(e) => setDraft(e.target.value)} rows={7} />
            <Button onClick={() => setDescription(draft)} className="bg-[#2d6a4f] hover:bg-[#24583f]">Guardar</Button>
          </DialogContent>
        </Dialog>
      )}
    >
      <p>{description}</p>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <InfoBlock title="Medidas y horarios" body="Pendiente de confirmar por administración." />
        <InfoBlock title="Informes" body="Solicita detalles a través de los medios de contacto del pie de página." />
      </div>
    </ServiceShell>
  );
};

export default SalonUsosMultiples;
