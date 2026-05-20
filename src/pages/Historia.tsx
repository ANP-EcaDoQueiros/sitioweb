import { useEffect, useState } from "react";
import HistorySection from "@/components/history/HistorySection.jsx";
import { historySections } from "@/content/historyContent.js";
import { useAdmin } from "@/contexts/AdminContext";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { getErrorMessage, supabase, uploadImageIfNeeded } from "@/lib/supabase";
import { useToast } from "@/hooks/use-toast";
import ImageSourceField from "@/components/ImageSourceField";

interface HistorySectionContent {
  id: string;
  titulo: string;
  historia: string;
  imagen: string;
  imageAlt: string;
  testimonio: string;
  autor: string;
  rol: string;
}

const Historia = () => {
  const { isAdmin } = useAdmin();
  const { toast } = useToast();
  const [sections, setSections] = useState<HistorySectionContent[]>(historySections);
  const [editing, setEditing] = useState<HistorySectionContent | null>(null);

  const mergeSections = (remoteSections: HistorySectionContent[]) => {
    const remoteById = new Map(remoteSections.map((section) => [section.id, section]));

    setSections(historySections.map((section) => {
      const remote = remoteById.get(section.id);
      if (!remote) return section;

      return {
        ...section,
        ...remote,
        imagen: remote.imagen || section.imagen,
        imageAlt: remote.imageAlt || section.imageAlt,
      };
    }));
  };

  useEffect(() => {
    const loadSections = async () => {
      if (!supabase) return;

      const { data, error } = await supabase
        .from("history_sections")
        .select("id,title,story,image_url,image_alt,testimonial,author,role")
        .order("sort_order");

      if (!error && data?.length) {
        mergeSections(data.map((item) => ({
          id: item.id,
          titulo: item.title,
          historia: item.story,
          imagen: item.image_url,
          imageAlt: item.image_alt,
          testimonio: item.testimonial,
          autor: item.author,
          rol: item.role,
        })));
      }
    };

    void loadSections();
  }, []);

  const saveSection = async (section: HistorySectionContent) => {
    try {
      const imageUrl = await uploadImageIfNeeded(section.imagen, "history");
      const saved = { ...section, imagen: imageUrl };

      if (supabase) {
        const { error } = await supabase.from("history_sections").upsert({
          id: saved.id,
          title: saved.titulo,
          story: saved.historia,
          image_url: saved.imagen,
          image_alt: saved.imageAlt,
          testimonial: saved.testimonio,
          author: saved.autor,
          role: saved.rol,
          updated_at: new Date().toISOString(),
        });
        if (error) throw error;
      }

      setSections((prev) => prev.map((item) => (item.id === saved.id ? saved : item)));
      setEditing(null);
      toast({ title: "Historia guardada", description: "El cambio quedó persistido." });
    } catch (error) {
      toast({
        title: "No se pudo guardar",
        description: getErrorMessage(error),
        variant: "destructive",
      });
    }
  };

  return (
    <main className="min-h-screen bg-[#f7fbf5]">
      <section className="container mx-auto px-4 py-10 max-w-5xl">
        <div className="mx-auto mb-12 max-w-3xl text-center">
          <p className="mb-3 text-sm font-semibold uppercase tracking-[0.22em] text-[#2d6a4f]">
            Historia/Testimonios
          </p>
          <h1 className="text-4xl md:text-6xl font-bold text-[#1b4332]">La historia que se cuida en comunidad</h1>
          <p className="mt-5 text-lg leading-relaxed text-[#5a6f60]">
            Una experiencia narrativa para reunir memoria, voces y momentos significativos del Parque Eca do Queiros.
          </p>
        </div>

        <div className="space-y-14">
          {sections.map((section, index) => (
            <div key={section.id}>
              <HistorySection section={section} index={index} />
              {isAdmin && (
                <div className="mt-5 flex justify-center">
                  <Button variant="outline" onClick={() => setEditing(section)}>Editar sección</Button>
                </div>
              )}
            </div>
          ))}
        </div>

        {editing && (
          <HistoryEditDialog
            section={editing}
            onClose={() => setEditing(null)}
            onSave={saveSection}
          />
        )}
      </section>
    </main>
  );
};

interface HistoryEditDialogProps {
  section: HistorySectionContent;
  onClose: () => void;
  onSave: (section: HistorySectionContent) => void;
}

const HistoryEditDialog = ({ section, onClose, onSave }: HistoryEditDialogProps) => {
  const [draft, setDraft] = useState(section);

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Editar historia/testimonio</DialogTitle>
        </DialogHeader>
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            onSave(draft);
          }}
        >
          <div className="space-y-2">
            <Label>Título</Label>
            <Input value={draft.titulo} onChange={(e) => setDraft({ ...draft, titulo: e.target.value })} />
          </div>
          <div className="space-y-2">
            <Label>Historia</Label>
            <Textarea value={draft.historia} onChange={(e) => setDraft({ ...draft, historia: e.target.value })} rows={5} />
          </div>
          <ImageSourceField id={`history-image-${draft.id}`} value={draft.imagen} onChange={(imagen) => setDraft({ ...draft, imagen })} />
          <div className="space-y-2">
            <Label>Alt de imagen</Label>
            <Input value={draft.imageAlt} onChange={(e) => setDraft({ ...draft, imageAlt: e.target.value })} />
          </div>
          <div className="space-y-2">
            <Label>Testimonio</Label>
            <Textarea value={draft.testimonio} onChange={(e) => setDraft({ ...draft, testimonio: e.target.value })} rows={3} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Autor</Label>
              <Input value={draft.autor} onChange={(e) => setDraft({ ...draft, autor: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>Rol</Label>
              <Input value={draft.rol} onChange={(e) => setDraft({ ...draft, rol: e.target.value })} />
            </div>
          </div>
          <Button type="submit" className="w-full bg-blue-800 hover:bg-blue-900 text-white">Guardar</Button>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default Historia;
