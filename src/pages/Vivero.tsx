import { useEffect, useState } from "react";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import AddProductDialog from "@/components/AddProductDialog";
import ProductCard from "@/components/ProductCard";
import { categories, initialProducts, type Product } from "@/data/products";
import { useAdmin } from "@/contexts/AdminContext";
import { getErrorMessage, supabase, uploadImageIfNeeded } from "@/lib/supabase";
import { useToast } from "@/hooks/use-toast";

const Vivero = () => {
  const { isAdmin } = useAdmin();
  const { toast } = useToast();
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [categoryOptions, setCategoryOptions] = useState(categories);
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

      const [{ data: categoryData }, { data: productData }] = await Promise.all([
        supabase.from("product_categories").select("name").eq("area", "vivero").order("sort_order"),
        supabase.from("products").select("id,name,price,stock,category,image_url").eq("area", "vivero").order("created_at"),
      ]);

      if (categoryData?.length) {
        setCategoryOptions(Array.from(new Set([...categories, ...categoryData.map((item) => item.name)])));
      }
      if (productData?.length) {
        mergeProducts(productData.map((item) => ({
          id: item.id,
          name: item.name,
          price: Number(item.price),
          stock: item.stock,
          category: item.category,
          image: item.image_url || "",
        })));
      }
    };

    void loadProducts();
  }, []);

  const saveProduct = async (product: Product) => {
    const clean = { ...product, id: product.id || Date.now().toString() };
    try {
      const imageUrl = await uploadImageIfNeeded(clean.image, "products/vivero");
      const saved = { ...clean, image: imageUrl };

      if (supabase) {
        const { error } = await supabase.from("products").upsert({
          id: saved.id,
          area: "vivero",
          name: saved.name,
          price: saved.price,
          stock: saved.stock,
          category: saved.category,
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

  return (
    <main className="min-h-screen bg-[#f0f7f2]">
      <header className="container mx-auto px-4 pt-10 pb-6">
        <h1 className="text-4xl md:text-5xl font-bold text-center mb-6 text-[#1b4332]">
          Vivero Parque Eca do Queiros
        </h1>
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
          <div>{isAdmin && <AddProductDialog onAdd={handleAdd} categoryOptions={categoryOptions} />}</div>
          <div className="relative w-full sm:w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-foreground" />
            <Input
              placeholder="Buscar producto"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 text-base font-medium placeholder:text-base placeholder:font-medium"
            />
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-6">
        {categoryOptions.map((category) => {
          const categoryProducts = filtered.filter((p) => p.category === category);
          if (categoryProducts.length === 0 && search) return null;
          return (
            <section key={category} className="mb-10">
              <h2 className="font-display text-4xl font-semibold text-[#1b4332] mb-4 text-center">{category}</h2>
              {categoryProducts.length === 0 ? (
                <p className="text-muted-foreground text-center">No hay productos en esta categoría.</p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                  {categoryProducts.map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      isAdmin={isAdmin}
                      onDelete={handleDelete}
                      onUpdate={handleUpdate}
                      categoryOptions={categoryOptions}
                    />
                  ))}
                </div>
              )}
            </section>
          );
        })}
      </div>
    </main>
  );
};

export default Vivero;
