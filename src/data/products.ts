export interface Product {
  id: string;
  name: string;
  price: number;
  stock: number;
  image: string;
  category: string;
  subcategory?: string;
}

export const categories = ["Plantas", "Árboles", "Otro"];

export const initialProducts: Product[] = [
  {
    id: "1",
    name: "Corona de Cristo",
    price: 150,
    stock: 12,
    image: "https://images.unsplash.com/photo-1597055181449-b9f5df7d2f6a?w=600&h=600&fit=crop",
    category: "Plantas",
  },
  {
    id: "2",
    name: "Cactus",
    price: 80,
    stock: 25,
    image: "https://images.unsplash.com/photo-1509423350716-97f2360afcb7?w=600&h=600&fit=crop",
    category: "Plantas",
  },
  {
    id: "3",
    name: "Suculenta",
    price: 60,
    stock: 30,
    image: "https://images.unsplash.com/photo-1459411621453-7b03977f4bfc?w=600&h=600&fit=crop",
    category: "Plantas",
  },
  {
    id: "4",
    name: "Olivo",
    price: 350,
    stock: 8,
    image: "https://images.unsplash.com/photo-1502082553048-f009c37129b9?w=600&h=600&fit=crop",
    category: "Árboles",
  },
  {
    id: "5",
    name: "Limonero",
    price: 280,
    stock: 15,
    image: "https://images.unsplash.com/photo-1590502593747-42a996133562?w=600&h=600&fit=crop",
    category: "Árboles",
  },
  {
    id: "6",
    name: "Naranjo",
    price: 300,
    stock: 10,
    image: "https://images.unsplash.com/photo-1579113800032-c38bd7635818?w=600&h=600&fit=crop",
    category: "Árboles",
  },
];
