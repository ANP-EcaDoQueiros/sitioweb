import { useEffect, useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useAdmin } from "@/contexts/AdminContext";
import ImageSourceField from "@/components/ImageSourceField";
import { getErrorMessage, supabase, uploadImageIfNeeded } from "@/lib/supabase";
import { useToast } from "@/hooks/use-toast";

interface Activity {
  id: string;
  title?: string;
  description?: string;
  frequency?: string;
  img?: string;
}

const initialActivities: Activity[] = [
  {
    id: "1",
    title: "Cursos de flores de bach",
    description: "Espacios de aprendizaje para conocer herramientas de bienestar y acompañamiento natural.",
    frequency: "Próximamente",
    img: "https://images.unsplash.com/photo-1490750967868-88aa4486c946?w=600&h=400&fit=crop",
  },
  {
    id: "2",
    title: "Integración con el DIF",
    description: "Actividades comunitarias de vinculación, convivencia y apoyo social en el parque.",
    frequency: "Por confirmar",
    img: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=600&h=400&fit=crop",
  },
  {
    id: "3",
    title: "Activación para adultos mayores",
    description: "Sesiones pensadas para promover movimiento, salud y encuentro entre vecinos.",
    frequency: "Por confirmar",
    img: "https://images.unsplash.com/photo-1556767576-cf0a4a80e5a7?w=600&h=400&fit=crop",
  },
];

const emptyActivity: Activity = { id: "", title: "", description: "", frequency: "", img: "" };

const Actividades = () => {
  const { isAdmin } = useAdmin();
  const { toast } = useToast();
  const [activities, setActivities] = useState(initialActivities);
  const [editing, setEditing] = useState<Activity | null>(null);

  const mergeActivities = (remoteActivities: Activity[]) => {
    const remoteById = new Map(remoteActivities.map((activity) => [activity.id, activity]));
    const fallbackIds = new Set(initialActivities.map((activity) => activity.id));

    const mergedDefaults = initialActivities.map((activity) => {
      const remote = remoteById.get(activity.id);
      if (!remote) return activity;

      return {
        ...activity,
        ...remote,
        img: remote.img || activity.img,
      };
    });

    const customActivities = remoteActivities
      .filter((activity) => !fallbackIds.has(activity.id))
      .map((activity) => ({
        ...activity,
        img: activity.img || "",
      }));

    setActivities([...customActivities, ...mergedDefaults]);
  };

  useEffect(() => {
    const loadActivities = async () => {
      if (!supabase) return;

      const { data, error } = await supabase
        .from("activities")
        .select("id,title,description,frequency,image_url,created_at")
        .order("created_at", { ascending: false });

      if (!error && data?.length) {
        mergeActivities(data.map((item) => ({
          id: item.id,
          title: item.title,
          description: item.description,
          frequency: item.frequency,
          img: item.image_url,
        })));
      }
    };

    void loadActivities();
  }, []);

  const saveActivity = async (activity: Activity) => {
    const clean = { ...activity, id: activity.id || Date.now().toString() };
    try {
      const imageUrl = await uploadImageIfNeeded(clean.img || "", "activities");
      const saved = { ...clean, img: imageUrl };

      if (supabase) {
        const { error } = await supabase.from("activities").upsert({
          id: saved.id,
          title: saved.title,
          description: saved.description,
          frequency: saved.frequency,
          image_url: saved.img,
          updated_at: new Date().toISOString(),
        });
        if (error) throw error;
      }

      setActivities((prev) =>
        prev.some((item) => item.id === saved.id)
          ? prev.map((item) => (item.id === saved.id ? saved : item))
          : [saved, ...prev],
      );
      setEditing(null);
      toast({ title: "Actividad guardada", description: "El cambio quedó persistido." });
    } catch (error) {
      toast({
        title: "No se pudo guardar",
        description: getErrorMessage(error),
        variant: "destructive",
      });
    }
  };

  const deleteActivity = async (id: string) => {
    if (supabase) {
      const { error } = await supabase.from("activities").delete().eq("id", id);
      if (error) {
        toast({ title: "No se pudo eliminar", description: error.message, variant: "destructive" });
        return;
      }
    }
    setActivities((prev) => prev.filter((item) => item.id !== id));
  };

  return (
    <main className="min-h-screen bg-[#f0f7f2]">
      <div className="container mx-auto px-4 py-12 max-w-6xl">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-12">
          <div className="text-center md:text-left">
            <h1 className="text-4xl md:text-5xl font-bold text-[#1b4332]">Eventos/Actividades</h1>
            <p className="mt-3 text-[#5a7a5f] max-w-lg">
              Actividades comunitarias para aprender, convivir y cuidar el bienestar.
            </p>
          </div>
          {isAdmin && (
            <ActivityDialog
              activity={emptyActivity}
              trigger={<Button className="gap-2 bg-[#2d6a4f] hover:bg-[#24583f]"><Plus className="h-4 w-4" /> Agregar actividad</Button>}
              onSave={saveActivity}
            />
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {activities.map((activity) => (
            <article
              key={activity.id}
              className="group rounded-lg overflow-hidden bg-white shadow-sm hover:shadow-lg transition-all border border-[#d4e8d9] active:scale-[0.98]"
            >
              <div className="relative aspect-[3/2] overflow-hidden bg-[#dfece4]">
                {activity.img && (
                  <img
                    src={activity.img}
                    alt={activity.title || "Actividad"}
                    className="w-full h-full object-contain bg-[#f0f7f2] transition-transform duration-500 group-hover:scale-105"
                    loading="lazy"
                  />
                )}
                {activity.frequency && (
                  <div className="absolute top-3 right-3">
                    <Badge className="bg-[#2d6a4f] hover:bg-[#2d6a4f] text-white text-xs font-medium shadow-md">
                      {activity.frequency}
                    </Badge>
                  </div>
                )}
              </div>
              <div className="p-5">
                {activity.title && <h2 className="text-xl font-semibold text-[#1b4332] mb-2">{activity.title}</h2>}
                {activity.description && <p className="text-sm text-[#5a5a4f] leading-relaxed">{activity.description}</p>}
                {isAdmin && (
                  <div className="flex gap-2 mt-4">
                    <Button variant="outline" size="sm" className="gap-1" onClick={() => setEditing(activity)}>
                      <Pencil className="h-3 w-3" /> Editar
                    </Button>
                    <Button variant="destructive" size="sm" className="gap-1" onClick={() => deleteActivity(activity.id)}>
                      <Trash2 className="h-3 w-3" /> Eliminar
                    </Button>
                  </div>
                )}
              </div>
            </article>
          ))}
        </div>

        {editing && (
          <ActivityDialog
            activity={editing}
            open
            onOpenChange={(open) => !open && setEditing(null)}
            onSave={saveActivity}
          />
        )}
      </div>
    </main>
  );
};

interface ActivityDialogProps {
  activity: Activity;
  trigger?: React.ReactNode;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  onSave: (activity: Activity) => void;
}

const ActivityDialog = ({ activity, trigger, open, onOpenChange, onSave }: ActivityDialogProps) => {
  const [draft, setDraft] = useState(activity);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {trigger && <DialogTrigger asChild>{trigger}</DialogTrigger>}
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{activity.id ? "Editar actividad" : "Agregar actividad"}</DialogTitle>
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
            <Label>Fecha/Frecuencia</Label>
            <Input value={draft.frequency || ""} onChange={(e) => setDraft({ ...draft, frequency: e.target.value })} />
          </div>
          <ImageSourceField id={`activity-image-${draft.id || "new"}`} value={draft.img || ""} onChange={(img) => setDraft({ ...draft, img })} />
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

export default Actividades;
