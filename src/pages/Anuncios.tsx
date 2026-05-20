import { useEffect, useState } from "react";
import { CalendarDays, ImagePlus, Pencil, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useAdmin } from "@/contexts/AdminContext";
import ImageSourceField from "@/components/ImageSourceField";
import { getErrorMessage, supabase, uploadImageIfNeeded } from "@/lib/supabase";
import { useToast } from "@/hooks/use-toast";

interface Announcement {
  id: string;
  title?: string;
  description?: string;
  date?: string;
  image?: string;
}

const initialAnnouncements: Announcement[] = [
  {
    id: "1",
    title: "Cursos de flores de bach",
    description: "Próximamente compartiremos fechas, cupo y detalles para la comunidad.",
    date: "Mayo 2026",
    image: "https://images.unsplash.com/photo-1490750967868-88aa4486c946?w=300&h=300&fit=crop",
  },
  {
    id: "2",
    title: "Actividades comunitarias",
    description: "El parque prepara nuevas iniciativas para fortalecer la convivencia vecinal.",
    date: "Actualización",
  },
  {
    id: "3",
    title: "Servicios del parque",
    description: "El vivero, la cafetería y el salón de usos múltiples ayudan al mantenimiento del espacio.",
    date: "Permanente",
    image: "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=300&h=300&fit=crop",
  },
  {
    id: "4",
    title: "Invitación al cuidado semanal",
    description: "La limpieza, el riego y la poda son tareas continuas que sostienen este espacio público.",
    date: "Cada semana",
  },
  {
    id: "5",
    title: "Contacto abierto",
    description: "Puedes pedir informes por Instagram, Facebook, WhatsApp o correo desde el pie de página.",
    date: "Disponible",
  },
  {
    id: "6",
    title: "Más anuncios pronto",
    description: "Esta sección crecerá conforme se publiquen novedades oficiales.",
    date: "Próximamente",
  },
];

const emptyAnnouncement: Announcement = { id: "", title: "", description: "", date: "", image: "" };

const Anuncios = () => {
  const { isAdmin } = useAdmin();
  const { toast } = useToast();
  const [announcements, setAnnouncements] = useState(initialAnnouncements);
  const [showAll, setShowAll] = useState(false);
  const [editing, setEditing] = useState<Announcement | null>(null);
  const visibleAnnouncements = showAll ? announcements : announcements.slice(0, 5);

  const mergeAnnouncements = (remoteAnnouncements: Announcement[]) => {
    const remoteById = new Map(remoteAnnouncements.map((announcement) => [announcement.id, announcement]));
    const fallbackIds = new Set(initialAnnouncements.map((announcement) => announcement.id));

    const mergedDefaults = initialAnnouncements.map((announcement) => {
      const remote = remoteById.get(announcement.id);
      if (!remote) return announcement;

      return {
        ...announcement,
        ...remote,
        image: remote.image || announcement.image,
      };
    });

    const customAnnouncements = remoteAnnouncements
      .filter((announcement) => !fallbackIds.has(announcement.id))
      .map((announcement) => ({
        ...announcement,
        image: announcement.image || "",
      }));

    setAnnouncements([...customAnnouncements, ...mergedDefaults]);
  };

  useEffect(() => {
    const loadAnnouncements = async () => {
      if (!supabase) return;

      const { data, error } = await supabase
        .from("announcements")
        .select("id,title,description,date,image_url,created_at")
        .order("created_at", { ascending: false });

      if (!error && data?.length) {
        mergeAnnouncements(data.map((item) => ({
          id: item.id,
          title: item.title,
          description: item.description,
          date: item.date,
          image: item.image_url,
        })));
      }
    };

    void loadAnnouncements();
  }, []);

  const saveAnnouncement = async (item: Announcement) => {
    const clean = {
      ...item,
      id: item.id || Date.now().toString(),
      title: item.title?.trim(),
      description: item.description?.trim(),
      date: item.date?.trim(),
      image: item.image?.trim(),
    };

    try {
      const imageUrl = await uploadImageIfNeeded(clean.image || "", "announcements");
      const saved = { ...clean, image: imageUrl };

      if (supabase) {
        const { error } = await supabase.from("announcements").upsert({
          id: saved.id,
          title: saved.title,
          description: saved.description,
          date: saved.date,
          image_url: saved.image,
          updated_at: new Date().toISOString(),
        });
        if (error) throw error;
      }

      setAnnouncements((prev) =>
        prev.some((a) => a.id === saved.id)
          ? prev.map((a) => (a.id === saved.id ? saved : a))
          : [saved, ...prev],
      );
      setEditing(null);
      toast({ title: "Anuncio guardado", description: "El cambio quedó persistido." });
    } catch (error) {
      toast({
        title: "No se pudo guardar",
        description: getErrorMessage(error),
        variant: "destructive",
      });
    }
  };

  const deleteAnnouncement = async (id: string) => {
    if (supabase) {
      const { error } = await supabase.from("announcements").delete().eq("id", id);
      if (error) {
        toast({ title: "No se pudo eliminar", description: error.message, variant: "destructive" });
        return;
      }
    }
    setAnnouncements((prev) => prev.filter((a) => a.id !== id));
  };

  return (
    <main className="min-h-screen bg-[#f4f2ed]">
      <section className="container mx-auto px-4 py-12 max-w-5xl">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-8">
          <div>
            <h1 className="text-4xl md:text-5xl font-bold text-[#1b4332]">Anuncios/Novedades</h1>
            <p className="mt-3 text-[#5a6f60] max-w-2xl">
              Noticias, avisos y actualizaciones importantes del Parque Eca do Queiros.
            </p>
          </div>
          {isAdmin && (
            <AnnouncementDialog
              announcement={emptyAnnouncement}
              trigger={<Button className="gap-2 bg-[#2d6a4f] hover:bg-[#24583f]"><Plus className="h-4 w-4" /> Publicar</Button>}
              onSave={saveAnnouncement}
            />
          )}
        </div>

        <div className="rounded-lg border border-[#d8d3ca] bg-white shadow-sm overflow-hidden">
          {visibleAnnouncements.map((announcement, index) => (
            <article
              key={announcement.id}
              className={`grid grid-cols-[auto_1fr_auto] gap-4 p-5 ${index === 0 ? "bg-[#d8ebff]" : "bg-white"} ${index !== visibleAnnouncements.length - 1 ? "border-b border-[#e5e0d8]" : ""}`}
            >
              <div className="mt-1 h-2.5 w-2.5 rounded-full bg-[#0a66c2]" />
              <div className="min-w-0">
                <div className="flex gap-4">
                  {announcement.image ? (
                    <img src={announcement.image} alt={announcement.title || "Anuncio"} className="hidden sm:block h-16 w-16 rounded-md object-cover" />
                  ) : (
                    <div className="hidden sm:flex h-16 w-16 rounded-md bg-[#eef3ea] items-center justify-center">
                      <ImagePlus className="h-6 w-6 text-[#2d6a4f]" />
                    </div>
                  )}
                  <div className="min-w-0">
                    {announcement.title && <h2 className="text-lg font-semibold text-[#1b1f1d]">{announcement.title}</h2>}
                    {announcement.description && <p className="mt-1 text-[#3f4642] leading-relaxed">{announcement.description}</p>}
                    {announcement.date && (
                      <p className="mt-3 flex items-center gap-1.5 text-sm text-[#68736d]">
                        <CalendarDays className="h-4 w-4" />
                        {announcement.date}
                      </p>
                    )}
                  </div>
                </div>
              </div>
              {isAdmin && (
                <div className="flex items-start gap-2">
                  <Button variant="outline" size="icon" onClick={() => setEditing(announcement)} aria-label="Editar anuncio">
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button variant="destructive" size="icon" onClick={() => deleteAnnouncement(announcement.id)} aria-label="Eliminar anuncio">
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              )}
            </article>
          ))}
        </div>

        {announcements.length > 5 && (
          <div className="mt-8 text-center">
            <Button variant="outline" onClick={() => setShowAll((value) => !value)} className="border-[#2d6a4f] text-[#1b4332]">
              {showAll ? "Mostrar menos" : "Mostrar todos los anuncios"}
            </Button>
          </div>
        )}

        {editing && (
          <AnnouncementDialog
            announcement={editing}
            open
            onOpenChange={(open) => !open && setEditing(null)}
            onSave={saveAnnouncement}
          />
        )}
      </section>
    </main>
  );
};

interface AnnouncementDialogProps {
  announcement: Announcement;
  trigger?: React.ReactNode;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  onSave: (announcement: Announcement) => void;
}

const AnnouncementDialog = ({ announcement, trigger, open, onOpenChange, onSave }: AnnouncementDialogProps) => {
  const [draft, setDraft] = useState(announcement);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {trigger && <DialogTrigger asChild>{trigger}</DialogTrigger>}
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{announcement.id ? "Editar anuncio" : "Publicar anuncio"}</DialogTitle>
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
            <Input value={draft.title || ""} onChange={(e) => setDraft({ ...draft, title: e.target.value })} />
          </div>
          <div className="space-y-2">
            <Label>Fecha</Label>
            <Input value={draft.date || ""} onChange={(e) => setDraft({ ...draft, date: e.target.value })} />
          </div>
          <ImageSourceField id={`announcement-image-${draft.id || "new"}`} value={draft.image || ""} onChange={(image) => setDraft({ ...draft, image })} />
          <div className="space-y-2">
            <Label>Descripción</Label>
            <Textarea value={draft.description || ""} onChange={(e) => setDraft({ ...draft, description: e.target.value })} rows={4} />
          </div>
          <Button type="submit" className="w-full bg-blue-800 hover:bg-blue-900 text-white">Guardar</Button>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default Anuncios;
