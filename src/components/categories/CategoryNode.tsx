"use client";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import ImageUpload from "../custom-ui/ImageUpload";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";

export type CategoryFormNode = {
  id?: number;
  name: string;
  slug: string;
  active: boolean;
  imageFile: File | null;
  imageKey?: string;
  image?: string | null;
  imageUrl?: string | null;
  subcategories: CategoryFormNode[];
};

interface CategoryNodeProps {
  data: CategoryFormNode;
  onChange: (updated: CategoryFormNode) => void;
  onDelete: () => void;
  isChild?: boolean;
}

export default function CategoryNode({ data, onChange, onDelete, isChild = false }: CategoryNodeProps) {
  const updateField = <K extends keyof CategoryFormNode>(field: K, value: CategoryFormNode[K]) => {
    onChange({ ...data, [field]: value });
  };

  const addSubCategory = () => {
    const sub: CategoryFormNode = { name:"", slug:"", active:true, imageFile:null, imageKey:"", subcategories:[] };
    updateField("subcategories", [...data.subcategories, sub]);
  };

  return (
    <div className="border p-4 my-3 rounded-lg space-y-4 bg-gray-50">
      {/* Title + Delete Button */}
      <div className="flex justify-between items-center">
        <h3 className="font-bold text-lg">{isChild ? "Subcategory" : "Category"}</h3>
        <Button type="button" variant="destructive" size="sm" onClick={onDelete}>
          Delete
        </Button>
      </div>

      {/* Name */}
      <div>
        <Label className="text-sm font-medium">Name</Label>
        <Input
          placeholder="Name"
          value={data.name}
          onChange={(e)=>updateField("name", e.target.value)}
        />
      </div>

      {/* Slug */}
      <div>
        <Label className="text-sm font-medium">Slug</Label>
        <Input
          placeholder="Slug"
          value={data.slug}
          onChange={(e)=>updateField("slug", e.target.value)}
        />
      </div>

      {/* Active/Inactive Toggle */}
      <div className="flex items-center gap-3">
        <Label className="text-sm font-medium">Active</Label>
        <Switch checked={data.active} onCheckedChange={(value)=>updateField("active", value)} />
      </div>

      {/* Image Upload */}
      <ImageUpload
        onChange={(file)=>updateField("imageFile", file)}
        onRemove={()=>updateField("imageFile", null)}
        existingImage={data.imageUrl || data.image} // show current image if editing
      />

      {/* Add Subcategory Button */}
      <Button className="bg-blue-500 text-white" type="button" onClick={addSubCategory}>
        + Add Subcategory
      </Button>

      {/* Nested Subcategories */}
      <div className="pl-6 mt-3 border-l-2 border-gray-300">
        {data.subcategories?.map((sub, index) => (
          <CategoryNode
            key={index}
            data={sub}
            isChild={true}
            onChange={(updated) => {
              const copy = [...data.subcategories];
              copy[index] = updated;
              updateField("subcategories", copy);
            }}
            onDelete={() => {
              updateField(
                "subcategories",
                data.subcategories.filter((_, i)=> i!==index)
              );
            }}
          />
        ))}
      </div>
    </div>
  );
}
