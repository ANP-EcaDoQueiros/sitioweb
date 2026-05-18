import { useRef, useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Plus, Upload, X } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { categories, type Product } from "@/data/products";

interface AddProductDialogProps {
  onAdd: (product: Product) => void;
  categoryOptions?: string[];
  subcategoryOptions?: string[];
  title?: string;
  triggerLabel?: string;
  namePlaceholder?: string;
  showSubcategory?: boolean;
}

const AddProductDialog = ({
  onAdd,
  categoryOptions = categories,
  subcategoryOptions = [],
  title = "Nuevo Producto",
  triggerLabel = "Agregar Producto",
  namePlaceholder = "Nombre del producto",
  showSubcategory = false,
}: AddProductDialogProps) => {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [stock, setStock] = useState("");
  const [category, setCategory] = useState(categoryOptions[0]);
  const [subcategory, setSubcategory] = useState(subcategoryOptions[0] || "");
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dragActive, setDragActive] = useState(false);
  const { toast } = useToast();

  const handleFile = (file: File) => {
    if (!file.type.startsWith("image/")) {
      toast({ title: "Error", description: "Solo se permiten archivos de imagen.", variant: "destructive" });
      return;
    }
    const reader = new FileReader();
    reader.onload = (e) => setImagePreview(e.target?.result as string);
    reader.readAsDataURL(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(false);
    if (e.dataTransfer.files?.[0]) handleFile(e.dataTransfer.files[0]);
  };

  const resetForm = () => {
    setName("");
    setPrice("");
    setStock("");
    setCategory(categoryOptions[0]);
    setSubcategory(subcategoryOptions[0] || "");
    setImagePreview(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !price || !stock) {
      toast({ title: "Error", description: "Completa nombre, precio y disponibilidad.", variant: "destructive" });
      return;
    }

    onAdd({
      id: Date.now().toString(),
      name,
      price: parseFloat(price),
      stock: parseInt(stock),
      image: imagePreview || "/placeholder.svg",
      category,
      subcategory: showSubcategory ? subcategory : undefined,
    });

    setOpen(false);
    resetForm();
    toast({ title: "Producto agregado", description: `${name} fue agregado al catálogo.` });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="gap-2 bg-yellow-400 hover:bg-yellow-500 text-black">
          <Plus className="h-4 w-4" />
          {triggerLabel}
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-display">{title}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 pt-2">
          <div className="space-y-2">
            <Label htmlFor="name" className="text-black">Nombre</Label>
            <Input id="name" value={name} onChange={(e) => setName(e.target.value)} placeholder={namePlaceholder} className="bg-white text-black placeholder:text-black/50" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="price" className="text-black">Precio ($)</Label>
              <Input id="price" type="number" min="0" step="0.01" value={price} onChange={(e) => setPrice(e.target.value)} placeholder="0.00" className="bg-white text-black placeholder:text-black/50" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="stock" className="text-black">Disponibles</Label>
              <Input id="stock" type="number" min="0" value={stock} onChange={(e) => setStock(e.target.value)} placeholder="0" className="bg-white text-black placeholder:text-black/50" />
            </div>
          </div>
          <div className="space-y-2">
            <Label>Categoría</Label>
            <Select value={category} onValueChange={setCategory}>
              <SelectTrigger className="bg-white text-black">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {categoryOptions.map((c) => (
                  <SelectItem key={c} value={c}>{c}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          {showSubcategory && (
            <div className="space-y-2">
              <Label>Subcategoría</Label>
              <Select value={subcategory} onValueChange={setSubcategory}>
                <SelectTrigger className="bg-white text-black">
                  <SelectValue placeholder="Selecciona subcategoría" />
                </SelectTrigger>
                <SelectContent>
                  {subcategoryOptions.map((c) => (
                    <SelectItem key={c} value={c}>{c}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}
          <div className="space-y-2">
            <Label>Imagen</Label>
            <div
              className={`border-2 border-dashed rounded-lg p-4 text-center cursor-pointer transition-colors bg-white ${dragActive ? "border-primary bg-primary/10" : "border-border hover:border-primary/50"}`}
              onDragOver={(e) => { e.preventDefault(); setDragActive(true); }}
              onDragLeave={() => setDragActive(false)}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
            >
              {imagePreview ? (
                <div className="relative inline-block">
                  <img src={imagePreview} alt="Preview" className="h-32 w-32 object-cover rounded-md mx-auto" />
                  <button
                    type="button"
                    className="absolute -top-2 -right-2 bg-destructive text-destructive-foreground rounded-full p-1"
                    onClick={(e) => { e.stopPropagation(); setImagePreview(null); }}
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-2 text-muted-foreground py-4">
                  <Upload className="h-8 w-8" />
                  <p className="text-sm">Arrastra una imagen o haz clic para seleccionar</p>
                </div>
              )}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
              />
            </div>
          </div>
          <Button type="submit" className="w-full bg-blue-800 hover:bg-blue-900 text-white">Agregar</Button>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default AddProductDialog;
