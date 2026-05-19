import { Link } from "react-router-dom";
import { ArrowRight, Coffee, Leaf, Recycle, Sprout, Users } from "lucide-react";

const services = [
  {
    title: "Ecobloque",
    description: "Recepción de materiales limpios para apoyar prácticas de aprovechamiento responsable.",
    to: "/servicios/ecobloque",
    img: "https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?w=700&h=500&fit=crop",
    icon: Recycle,
  },
  {
    title: "Lombricomposta",
    description: "Proceso vivo para transformar residuos orgánicos en nutrientes para el suelo.",
    to: "/servicios/lombricomposta",
    img: "https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=700&h=500&fit=crop",
    icon: Leaf,
  },
  {
    title: "Salón de usos múltiples",
    description: "Espacio comunitario para reuniones, talleres y encuentros vecinales.",
    to: "/servicios/salon",
    img: "https://images.unsplash.com/photo-1517048676732-d65bc937f952?w=700&h=500&fit=crop",
    icon: Users,
  },
  {
    title: "Vivero",
    description: "Plantas, árboles y otros productos para llevar un poco del parque a casa.",
    to: "/vivero",
    img: "https://images.unsplash.com/photo-1485955900006-10f4d324d411?w=700&h=500&fit=crop",
    icon: Sprout,
  },
  {
    title: "Cafetería",
    description: "Bebidas y comida para disfrutar una pausa tranquila dentro del parque.",
    to: "/cafeteria",
    img: "https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=700&h=500&fit=crop",
    icon: Coffee,
  },
];

const Servicios = () => {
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
          {services.map((service) => (
            <Link
              key={service.title}
              to={service.to}
              className="group rounded-lg overflow-hidden bg-white shadow-sm hover:shadow-lg transition-all border border-[#d4e8d9] active:scale-[0.98]"
            >
              <div className="aspect-[16/9] overflow-hidden">
                <img src={service.img} alt={service.title} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
              </div>
              <div className="p-4">
                <div className="mb-2.5 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#2d6a4f]/10">
                      <service.icon className="h-4 w-4 text-[#2d6a4f]" />
                    </span>
                    <h2 className="text-lg font-semibold text-[#1b4332]">{service.title}</h2>
                  </div>
                  <ArrowRight className="h-4 w-4 text-[#2d6a4f] transition-transform group-hover:translate-x-1" />
                </div>
                <p className="text-sm leading-snug text-[#5a5a4f]">{service.description}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
};

export default Servicios;
