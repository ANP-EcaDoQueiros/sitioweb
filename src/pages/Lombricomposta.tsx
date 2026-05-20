import { useEffect, useState } from "react";
import { Leaf, Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useAdmin } from "@/contexts/AdminContext";
import { InfoBlock, ServiceShell } from "./Ecobloque";
import ImageSourceField from "@/components/ImageSourceField";
import { getErrorMessage, supabase, uploadImageIfNeeded } from "@/lib/supabase";
import { useToast } from "@/hooks/use-toast";
import { readContentCache, writeContentCache } from "@/lib/contentCache";

const fallbackContent = {
  description: "La lombricomposta convierte residuos orgÃ¡nicos en abono rico para la tierra. Es un proceso vivo que ayuda a regenerar suelos y a reducir desperdicios.",
  price: "Precio o aportaciÃ³n pendiente de confirmar.",
  image: "https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=1200&h=700&fit=crop",
};

const Lombricomposta = () => {
  const { isAdmin } = useAdmin();
  const { toast } = useToast();
  const [content, setContent] = useState(() => readContentCache("service-page:lombricomposta", {
    description: "La lombricomposta convierte residuos orgánicos en abono rico para la tierra. Es un proceso vivo que ayuda a regenerar suelos y a reducir desperdicios.",
    price: "Precio o aportación pendiente de confirmar.",
    image: "",
  }));
  const [draft, setDraft] = useState(content);

  useEffect(() => {
    const loadContent = async () => {
      if (!supabase) return;

      const { data, error } = await supabase
        .from("service_pages")
        .select("description,price,image_url")
        .eq("slug", "lombricomposta")
        .maybeSingle();

      if (!error && data) {
        const nextContent = {
          description: data.description || fallbackContent.description,
          price: data.price || fallbackContent.price,
          image: data.image_url || fallbackContent.image,
        };

        setContent(nextContent);
        writeContentCache("service-page:lombricomposta", nextContent);
      }
    };

    void loadContent();
  }, []);

  const saveContent = async () => {
    try {
      const imageUrl = await uploadImageIfNeeded(draft.image, "services/lombricomposta");
      const saved = { ...draft, image: imageUrl };

      if (supabase) {
        const { error } = await supabase.from("service_pages").upsert({
          slug: "lombricomposta",
          title: "Lombricomposta",
          description: saved.description,
          price: saved.price,
          image_url: saved.image,
          updated_at: new Date().toISOString(),
        });
        if (error) throw error;
      }

      setContent(saved);
      writeContentCache("service-page:lombricomposta", saved);
      toast({ title: "Lombricomposta actualizada", description: "El cambio quedó persistido." });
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
      title="Lombricomposta"
      eyebrow="Composta viva"
      image={content.image}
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
              <ImageSourceField id="lombricomposta-image" value={draft.image} onChange={(image) => setDraft({ ...draft, image })} />
              <div className="space-y-2">
                <Label>Precio</Label>
                <Input value={draft.price} onChange={(e) => setDraft({ ...draft, price: e.target.value })} />
              </div>
              <Button onClick={saveContent} className="w-full bg-blue-800 hover:bg-blue-900 text-white">Guardar</Button>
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
