import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Coffee, Leaf, Pencil, Recycle, Sprout, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { useAdmin } from "@/contexts/AdminContext";
import ImageSourceField from "@/components/ImageSourceField";
import { getErrorMessage, supabase, uploadImageIfNeeded } from "@/lib/supabase";
import { readContentCache, writeContentCache } from "@/lib/contentCache";

const serviceMeta = {
  ecobloque: { to: "/servicios/ecobloque", icon: Recycle },
  lombricomposta: { to: "/servicios/lombricomposta", icon: Leaf },
  salon: { to: "/servicios/salon", icon: Users },
  vivero: { to: "/vivero", icon: Sprout },
  cafeteria: { to: "/cafeteria", icon: Coffee },
};

const initialServices = [
  {
    id: "ecobloque",
    title: "Ecobloque",
    description: "Recepción de materiales limpios para apoyar prácticas de aprovechamiento responsable.",
    image: "https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?w=700&h=500&fit=crop",
  },
  {
    id: "lombricomposta",
    title: "Lombricomposta",
    description: "Proceso vivo para transformar residuos orgánicos en nutrientes para el suelo.",
    image: "https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=700&h=500&fit=crop",
  },
  {
    id: "salon",
    title: "Salón de usos múltiples",
    description: "Espacio comunitario para reuniones, talleres y encuentros vecinales.",
    image: "https://images.unsplash.com/photo-1517048676732-d65bc937f952?w=700&h=500&fit=crop",
  },
  {
    id: "vivero",
    title: "Vivero",
    description: "Plantas, árboles y otros productos para llevar un poco del parque a casa.",
    image: "https://images.unsplash.com/photo-1485955900006-10f4d324d411?w=700&h=500&fit=crop",
  },
  {
    id: "cafeteria",
    title: "Cafetería",
    description: "Bebidas y comida para disfrutar una pausa tranquila dentro del parque.",
    image: "https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=700&h=500&fit=crop",
  },
];

type ServiceCardData = (typeof initialServices)[number];

const Servicios = () => {
  const { isAdmin } = useAdmin();
  const { toast } = useToast();
  const [services, setServices] = useState(() => readContentCache("service-cards", initialServices));
  const [editing, setEditing] = useState<ServiceCardData | null>(null);

  useEffect(() => {
    const loadServices = async () => {
      if (!supabase) return;

      const { data, error } = await supabase
        .from("site_sections")
        .select("key,content,image_url,extra")
        .like("key", "service_card_%");

      if (error || !data?.length) return;

      setServices((prev) => {
        const nextServices = prev.map((service) => {
          const record = data.find((item) => item.key === `service_card_${service.id}`);
          if (!record) return service;

          const extra = record.extra as { title?: string } | null;
          return {
            ...service,
            title: extra?.title || service.title,
            description: record.content || service.description,
            image: record.image_url || service.image,
          };
        });

        writeContentCache("service-cards", nextServices);
        return nextServices;
      });
    };

    void loadServices();
  }, []);

  const saveService = async (service: ServiceCardData) => {
    try {
      const imageUrl = await uploadImageIfNeeded(service.image, `services/cards/${service.id}`);
      const saved = { ...service, image: imageUrl };

      if (supabase) {
        const { error } = await supabase.from("site_sections").upsert({
          key: `service_card_${saved.id}`,
          content: saved.description,
          image_url: saved.image,
          extra: { title: saved.title },
          updated_at: new Date().toISOString(),
        });
        if (error) throw error;
      }

      setServices((prev) => {
        const nextServices = prev.map((item) => (item.id === saved.id ? saved : item));
        writeContentCache("service-cards", nextServices);
        return nextServices;
      });
      setEditing(null);
      toast({ title: "Servicio actualizado", description: "La tarjeta quedó guardada." });
    } catch (error) {
      toast({
        title: "No se pudo guardar",
        description: getErrorMessage(error),
        variant: "destructive",
      });
    }
  };

  return (
    <main className="min-h-screen bg-[#f0f7f2]">
      <section className="container mx-auto px-4 py-8 md:py-10 max-w-5xl">
        <div className="mb-7 max-w-2xl">
          <h1 className="text-4xl md:text-5xl font-bold text-[#1b4332]">Servicios</h1>
          <p className="mt-3 text-[#5a6f60]">
            Servicios que dan vida al parque y ayudan a sostener su mantenimiento cotidiano.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {services.map((service) => {
            const meta = serviceMeta[service.id as keyof typeof serviceMeta];
            const Icon = meta.icon;

            return (
              <article
                key={service.id}
                className="group relative rounded-lg overflow-hidden bg-white shadow-sm hover:shadow-lg transition-all border border-[#d4e8d9]"
              >
                <Link to={meta.to} className="block active:scale-[0.98]">
                  <div className="aspect-[16/9] overflow-hidden bg-[#f0f7f2]">
                    <img src={service.image} alt={service.title} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                  </div>
                  <div className="p-4">
                    <div className="mb-2.5 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2">
                        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#2d6a4f]/10">
                          <Icon className="h-4 w-4 text-[#2d6a4f]" />
                        </span>
                        <h2 className="text-lg font-semibold text-[#1b4332]">{service.title}</h2>
                      </div>
                      <ArrowRight className="h-4 w-4 text-[#2d6a4f] transition-transform group-hover:translate-x-1" />
                    </div>
                    <p className="text-sm leading-snug text-[#5a5a4f]">{service.description}</p>
                  </div>
                </Link>
                {isAdmin && (
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    className="absolute right-3 top-3 gap-1 bg-white/95"
                    onClick={() => setEditing(service)}
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    Editar
                  </Button>
                )}
              </article>
            );
          })}
        </div>
      </section>

      {editing && (
        <ServiceCardDialog
          service={editing}
          onClose={() => setEditing(null)}
          onSave={saveService}
        />
      )}
    </main>
  );
};

interface ServiceCardDialogProps {
  service: ServiceCardData;
  onClose: () => void;
  onSave: (service: ServiceCardData) => void;
}

const ServiceCardDialog = ({ service, onClose, onSave }: ServiceCardDialogProps) => {
  const [draft, setDraft] = useState(service);

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Editar tarjeta de servicio</DialogTitle>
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
            <Input value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} />
          </div>
          <ImageSourceField id={`service-card-${draft.id}`} value={draft.image} onChange={(image) => setDraft({ ...draft, image })} />
          <div className="space-y-2">
            <Label>Descripción</Label>
            <Textarea value={draft.description} onChange={(e) => setDraft({ ...draft, description: e.target.value })} rows={4} />
          </div>
          <Button type="submit" className="w-full bg-blue-800 hover:bg-blue-900 text-white">Guardar</Button>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default Servicios;
