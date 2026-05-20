import { useEffect, useState } from "react";
import { Pencil, Recycle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { useAdmin } from "@/contexts/AdminContext";
import ImageSourceField from "@/components/ImageSourceField";
import { getErrorMessage, supabase, uploadImageIfNeeded } from "@/lib/supabase";
import { readContentCache, writeContentCache } from "@/lib/contentCache";

const fallbackContent = {
  description: "El servicio de Ecobloque recibe materiales limpios y separados para fomentar una cultura de aprovechamiento responsable.",
  schedule: "Pendiente de confirmar por administración.",
  materials: "Pendiente de confirmar. Se recomienda traer materiales limpios, secos y separados.",
  image: "https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?w=1200&h=700&fit=crop",
};

const Ecobloque = () => {
  const { isAdmin } = useAdmin();
  const { toast } = useToast();
  const [content, setContent] = useState(() => readContentCache("service-page:ecobloque", { ...fallbackContent, image: "" }));
  const [draft, setDraft] = useState(content);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const loadContent = async () => {
      if (!supabase) return;

      const { data, error } = await supabase
        .from("service_pages")
        .select("description,schedule,materials,image_url")
        .eq("slug", "ecobloque")
        .maybeSingle();

      if (error || !data) {
        setContent(fallbackContent);
        return;
      }

      const nextContent = {
        description: data.description || fallbackContent.description,
        schedule: data.schedule || fallbackContent.schedule,
        materials: data.materials || fallbackContent.materials,
        image: data.image_url || fallbackContent.image,
      };

      setContent(nextContent);
      writeContentCache("service-page:ecobloque", nextContent);
    };

    void loadContent();
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      const imageUrl = await uploadImageIfNeeded(draft.image, "services/ecobloque");
      const nextContent = { ...draft, image: imageUrl };

      if (supabase) {
        const { error } = await supabase.from("service_pages").upsert({
          slug: "ecobloque",
          title: "Ecobloque",
          description: nextContent.description,
          schedule: nextContent.schedule,
          materials: nextContent.materials,
          image_url: nextContent.image,
          updated_at: new Date().toISOString(),
        });

        if (error) throw error;
      }

      setContent(nextContent);
      writeContentCache("service-page:ecobloque", nextContent);
      toast({ title: "Ecobloque actualizado", description: "Los cambios quedaron guardados." });
    } catch (error) {
      toast({
        title: "No se pudo guardar",
        description: getErrorMessage(error),
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <ServiceShell
      title="Ecobloque"
      eyebrow="Servicio ambiental"
      image={content.image}
        icon={<Recycle className="h-6 w-6" />}
      adminAction={isAdmin && (
        <Dialog>
          <DialogTrigger asChild>
            <Button variant="outline" className="gap-2" onClick={() => setDraft(content)}>
              <Pencil className="h-4 w-4" /> Editar Ecobloque
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-2xl">
            <DialogHeader><DialogTitle>Editar Ecobloque</DialogTitle></DialogHeader>
            <div className="space-y-4">
              <ImageSourceField id="ecobloque-image" value={draft.image} onChange={(image) => setDraft({ ...draft, image })} />
              <div className="space-y-2">
                <Label>Descripción</Label>
                <Textarea value={draft.description} onChange={(e) => setDraft({ ...draft, description: e.target.value })} rows={5} />
              </div>
              <div className="space-y-2">
                <Label>Días y horarios</Label>
                <Textarea value={draft.schedule} onChange={(e) => setDraft({ ...draft, schedule: e.target.value })} rows={3} />
              </div>
              <div className="space-y-2">
                <Label>Materiales aceptados</Label>
                <Textarea value={draft.materials} onChange={(e) => setDraft({ ...draft, materials: e.target.value })} rows={4} />
              </div>
              <Button onClick={handleSave} disabled={saving} className="w-full bg-blue-800 hover:bg-blue-900 text-white">
                {saving ? "Guardando..." : "Guardar"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      )}
    >
      <p>{content.description}</p>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <InfoBlock title="Días y horarios" body={content.schedule} />
        <InfoBlock title="Materiales aceptados" body={content.materials} />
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
        {image ? (
          <img src={image} alt={title} className="h-[420px] w-full rounded-lg bg-[#f0f7f2] object-contain shadow-md" />
        ) : (
          <div className="h-[420px] w-full rounded-lg bg-[#f0f7f2]" />
        )}
      </div>
    </section>
  </main>
);

export const InfoBlock = ({ title, body }) => (
  <div className="rounded-lg border border-[#d4e8d9] bg-white p-5">
    <h2 className="mb-2 text-lg font-semibold text-[#1b4332]">{title}</h2>
    <p className="whitespace-pre-line text-base text-[#5a5a4f]">{body}</p>
  </div>
);
