import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Plus } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { categories, type Product } from "@/data/products";
import ImageSourceField from "@/components/ImageSourceField";
import { Checkbox } from "@/components/ui/checkbox";

interface AddProductDialogProps {
  onAdd: (product: Product) => void;
  categoryOptions?: string[];
  subcategoryOptions?: string[];
  title?: string;
  triggerLabel?: string;
  namePlaceholder?: string;
  showSubcategory?: boolean;
  useAvailabilityToggle?: boolean;
}

const AddProductDialog = ({
  onAdd,
  categoryOptions = categories,
  subcategoryOptions = [],
  title = "Nuevo Producto",
  triggerLabel = "Agregar Producto",
  namePlaceholder = "Nombre del producto",
  showSubcategory = false,
  useAvailabilityToggle = false,
}: AddProductDialogProps) => {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [stock, setStock] = useState(useAvailabilityToggle ? "1" : "");
  const [available, setAvailable] = useState(true);
  const [category, setCategory] = useState(categoryOptions[0]);
  const [subcategory, setSubcategory] = useState(subcategoryOptions[0] || "");
  const [image, setImage] = useState("");
  const { toast } = useToast();

  const resetForm = () => {
    setName("");
    setPrice("");
    setStock(useAvailabilityToggle ? "1" : "");
    setAvailable(true);
    setCategory(categoryOptions[0]);
    setSubcategory(subcategoryOptions[0] || "");
    setImage("");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !price || (!useAvailabilityToggle && !stock)) {
      toast({ title: "Error", description: "Completa nombre, precio y disponibilidad.", variant: "destructive" });
      return;
    }

    onAdd({
      id: Date.now().toString(),
      name,
      price: parseFloat(price),
      stock: useAvailabilityToggle ? (available ? 1 : 0) : parseInt(stock),
      image: image || "/placeholder.svg",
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
          <div className={useAvailabilityToggle ? "space-y-4" : "grid grid-cols-2 gap-4"}>
            <div className="space-y-2">
              <Label htmlFor="price" className="text-black">Precio ($)</Label>
              <Input id="price" type="number" min="0" step="0.01" value={price} onChange={(e) => setPrice(e.target.value)} placeholder="0.00" className="bg-white text-black placeholder:text-black/50" />
            </div>
            {useAvailabilityToggle ? (
              <div className="flex items-center gap-3 rounded-md bg-white p-3">
                <Checkbox
                  id="availability"
                  checked={available}
                  onCheckedChange={(checked) => setAvailable(checked === true)}
                />
                <Label htmlFor="availability" className="text-black">Disponibilidad</Label>
              </div>
            ) : (
              <div className="space-y-2">
                <Label htmlFor="stock" className="text-black">Disponibles</Label>
                <Input id="stock" type="number" min="0" value={stock} onChange={(e) => setStock(e.target.value)} placeholder="0" className="bg-white text-black placeholder:text-black/50" />
              </div>
            )}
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
          <ImageSourceField id="product-image" value={image} onChange={setImage} />
          <Button type="submit" className="w-full bg-blue-800 hover:bg-blue-900 text-white">Agregar</Button>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default AddProductDialog;
