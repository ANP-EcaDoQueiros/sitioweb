import { useRef, useState } from "react";
import { Link, Upload, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";

interface ImageSourceFieldProps {
  id: string;
  label?: string;
  value?: string;
  onChange: (value: string) => void;
}

const ImageSourceField = ({ id, label = "Imagen", value = "", onChange }: ImageSourceFieldProps) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dragActive, setDragActive] = useState(false);
  const { toast } = useToast();

  const resizeImage = (file: File) => {
    return new Promise<string>((resolve, reject) => {
      if (file.type === "image/gif") {
        const reader = new FileReader();
        reader.onload = (event) => resolve(event.target?.result as string);
        reader.onerror = reject;
        reader.readAsDataURL(file);
        return;
      }

      const image = new Image();
      const objectUrl = URL.createObjectURL(file);

      image.onload = () => {
        const maxSize = 1800;
        const scale = Math.min(1, maxSize / Math.max(image.width, image.height));
        const width = Math.round(image.width * scale);
        const height = Math.round(image.height * scale);
        const canvas = document.createElement("canvas");
        const context = canvas.getContext("2d");

        canvas.width = width;
        canvas.height = height;
        context?.drawImage(image, 0, 0, width, height);
        URL.revokeObjectURL(objectUrl);

        resolve(canvas.toDataURL("image/jpeg", 0.88));
      };

      image.onerror = (error) => {
        URL.revokeObjectURL(objectUrl);
        reject(error);
      };

      image.src = objectUrl;
    });
  };

  const handleFile = async (file: File) => {
    if (!file.type.startsWith("image/")) {
      toast({ title: "Error", description: "Solo se permiten archivos de imagen.", variant: "destructive" });
      return;
    }

    try {
      onChange(await resizeImage(file));
    } catch {
      toast({ title: "Error", description: "No se pudo procesar la imagen.", variant: "destructive" });
    }
  };

  return (
    <div className="space-y-3">
      <Label htmlFor={id} className="text-black">{label}</Label>
      <div className="relative">
        <Link className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          id={id}
          value={value.startsWith("data:") ? "" : value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Pega una URL de imagen"
          className="pl-9 bg-white text-black placeholder:text-black/50"
        />
      </div>
      <div
        className={`border-2 border-dashed rounded-lg p-4 text-center cursor-pointer transition-colors bg-white ${
          dragActive ? "border-primary bg-primary/10" : "border-border hover:border-primary/50"
        }`}
        onDragOver={(e) => { e.preventDefault(); setDragActive(true); }}
        onDragLeave={() => setDragActive(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragActive(false);
          if (e.dataTransfer.files?.[0]) handleFile(e.dataTransfer.files[0]);
        }}
        onClick={() => fileInputRef.current?.click()}
      >
        {value ? (
          <div className="relative inline-block">
            <img src={value} alt="Preview" className="h-32 w-32 object-contain rounded-md mx-auto bg-[#f0f7f2]" />
            <button
              type="button"
              className="absolute -top-2 -right-2 bg-destructive text-destructive-foreground rounded-full p-1"
              onClick={(e) => { e.stopPropagation(); onChange(""); }}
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
  );
};

export default ImageSourceField;
