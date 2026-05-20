import { useEffect, useState } from "react";
import { Pencil, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { useAdmin } from "@/contexts/AdminContext";
import { InfoBlock, ServiceShell } from "./Ecobloque";
import ImageSourceField from "@/components/ImageSourceField";
import { getErrorMessage, supabase, uploadImageIfNeeded } from "@/lib/supabase";
import { readContentCache, writeContentCache } from "@/lib/contentCache";

const fallbackContent = {
  description: "El salÃ³n de usos mÃºltiples es un espacio comunitario para reuniones, talleres y encuentros. Incluye baÃ±os y puede utilizarse con una donaciÃ³n voluntaria que apoya directamente el mantenimiento del parque.",
  measures: "Pendiente de confirmar por administraciÃ³n.",
  hours: "Pendiente de confirmar por administraciÃ³n.",
  image: "https://images.unsplash.com/photo-1517048676732-d65bc937f952?w=1200&h=700&fit=crop",
};

const SalonUsosMultiples = () => {
  const { isAdmin } = useAdmin();
  const { toast } = useToast();
  const [content, setContent] = useState(() => readContentCache("service-page:salon", {
    description: "El salón de usos múltiples es un espacio comunitario para reuniones, talleres y encuentros. Incluye baños y puede utilizarse con una donación voluntaria que apoya directamente el mantenimiento del parque.",
    measures: "Pendiente de confirmar por administración.",
    hours: "Pendiente de confirmar por administración.",
    image: "",
  }));
  const [draft, setDraft] = useState(content);

  useEffect(() => {
    const loadContent = async () => {
      if (!supabase) return;

      const { data, error } = await supabase
        .from("service_pages")
        .select("description,measures,hours,image_url")
        .eq("slug", "salon")
        .maybeSingle();

      if (!error && data) {
        const nextContent = {
          description: data.description || fallbackContent.description,
          measures: data.measures || fallbackContent.measures,
          hours: data.hours || fallbackContent.hours,
          image: data.image_url || fallbackContent.image,
        };

        setContent(nextContent);
        writeContentCache("service-page:salon", nextContent);
      }
    };

    void loadContent();
  }, []);

  const saveContent = async () => {
    try {
      const imageUrl = await uploadImageIfNeeded(draft.image, "services/salon");
      const saved = { ...draft, image: imageUrl };

      if (supabase) {
        const { error } = await supabase.from("service_pages").upsert({
          slug: "salon",
          title: "Salón de usos múltiples",
          description: saved.description,
          measures: saved.measures,
          hours: saved.hours,
          image_url: saved.image,
          updated_at: new Date().toISOString(),
        });
        if (error) throw error;
      }

      setContent(saved);
      writeContentCache("service-page:salon", saved);
      toast({ title: "Salón actualizado", description: "El cambio quedó persistido." });
    } catch (error) {
      toast({
        title: "No se pudo guardar",
        description: getErrorMessage(error),
        variant: "destructive",
      });
    }
  };

  return (
    <ServiceShell
      title="Salón de usos múltiples"
      eyebrow="Espacio comunitario"
      image={content.image}
      icon={<Users className="h-6 w-6" />}
      adminAction={isAdmin && (
        <Dialog>
          <DialogTrigger asChild>
            <Button variant="outline" className="gap-2" onClick={() => setDraft(content)}>
              <Pencil className="h-4 w-4" /> Editar servicio
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>Editar Salón</DialogTitle></DialogHeader>
            <div className="space-y-4">
              <ImageSourceField id="salon-image" value={draft.image} onChange={(image) => setDraft({ ...draft, image })} />
              <div className="space-y-2">
                <Label>Descripción</Label>
                <Textarea value={draft.description} onChange={(e) => setDraft({ ...draft, description: e.target.value })} rows={7} placeholder="Descripción" />
              </div>
              <div className="space-y-2">
                <Label>Medidas</Label>
                <Textarea value={draft.measures} onChange={(e) => setDraft({ ...draft, measures: e.target.value })} rows={3} placeholder="Medidas" />
              </div>
              <div className="space-y-2">
                <Label>Horarios</Label>
                <Textarea value={draft.hours} onChange={(e) => setDraft({ ...draft, hours: e.target.value })} rows={3} placeholder="Horarios" />
              </div>
              <Button onClick={saveContent} className="w-full bg-blue-800 hover:bg-blue-900 text-white">Guardar</Button>
            </div>
          </DialogContent>
        </Dialog>
      )}
    >
      <p>{content.description}</p>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <InfoBlock title="Medidas" body={content.measures} />
        <InfoBlock title="Horarios" body={content.hours} />
        <InfoBlock title="Informes" body="Solicita detalles a través de los medios de contacto del pie de página." />
      </div>
    </ServiceShell>
  );
};

export default SalonUsosMultiples;
