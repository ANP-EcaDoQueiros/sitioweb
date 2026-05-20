import { useEffect, useState } from "react";
import { Coffee, Plus, Search, Trash2 } from "lucide-react";
import AddProductDialog from "@/components/AddProductDialog";
import ProductCard from "@/components/ProductCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAdmin } from "@/contexts/AdminContext";
import type { Product } from "@/data/products";
import { getErrorMessage, supabase, uploadImageIfNeeded } from "@/lib/supabase";
import { useToast } from "@/hooks/use-toast";

const initialProducts: Product[] = [
  {
    id: "c1",
    name: "Café americano",
    price: 35,
    stock: 1,
    category: "Bebidas",
    subcategory: "Café",
    image: "https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=500&h=500&fit=crop",
  },
  {
    id: "c2",
    name: "Jugo natural",
    price: 45,
    stock: 1,
    category: "Bebidas",
    subcategory: "Jugos",
    image: "https://images.unsplash.com/photo-1622597467836-f3285f2131b8?w=500&h=500&fit=crop",
  },
  {
    id: "c3",
    name: "Galletas artesanales",
    price: 30,
    stock: 1,
    category: "Comida",
    subcategory: "Postres",
    image: "https://images.unsplash.com/photo-1558961363-fa8fdf82db35?w=500&h=500&fit=crop",
  },
  {
    id: "c4",
    name: "Sándwich",
    price: 70,
    stock: 1,
    category: "Comida",
    subcategory: "Salado",
    image: "https://images.unsplash.com/photo-1528735602780-2552fd46c7af?w=500&h=500&fit=crop",
  },
];

const Cafeteria = () => {
  const { isAdmin } = useAdmin();
  const { toast } = useToast();
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [categories, setCategories] = useState(["Bebidas", "Comida"]);
  const [subcategories, setSubcategories] = useState(["Café", "Jugos", "Postres", "Salado"]);
  const [newCategory, setNewCategory] = useState("");
  const [newSubcategory, setNewSubcategory] = useState("");
  const [search, setSearch] = useState("");

  const filtered = products.filter((p) => p.name.toLowerCase().includes(search.toLowerCase()));

  const mergeProducts = (remoteProducts: Product[]) => {
    const remoteById = new Map(remoteProducts.map((product) => [product.id, product]));
    const fallbackIds = new Set(initialProducts.map((product) => product.id));
    const hasStoredImage = (image?: string) => Boolean(image && image !== "/placeholder.svg");

    const mergedDefaults = initialProducts.map((product) => {
      const remote = remoteById.get(product.id);
      if (!remote) return product;

      return {
        ...product,
        ...remote,
        image: hasStoredImage(remote.image) ? remote.image : product.image,
      };
    });

    const customProducts = remoteProducts
      .filter((product) => !fallbackIds.has(product.id))
      .map((product) => ({
        ...product,
        image: product.image || "/placeholder.svg",
      }));

    setProducts([...mergedDefaults, ...customProducts]);
  };

  useEffect(() => {
    const loadProducts = async () => {
      if (!supabase) return;

      const [{ data: categoryData }, { data: subcategoryData }, { data: productData }] = await Promise.all([
        supabase.from("product_categories").select("name").eq("area", "cafeteria").order("sort_order"),
        supabase.from("product_subcategories").select("name").eq("area", "cafeteria").order("sort_order"),
        supabase.from("products").select("id,name,price,stock,category,subcategory,image_url").eq("area", "cafeteria").order("created_at"),
      ]);

      if (categoryData?.length) {
        setCategories(Array.from(new Set(["Bebidas", "Comida", ...categoryData.map((item) => item.name)])));
      }
      if (subcategoryData?.length) {
        setSubcategories(Array.from(new Set(["CafÃ©", "Jugos", "Postres", "Salado", ...subcategoryData.map((item) => item.name)])));
      }
      if (productData?.length) {
        mergeProducts(productData.map((item) => ({
          id: item.id,
          name: item.name,
          price: Number(item.price),
          stock: item.stock,
          category: item.category,
          subcategory: item.subcategory,
          image: item.image_url || "",
        })));
      }
    };

    void loadProducts();
  }, []);

  const saveProduct = async (product: Product) => {
    const clean = { ...product, id: product.id || Date.now().toString() };
    try {
      const imageUrl = await uploadImageIfNeeded(clean.image, "products/cafeteria");
      const saved = { ...clean, image: imageUrl };

      if (supabase) {
        const { error } = await supabase.from("products").upsert({
          id: saved.id,
          area: "cafeteria",
          name: saved.name,
          price: saved.price,
          stock: saved.stock,
          category: saved.category,
          subcategory: saved.subcategory,
          image_url: saved.image,
          updated_at: new Date().toISOString(),
        });
        if (error) throw error;
      }

      setProducts((prev) => (
        prev.some((p) => p.id === saved.id)
          ? prev.map((p) => (p.id === saved.id ? saved : p))
          : [...prev, saved]
      ));
      toast({ title: "Producto guardado", description: "El cambio quedó persistido." });
    } catch (error) {
      toast({
        title: "No se pudo guardar",
        description: getErrorMessage(error),
        variant: "destructive",
      });
    }
  };

  const handleAdd = (product: Product) => void saveProduct(product);
  const handleUpdate = (updated: Product) => void saveProduct(updated);
  const handleDelete = async (id: string) => {
    if (supabase) {
      const { error } = await supabase.from("products").delete().eq("id", id);
      if (error) {
        toast({ title: "No se pudo eliminar", description: error.message, variant: "destructive" });
        return;
      }
    }
    setProducts((prev) => prev.filter((p) => p.id !== id));
  };

  const addCategory = () => {
    const value = newCategory.trim();
    if (value && !categories.includes(value)) {
      setCategories((prev) => [...prev, value]);
      if (supabase) void supabase.from("product_categories").insert({ area: "cafeteria", name: value, sort_order: categories.length + 1 });
    }
    setNewCategory("");
  };

  const addSubcategory = () => {
    const value = newSubcategory.trim();
    if (value && !subcategories.includes(value)) {
      setSubcategories((prev) => [...prev, value]);
      if (supabase) void supabase.from("product_subcategories").insert({ area: "cafeteria", name: value, sort_order: subcategories.length + 1 });
    }
    setNewSubcategory("");
  };

  const deleteCategory = async (item: string) => {
    if (supabase) await supabase.from("product_categories").delete().eq("area", "cafeteria").eq("name", item);
    setCategories((prev) => prev.filter((value) => value !== item));
  };

  const deleteSubcategory = async (item: string) => {
    if (supabase) await supabase.from("product_subcategories").delete().eq("area", "cafeteria").eq("name", item);
    setSubcategories((prev) => prev.filter((value) => value !== item));
  };

  return (
    <main className="min-h-screen bg-[#faf8f4]">
      <section className="container mx-auto px-4 py-12 max-w-6xl">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="mb-3 inline-flex items-center gap-2 rounded-full bg-[#2d6a4f]/10 px-3 py-1 text-sm font-semibold text-[#2d6a4f]">
              <Coffee className="h-4 w-4" />
              Sabores del parque
            </p>
            <h1 className="text-4xl md:text-5xl font-bold text-[#1b4332]">Cafetería</h1>
            <p className="mt-3 max-w-xl text-[#6f6559]">
              Bebidas y comida para disfrutar una pausa tranquila mientras visitas el parque.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3">
            {isAdmin && (
              <AddProductDialog
                onAdd={handleAdd}
                categoryOptions={categories}
                subcategoryOptions={subcategories}
                showSubcategory
                title="Nuevo producto de cafetería"
                triggerLabel="Agregar producto"
                namePlaceholder="Nombre del alimento o bebida"
                useAvailabilityToggle
              />
            )}
            <div className="relative w-full sm:w-72">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-foreground" />
              <Input placeholder="Buscar producto" value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
            </div>
          </div>
        </div>

        {isAdmin && (
          <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-4">
            <AdminListEditor
              title="Categorías"
              items={categories}
              value={newCategory}
              onChange={setNewCategory}
              onAdd={addCategory}
              onDelete={(item) => void deleteCategory(item)}
            />
            <AdminListEditor
              title="Subcategorías"
              items={subcategories}
              value={newSubcategory}
              onChange={setNewSubcategory}
              onAdd={addSubcategory}
              onDelete={(item) => void deleteSubcategory(item)}
            />
          </div>
        )}

        <div className="mt-10 space-y-10">
          {categories.map((category) => {
            const categoryProducts = filtered.filter((p) => p.category === category);
            if (categoryProducts.length === 0 && search) return null;
            return (
              <section key={category}>
                <h2 className="mb-4 text-3xl font-semibold text-[#1b4332]">{category}</h2>
                {categoryProducts.length === 0 ? (
                  <p className="text-[#6f6559]">No hay productos en esta categoría.</p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    {categoryProducts.map((product) => (
                      <ProductCard
                        key={product.id}
                        product={product}
                        isAdmin={isAdmin}
                        onDelete={handleDelete}
                        onUpdate={handleUpdate}
                        categoryOptions={categories}
                        subcategoryOptions={subcategories}
                        showSubcategory
                        useAvailabilityToggle
                      />
                    ))}
                  </div>
                )}
              </section>
            );
          })}
        </div>
      </section>
    </main>
  );
};

const AdminListEditor = ({ title, items, value, onChange, onAdd, onDelete }) => (
  <div className="rounded-lg border border-[#e2d8cc] bg-white p-4">
    <h2 className="mb-3 font-semibold text-[#1b4332]">{title}</h2>
    <div className="mb-3 flex gap-2">
      <Input value={value} onChange={(e) => onChange(e.target.value)} placeholder={`Nueva ${title.toLowerCase()}`} />
      <Button type="button" size="icon" onClick={onAdd} aria-label={`Agregar ${title}`}>
        <Plus className="h-4 w-4" />
      </Button>
    </div>
    <div className="flex flex-wrap gap-2">
      {items.map((item) => (
        <span key={item} className="inline-flex items-center gap-2 rounded-full bg-[#f0f7f2] px-3 py-1 text-sm text-[#1b4332]">
          {item}
          <button type="button" onClick={() => onDelete(item)} aria-label={`Eliminar ${item}`}>
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </span>
      ))}
    </div>
  </div>
);

export default Cafeteria;
