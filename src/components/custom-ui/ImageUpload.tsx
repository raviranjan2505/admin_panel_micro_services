"use client";

import { Plus, Trash } from "lucide-react";
import { Button } from "../ui/button";
import Image from "next/image";
import { useState, useId } from "react";

interface ImageUploadProps {
  onChange: (file: File) => void;
  onRemove: () => void;
  existingImage?: string;
}

const ImageUpload: React.FC<ImageUploadProps> = ({ onChange, onRemove, existingImage }) => {
  const [preview, setPreview] = useState<string>("");
  const inputId = useId(); // FIX: Unique Id created

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    onChange(file);
    setPreview(URL.createObjectURL(file));
  };

  const displayImage = preview || existingImage;

  return (
    <div>
      {displayImage && (
        <div className="relative w-[200px] h-[200px] mb-2">
          <Button
            type="button"
            onClick={() => {
              setPreview("");
              onRemove();
            }}
            className="absolute top-0 right-0 bg-red-600 text-white z-10"
            size="sm"
          >
            <Trash className="h-4 w-4" />
          </Button>

          <Image
            src={displayImage}
            alt="uploaded-image"
            fill
            className="object-cover rounded-lg"
          />
        </div>
      )}

      <label htmlFor={inputId} className="p-2 bg-gray-200 cursor-pointer rounded-md">
        + Upload Image
        <input
          id={inputId}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handleFile}
        />
      </label>
    </div>
  );
};

export default ImageUpload;
