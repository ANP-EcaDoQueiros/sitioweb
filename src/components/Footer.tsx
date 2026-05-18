import { Facebook, Instagram, Mail, MessageCircle } from "lucide-react";

const contacts = [
  {
    label: "Instagram",
    value: "@eca_do_queiros",
    href: "https://www.instagram.com/eca_do_queiros/",
    icon: Instagram,
  },
  {
    label: "Facebook",
    value: "Eca Do Queiros Parque",
    href: "https://www.facebook.com/EcaDoQueiros.Parque/",
    icon: Facebook,
  },
  {
    label: "WhatsApp",
    value: "+52 1 33 2360 9703",
    href: "https://wa.me/5213323609703",
    icon: MessageCircle,
  },
  {
    label: "WhatsApp",
    value: "33 3673 1570",
    href: "https://wa.me/523336731570",
    icon: MessageCircle,
  },
  {
    label: "Correo",
    value: "colonos.jardinesuniversidad@gmail.com",
    href: "mailto:colonos.jardinesuniversidad@gmail.com",
    icon: Mail,
  },
];

const Footer = () => {
  return (
    <footer className="bg-[#173b2b] text-white">
      <div className="container mx-auto px-6 py-10">
        <h2 className="text-2xl font-semibold mb-6">Contacto</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {contacts.map((contact) => (
            <a
              key={`${contact.label}-${contact.value}`}
              href={contact.href}
              target={contact.href.startsWith("http") ? "_blank" : undefined}
              rel={contact.href.startsWith("http") ? "noopener noreferrer" : undefined}
              className="flex items-center gap-3 rounded-lg border border-white/15 bg-white/5 px-4 py-3 text-white/90 transition-colors hover:bg-white/10 hover:text-white"
            >
              <contact.icon className="h-5 w-5 flex-shrink-0" />
              <span className="min-w-0">
                <span className="block text-xs uppercase tracking-wide text-white/60">{contact.label}</span>
                <span className="block truncate text-sm font-medium">{contact.value}</span>
              </span>
            </a>
          ))}
        </div>
      </div>
    </footer>
  );
};

export default Footer;
