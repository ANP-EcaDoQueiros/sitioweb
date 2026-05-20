import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Eye, EyeOff, LogIn, LogOut, Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAdmin } from "@/contexts/AdminContext";
import { useToast } from "@/hooks/use-toast";

const navLinks = [
  { to: "/", label: "Conócenos" },
  { to: "/anuncios", label: "Anuncios/Novedades" },
  { to: "/actividades", label: "Eventos/Actividades" },
  { to: "/servicios", label: "Servicios" },
  { to: "/historia", label: "Historia/Testimonios" },
  { to: "/mantenimiento", label: "Mantenimiento" },
];

const Navbar = () => {
  const { isAdmin, login, logout, loading } = useAdmin();
  const { toast } = useToast();
  const location = useLocation();
  const [loginOpen, setLoginOpen] = useState(false);
  const [user, setUser] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const result = await login(user.trim(), password);
    if (result.ok) {
      setLoginOpen(false);
      setUser("");
      setPassword("");
      setShowPassword(false);
      toast({ title: "Sesión iniciada", description: "Bienvenido, administrador." });
    } else {
      toast({
        title: "No se pudo iniciar sesión",
        description: result.error || "Correo o contraseña incorrectos.",
        variant: "destructive",
      });
    }
  };

  return (
    <>
      <nav className="fixed top-0 left-0 right-0 z-50 bg-[#2d6a4f] shadow-lg">
        <div className="container mx-auto px-4 min-h-14 flex items-center justify-between gap-3">
          <div className="hidden lg:flex items-center gap-1 mx-auto">
            {navLinks.map((link) => {
              const active = location.pathname === link.to;
              return (
                <Link
                  key={link.to}
                  to={link.to}
                  className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                    active ? "bg-white/20 text-white" : "text-white/80 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </div>

          <div className="flex items-center gap-2 ml-auto">
            {isAdmin ? (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => void logout()}
                className="gap-1.5 text-white/90 hover:text-white hover:bg-white/10"
              >
                <LogOut className="h-4 w-4" />
                <span className="hidden sm:inline">Cerrar sesión</span>
              </Button>
            ) : (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setLoginOpen(true)}
                disabled={loading}
                className="gap-1.5 text-white/90 hover:text-white hover:bg-white/10"
              >
                <LogIn className="h-4 w-4" />
                <span className="hidden sm:inline">Admin</span>
              </Button>
            )}
            <button
              className="lg:hidden text-white/90 hover:text-white p-1"
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label="Abrir navegación"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div className="lg:hidden border-t border-white/10 bg-[#2d6a4f] pb-2">
            {navLinks.map((link) => {
              const active = location.pathname === link.to;
              return (
                <Link
                  key={link.to}
                  to={link.to}
                  onClick={() => setMobileOpen(false)}
                  className={`block px-6 py-2.5 text-sm font-medium transition-colors ${
                    active ? "bg-white/20 text-white" : "text-white/80 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </div>
        )}
      </nav>

      <div className="h-14" />

      <Dialog
        open={loginOpen}
        onOpenChange={(open) => {
          setLoginOpen(open);
          if (!open) setShowPassword(false);
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-display">Iniciar sesión</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4 pt-2">
            <div className="space-y-2">
              <Label htmlFor="nav-user" className="text-black">Correo</Label>
              <Input id="nav-user" type="email" value={user} onChange={(e) => setUser(e.target.value)} placeholder="correo@ejemplo.com" className="bg-white text-black placeholder:text-black/50" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="nav-password" className="text-black">Contraseña</Label>
              <div className="relative">
                <Input
                  id="nav-password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Contraseña"
                  className="bg-white pr-11 text-black placeholder:text-black/50"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((visible) => !visible)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-black/60 transition-colors hover:text-black"
                  aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
                  aria-pressed={showPassword}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>
            <Button type="submit" className="w-full bg-blue-800 hover:bg-blue-900 text-white">Entrar</Button>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default Navbar;
