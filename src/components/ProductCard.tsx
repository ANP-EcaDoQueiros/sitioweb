import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Pencil, Trash2 } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { categories, type Product } from "@/data/products";
import ImageSourceField from "@/components/ImageSourceField";
import { Checkbox } from "@/components/ui/checkbox";

interface ProductCardProps {
  product: Product;
  isAdmin: boolean;
  onDelete?: (id: string) => void;
  onUpdate?: (product: Product) => void;
  categoryOptions?: string[];
  subcategoryOptions?: string[];
  showSubcategory?: boolean;
  useAvailabilityToggle?: boolean;
}

const ProductCard = ({
  product,
  isAdmin,
  onDelete,
  onUpdate,
  categoryOptions = categories,
  subcategoryOptions = [],
  showSubcategory = false,
  useAvailabilityToggle = false,
}: ProductCardProps) => {
  const [editOpen, setEditOpen] = useState(false);
  const [name, setName] = useState(product.name);
  const [price, setPrice] = useState(product.price.toString());
  const [stock, setStock] = useState(product.stock.toString());
  const [available, setAvailable] = useState(product.stock > 0);
  const [category, setCategory] = useState(product.category);
  const [subcategory, setSubcategory] = useState(product.subcategory || subcategoryOptions[0] || "");
  const [image, setImage] = useState(product.image);
  const { toast } = useToast();

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !price || (!useAvailabilityToggle && !stock)) return;
    onUpdate?.({
      ...product,
      name,
      price: parseFloat(price),
      stock: useAvailabilityToggle ? (available ? 1 : 0) : parseInt(stock),
      category,
      subcategory: showSubcategory ? subcategory : undefined,
      image: image || product.image,
    });
    setEditOpen(false);
    toast({ title: "Producto actualizado", description: `${name} fue actualizado.` });
  };

  const outOfStock = product.stock === 0;

  return (
    <>
      <div className="group rounded-lg overflow-hidden bg-card border border-border transition-all hover:border-primary/40">
        <div className="aspect-square overflow-hidden relative">
          <img
            src={product.image}
            alt={product.name}
            onError={(event) => {
              if (!event.currentTarget.src.endsWith("/placeholder.svg")) {
                event.currentTarget.src = "/placeholder.svg";
              }
            }}
            className={`w-full h-full object-cover transition-transform duration-300 group-hover:scale-105 ${outOfStock ? "opacity-50 grayscale" : ""}`}
          />
          {outOfStock && (
            <div className="absolute inset-0 flex items-center justify-center bg-background/60">
              <span className="text-foreground font-display font-semibold text-sm text-center px-3">
                No disponible por el momento
              </span>
            </div>
          )}
        </div>
        <div className="p-4 space-y-1">
          <h3 className="font-display text-2xl text-foreground">{product.name}</h3>
          <p className="text-primary font-semibold text-xl">${product.price.toFixed(2)}</p>
          {!useAvailabilityToggle && (
            <p className="text-muted-foreground text-lg">Disponibles: {product.stock} unidades</p>
          )}
          {product.subcategory && <p className="text-muted-foreground text-sm">{product.subcategory}</p>}
          {isAdmin && (
            <div className="flex flex-wrap gap-2 mt-3">
              <Button variant="outline" size="sm" className="gap-1" onClick={() => {
                setName(product.name);
                setPrice(product.price.toString());
                setStock(product.stock.toString());
                setAvailable(product.stock > 0);
                setCategory(product.category);
                setSubcategory(product.subcategory || subcategoryOptions[0] || "");
                setImage(product.image);
                setEditOpen(true);
              }}>
                <Pencil className="h-3 w-3" /> Editar
              </Button>
              {onDelete && (
                <Button variant="destructive" size="sm" className="gap-1" onClick={() => onDelete(product.id)}>
                  <Trash2 className="h-3 w-3" /> Eliminar
                </Button>
              )}
            </div>
          )}
        </div>
      </div>

      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-display text-black">Editar Producto</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSave} className="space-y-4 pt-2">
            <div className="space-y-2">
              <Label htmlFor={`edit-name-${product.id}`} className="text-black">Nombre</Label>
              <Input id={`edit-name-${product.id}`} value={name} onChange={(e) => setName(e.target.value)} className="bg-white text-black placeholder:text-black/50" />
            </div>
            <div className={useAvailabilityToggle ? "space-y-4" : "grid grid-cols-2 gap-4"}>
              <div className="space-y-2">
                <Label htmlFor={`edit-price-${product.id}`} className="text-black">Precio ($)</Label>
                <Input id={`edit-price-${product.id}`} type="number" min="0" step="0.01" value={price} onChange={(e) => setPrice(e.target.value)} className="bg-white text-black placeholder:text-black/50" />
              </div>
              {useAvailabilityToggle ? (
                <div className="flex items-center gap-3 rounded-md bg-white p-3">
                  <Checkbox
                    id={`edit-availability-${product.id}`}
                    checked={available}
                    onCheckedChange={(checked) => setAvailable(checked === true)}
                  />
                  <Label htmlFor={`edit-availability-${product.id}`} className="text-black">Disponibilidad</Label>
                </div>
              ) : (
                <div className="space-y-2">
                  <Label htmlFor={`edit-stock-${product.id}`} className="text-black">Disponibles</Label>
                  <Input id={`edit-stock-${product.id}`} type="number" min="0" value={stock} onChange={(e) => setStock(e.target.value)} className="bg-white text-black placeholder:text-black/50" />
                </div>
              )}
            </div>
            <div className="space-y-2">
              <Label className="text-black">Categoría</Label>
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
                <Label className="text-black">Subcategoría</Label>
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
            <ImageSourceField id={`edit-image-${product.id}`} value={image} onChange={setImage} />
            <Button type="submit" className="w-full bg-blue-800 hover:bg-blue-900 text-white">Guardar cambios</Button>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default ProductCard;
