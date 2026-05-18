import { Link } from "react-router-dom";
import { ArrowRight, Coffee, MapPin, Recycle, Sprout, Users } from "lucide-react";
import { Button } from "@/components/ui/button";

const services = [
  {
    icon: Recycle,
    title: "Ecobloque",
    description: "Separación y aprovechamiento de materiales para una comunidad más consciente.",
    to: "/servicios/ecobloque",
  },
  {
    icon: Sprout,
    title: "Vivero",
    description: "Plantas, árboles y productos para cuidar espacios verdes dentro y fuera del parque.",
    to: "/vivero",
  },
  {
    icon: Coffee,
    title: "Cafetería",
    description: "Un punto de pausa para convivir, tomar algo y seguir disfrutando el parque.",
    to: "/cafeteria",
  },
  {
    icon: Users,
    title: "Salón de usos múltiples",
    description: "Un espacio comunitario para encuentros, talleres y reuniones vecinales.",
    to: "/servicios/salon",
  },
];

const Conocenos = () => {
  return (
    <main className="min-h-screen">
      <section className="relative min-h-[85vh] flex items-center justify-center bg-gradient-to-br from-[#1b4332] via-[#2d6a4f] to-[#40916c] overflow-hidden">
        <div className="relative z-10 text-center px-6 max-w-3xl mx-auto">
          <h1 className="text-5xl md:text-6xl font-bold text-white mb-6 leading-tight">
            Área Natural Protegida
            <br />
            Eca do Queiros
          </h1>
          <p className="text-lg md:text-xl text-white/85 mb-6 max-w-xl mx-auto leading-relaxed">
            Un espacio verde que converge servicios comunitarios, convivencia y actividades al aire libre para disfrutar la naturaleza.
          </p>
          <a
            href="https://maps.app.goo.gl/nnGeqrLx9f8CwiS48"
            target="_blank"
            rel="noopener noreferrer"
            className="mb-8 inline-flex items-center gap-2 rounded-full bg-white/12 px-4 py-2 text-white transition-colors hover:bg-white/20"
          >
            <MapPin className="h-5 w-5 text-red-200" />
            Ubicación
          </a>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button asChild size="lg" className="bg-white text-[#1b4332] hover:bg-white/90 font-semibold text-base px-8 h-12 rounded-lg shadow-lg active:scale-[0.97] transition-transform">
              <Link to="/servicios">
                Ver servicios
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="border-white/40 text-white hover:bg-white/10 font-semibold text-base px-8 h-12 rounded-lg active:scale-[0.97] transition-transform">
              <Link to="/historia">Nuestra historia</Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="border-white/40 text-white hover:bg-white/10 font-semibold text-base px-8 h-12 rounded-lg active:scale-[0.97] transition-transform">
              <Link to="/actividades">Ver actividades</Link>
            </Button>
          </div>
        </div>
      </section>

      <section className="bg-[#f0f7f2] py-20">
        <div className="container mx-auto px-6 max-w-6xl">
          <h2 className="text-3xl md:text-4xl font-bold text-[#1b4332] text-center mb-12">
            Nuestros Servicios
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {services.map((service) => (
              <Link
                key={service.title}
                to={service.to}
                className="group bg-white rounded-lg p-6 shadow-sm hover:shadow-lg transition-all border border-[#d4e8d9] hover:border-[#2d6a4f]/30 active:scale-[0.98]"
              >
                <div className="w-12 h-12 rounded-lg bg-[#2d6a4f]/10 flex items-center justify-center mb-5 group-hover:bg-[#2d6a4f]/20 transition-colors">
                  <service.icon className="h-6 w-6 text-[#2d6a4f]" />
                </div>
                <h3 className="text-xl font-semibold text-[#1b4332] mb-2">{service.title}</h3>
                <p className="text-[#5a5a4f] leading-relaxed text-sm">{service.description}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
};

export default Conocenos;
