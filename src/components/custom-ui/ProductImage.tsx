// -------------------------------------------------------------------------
// --- FILE: src/components/products/ProductImage.tsx ---
// -------------------------------------------------------------------------

"use client";

import React from "react";

interface Props {
  defaultImage: File[];
  setDefaultImage: (files: File[]) => void;
  existingImageUrls: string[];
  setExistingImageUrls: (urls: string[]) => void;
}

const ProductImage: React.FC<Props> = ({ defaultImage, setDefaultImage, existingImageUrls, setExistingImageUrls }) => {
  const onUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files ? Array.from(e.target.files) : [];
    setDefaultImage([...(defaultImage || []), ...files]);
  };

  const removeNewFile = (index: number) => {
    const updated = [...defaultImage];
    updated.splice(index, 1);
    setDefaultImage(updated);
  };

  const removeExisting = (url: string) => {
    setExistingImageUrls(existingImageUrls.filter((u) => u !== url));
  };

  return (
    <div>
      <label className="font-semibold">Product Images</label>

      <input
        type="file"
        multiple
        accept="image/*"
        onChange={onUpload}
        className="mt-2"
      />

      <div className="flex gap-4 mt-4 flex-wrap">
        {existingImageUrls?.map((url) => (
          <div key={url} className="relative w-32 h-32 border rounded overflow-hidden">
            <img src={url} className="w-full h-full object-cover" />
            <button
              type="button"
              onClick={() => removeExisting(url)}
              className="absolute top-1 right-1 bg-red-500 text-white px-2 text-xs rounded"
            >
              X
            </button>
          </div>
        ))}

        {(defaultImage || []).map((file, i) => (
          <div key={i} className="relative w-32 h-32 border rounded overflow-hidden">
            <img src={URL.createObjectURL(file)} className="w-full h-full object-cover" />
            <button
              type="button"
              onClick={() => removeNewFile(i)}
              className="absolute top-1 right-1 bg-red-500 text-white px-2 text-xs rounded"
            >
              X
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ProductImage;