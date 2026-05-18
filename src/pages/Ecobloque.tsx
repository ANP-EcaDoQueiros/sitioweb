import { useState } from "react";
import { Pencil, Recycle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { useAdmin } from "@/contexts/AdminContext";

const Ecobloque = () => {
  const { isAdmin } = useAdmin();
  const [description, setDescription] = useState(
    "El servicio de Ecobloque recibe materiales limpios y separados para fomentar una cultura de aprovechamiento responsable. Confirma días, horarios y materiales aceptados antes de llevar tus residuos.",
  );
  const [draft, setDraft] = useState(description);

  return (
    <ServiceShell
      title="Ecobloque"
      eyebrow="Servicio ambiental"
      image="https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?w=1200&h=700&fit=crop"
      icon={<Recycle className="h-6 w-6" />}
      adminAction={isAdmin && (
        <Dialog>
          <DialogTrigger asChild>
            <Button variant="outline" className="gap-2" onClick={() => setDraft(description)}>
              <Pencil className="h-4 w-4" /> Editar descripción
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>Editar Ecobloque</DialogTitle></DialogHeader>
            <Textarea value={draft} onChange={(e) => setDraft(e.target.value)} rows={7} />
            <Button onClick={() => setDescription(draft)} className="bg-[#2d6a4f] hover:bg-[#24583f]">Guardar</Button>
          </DialogContent>
        </Dialog>
      )}
    >
      <p>{description}</p>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <InfoBlock title="Días y horarios" body="Pendiente de confirmar por administración." />
        <InfoBlock title="Materiales aceptados" body="Pendiente de confirmar. Se recomienda traer materiales limpios, secos y separados." />
      </div>
    </ServiceShell>
  );
};

export default Ecobloque;

export const ServiceShell = ({ title, eyebrow, image, icon, adminAction, children }) => (
  <main className="min-h-screen bg-[#f0f7f2]">
    <section className="container mx-auto px-4 py-12 max-w-5xl">
      <div className="grid grid-cols-1 lg:grid-cols-[1.1fr_0.9fr] gap-8 items-center">
        <div>
          <p className="mb-3 inline-flex items-center gap-2 rounded-full bg-[#2d6a4f]/10 px-3 py-1 text-sm font-semibold text-[#2d6a4f]">
            {icon}
            {eyebrow}
          </p>
          <h1 className="text-4xl md:text-5xl font-bold text-[#1b4332]">{title}</h1>
          <div className="mt-6 space-y-5 text-lg leading-relaxed text-[#415047]">{children}</div>
          <div className="mt-8">{adminAction}</div>
        </div>
        <img src={image} alt={title} className="h-[420px] w-full rounded-lg object-cover shadow-md" />
      </div>
    </section>
  </main>
);

export const InfoBlock = ({ title, body }) => (
  <div className="rounded-lg border border-[#d4e8d9] bg-white p-5">
    <h2 className="mb-2 text-lg font-semibold text-[#1b4332]">{title}</h2>
    <p className="text-base text-[#5a5a4f]">{body}</p>
  </div>
);
