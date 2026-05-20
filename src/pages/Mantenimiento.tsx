import { useEffect, useState } from "react";
import { HandHeart, Pencil, Plus, Sprout, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useAdmin } from "@/contexts/AdminContext";
import ImageSourceField from "@/components/ImageSourceField";
import { getErrorMessage, supabase, uploadImageIfNeeded } from "@/lib/supabase";
import { useToast } from "@/hooks/use-toast";

interface CareTask {
  id: string;
  title: string;
  description: string;
  image: string;
}

const initialTasks: CareTask[] = [
  {
    id: "1",
    title: "Riego manual de flora",
    description: "Cuidado directo de plantas y árboles para sostener áreas verdes sanas.",
    image: "https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=700&h=500&fit=crop",
  },
  {
    id: "2",
    title: "Poda y paisajismo",
    description: "Mantenimiento de césped y árboles para conservar espacios seguros y agradables.",
    image: "https://images.unsplash.com/photo-1591857177580-dc82b9ac4e1e?w=700&h=500&fit=crop",
  },
  {
    id: "3",
    title: "Limpieza general de residuos",
    description: "Retiro constante de residuos para que el parque siga siendo habitable para todos.",
    image: "https://images.unsplash.com/photo-1618477461853-cf6ed80faba5?w=700&h=500&fit=crop",
  },
];

const emptyTask: CareTask = { id: "", title: "", description: "", image: "" };

const Mantenimiento = () => {
  const { isAdmin } = useAdmin();
  const { toast } = useToast();
  const [intro, setIntro] = useState(
    "El parque es un espacio público: nos pertenece a todos. Su cuidado y mejora no dependen de una sola persona, sino de una comunidad que entiende que cada visita, cada aportación y cada gesto de respeto ayuda a mantenerlo vivo.",
  );
  const [tasks, setTasks] = useState(initialTasks);
  const [editingIntro, setEditingIntro] = useState(false);
  const [editingTask, setEditingTask] = useState<CareTask | null>(null);

  const mergeTasks = (remoteTasks: CareTask[]) => {
    const remoteById = new Map(remoteTasks.map((task) => [task.id, task]));
    const fallbackIds = new Set(initialTasks.map((task) => task.id));

    const mergedDefaults = initialTasks.map((task) => {
      const remote = remoteById.get(task.id);
      if (!remote) return task;

      return {
        ...task,
        ...remote,
        image: remote.image || task.image,
      };
    });

    const customTasks = remoteTasks
      .filter((task) => !fallbackIds.has(task.id))
      .map((task) => ({
        ...task,
        image: task.image || "",
      }));

    setTasks([...mergedDefaults, ...customTasks]);
  };

  useEffect(() => {
    const loadMaintenance = async () => {
      if (!supabase) return;

      const [{ data: introData }, { data: taskData }] = await Promise.all([
        supabase.from("site_sections").select("content").eq("key", "maintenance_intro").maybeSingle(),
        supabase.from("maintenance_tasks").select("id,title,description,image_url,created_at").order("created_at", { ascending: true }),
      ]);

      if (introData?.content) setIntro(introData.content);
      if (taskData?.length) {
        mergeTasks(taskData.map((task) => ({
          id: task.id,
          title: task.title,
          description: task.description,
          image: task.image_url,
        })));
      }
    };

    void loadMaintenance();
  }, []);

  const saveIntro = async (value: string) => {
    try {
      if (supabase) {
        const { error } = await supabase.from("site_sections").upsert({
          key: "maintenance_intro",
          content: value,
          updated_at: new Date().toISOString(),
        });
        if (error) throw error;
      }
      setIntro(value);
      setEditingIntro(false);
      toast({ title: "Introducción guardada", description: "El cambio quedó persistido." });
    } catch (error) {
      toast({
        title: "No se pudo guardar",
        description: getErrorMessage(error),
        variant: "destructive",
      });
    }
  };

  const saveTask = async (task: CareTask) => {
    const clean = { ...task, id: task.id || Date.now().toString() };
    try {
      const imageUrl = await uploadImageIfNeeded(clean.image, "maintenance");
      const saved = { ...clean, image: imageUrl };

      if (supabase) {
        const { error } = await supabase.from("maintenance_tasks").upsert({
          id: saved.id,
          title: saved.title,
          description: saved.description,
          image_url: saved.image,
          updated_at: new Date().toISOString(),
        });
        if (error) throw error;
      }

      setTasks((prev) =>
        prev.some((item) => item.id === saved.id)
          ? prev.map((item) => (item.id === saved.id ? saved : item))
          : [...prev, saved],
      );
      setEditingTask(null);
      toast({ title: "Tarea guardada", description: "El cambio quedó persistido." });
    } catch (error) {
      toast({
        title: "No se pudo guardar",
        description: getErrorMessage(error),
        variant: "destructive",
      });
    }
  };

  const deleteTask = async (id: string) => {
    if (supabase) {
      const { error } = await supabase.from("maintenance_tasks").delete().eq("id", id);
      if (error) {
        toast({ title: "No se pudo eliminar", description: error.message, variant: "destructive" });
        return;
      }
    }
    setTasks((prev) => prev.filter((item) => item.id !== id));
  };

  return (
    <main className="min-h-screen bg-[#f7fbf5]">
      <section className="container mx-auto px-4 py-14 max-w-6xl">
        <div className="grid grid-cols-1 lg:grid-cols-[0.95fr_1.05fr] gap-10 items-center">
          <div>
            <p className="mb-3 inline-flex items-center gap-2 rounded-full bg-[#2d6a4f]/10 px-3 py-1 text-sm font-semibold text-[#2d6a4f]">
              <HandHeart className="h-4 w-4" />
              Cuidado compartido
            </p>
            <h1 className="text-4xl md:text-6xl font-bold text-[#1b4332]">Mantenimiento</h1>
            <p className="mt-6 text-xl leading-relaxed text-[#43534a]">{intro}</p>
            {isAdmin && (
              <Button variant="outline" className="mt-6 gap-2" onClick={() => setEditingIntro(true)}>
                <Pencil className="h-4 w-4" /> Editar introducción
              </Button>
            )}
          </div>
          <img
            src="https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=1200&h=800&fit=crop"
            alt="Área verde del parque"
            className="h-[420px] w-full rounded-lg object-cover shadow-md"
          />
        </div>
      </section>

      <section className="bg-[#eef7ef] py-14">
        <div className="container mx-auto px-4 max-w-6xl">
          <div className="mb-8 flex flex-col md:flex-row md:items-end md:justify-between gap-4">
            <div>
              <h2 className="text-3xl md:text-4xl font-bold text-[#1b4332]">Cuidado semanal</h2>
              <p className="mt-2 text-[#5a6f60]">Tareas continuas que sostienen la vida cotidiana del parque.</p>
            </div>
            {isAdmin && (
              <Button className="gap-2 bg-[#2d6a4f] hover:bg-[#24583f]" onClick={() => setEditingTask(emptyTask)}>
                <Plus className="h-4 w-4" /> Agregar tarea
              </Button>
            )}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {tasks.map((task) => (
              <article key={task.id} className="overflow-hidden rounded-lg border border-[#d4e8d9] bg-white shadow-sm">
                <img src={task.image} alt={task.title} className="h-48 w-full object-cover" />
                <div className="p-5">
                  <h3 className="text-xl font-semibold text-[#1b4332]">{task.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#5a5a4f]">{task.description}</p>
                  {isAdmin && (
                    <div className="mt-4 flex gap-2">
                      <Button variant="outline" size="sm" className="gap-1" onClick={() => setEditingTask(task)}>
                        <Pencil className="h-3 w-3" /> Editar
                      </Button>
                      <Button variant="destructive" size="sm" className="gap-1" onClick={() => void deleteTask(task.id)}>
                        <Trash2 className="h-3 w-3" /> Eliminar
                      </Button>
                    </div>
                  )}
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="container mx-auto px-4 py-14 max-w-5xl">
        <div className="rounded-lg bg-[#1b4332] p-8 md:p-10 text-white">
          <Sprout className="mb-5 h-10 w-10 text-[#b7e4c7]" />
          <h2 className="text-3xl md:text-4xl font-bold">Colaborar también es mantener</h2>
          <p className="mt-4 max-w-3xl text-lg leading-relaxed text-white/85">
            Puedes aportar de forma monetaria, con servicio social o utilizando los servicios del parque. El salón de usos múltiples permite reunirse con una donación voluntaria: ahorras frente a un salón privado y apoyas directamente el mantenimiento del parque.
          </p>
          <p className="mt-4 text-white/85">
            Para informes, usa cualquiera de los medios de contacto disponibles en el pie de página.
          </p>
        </div>
      </section>

      {editingIntro && (
        <IntroDialog intro={intro} onClose={() => setEditingIntro(false)} onSave={saveIntro} />
      )}

      {editingTask && (
        <TaskDialog task={editingTask} onClose={() => setEditingTask(null)} onSave={saveTask} />
      )}
    </main>
  );
};

const IntroDialog = ({ intro, onClose, onSave }) => {
  const [draft, setDraft] = useState(intro);
  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <DialogHeader><DialogTitle>Editar introducción</DialogTitle></DialogHeader>
        <div className="space-y-2">
          <Label>Introducción</Label>
          <Textarea value={draft} onChange={(e) => setDraft(e.target.value)} rows={7} />
        </div>
        <Button onClick={() => onSave(draft)} className="bg-blue-800 hover:bg-blue-900 text-white">Guardar</Button>
      </DialogContent>
    </Dialog>
  );
};

const TaskDialog = ({ task, onClose, onSave }) => {
  const [draft, setDraft] = useState(task);
  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <DialogHeader><DialogTitle>{task.id ? "Editar tarea" : "Agregar tarea"}</DialogTitle></DialogHeader>
        <div className="space-y-4">
          <div className="space-y-2">
            <Label>Título</Label>
            <Input value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} />
          </div>
          <ImageSourceField id={`maintenance-image-${draft.id || "new"}`} value={draft.image} onChange={(image) => setDraft({ ...draft, image })} />
          <div className="space-y-2">
            <Label>Descripción</Label>
            <Textarea value={draft.description} onChange={(e) => setDraft({ ...draft, description: e.target.value })} rows={4} />
          </div>
          <Button onClick={() => onSave(draft)} className="w-full bg-blue-800 hover:bg-blue-900 text-white">Guardar</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default Mantenimiento;
