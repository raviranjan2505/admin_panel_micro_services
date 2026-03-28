"use client";

import { useState } from "react";
import CategoryNode from "./CategoryNode";
import { Button } from "@/components/ui/button";
import { createCategoriesAction, updateCategory } from "@/libs/actions/categories.action";

interface CategoryBuilderProps {
  initialData?: any; // fetched category for edit
}

export default function CategoryBuilder({ initialData }: CategoryBuilderProps) {
  const [categories, setCategories] = useState<any[]>(
    initialData ? [initialData] : []
  );
  const [saving, setSaving] = useState(false);

  const addCategory = () => {
    setCategories([
      ...categories,
      { name: "", slug: "", active: true, imageFile: null, imageKey: "", subcategories: [] },
    ]);
  };
  

  const collectCategoryData = (cats: any[], formData: FormData): any[] => {
    return cats.map((cat: any) => {
      const safeKey = (cat.slug?.trim() || cat.name?.trim()) + "Img";

      if (cat.imageFile) formData.append(safeKey, cat.imageFile);

      return {
        id: cat.id, // include id for update
        name: cat.name,
        slug: cat.slug,
        active: cat.active,
        imageKey: safeKey,
        subcategories: cat.subcategories?.length
          ? collectCategoryData(cat.subcategories, formData)
          : [],
      };
    });
  };

  const handleSubmit = async () => {
    if (!categories.length) return alert("Add at least one category!");

    for (const cat of categories) {
      if (!cat.name || !cat.slug) return alert("Category name & slug required");
    }

    setSaving(true);
    const formData = new FormData();
    const cleaned = collectCategoryData(categories, formData);
    formData.append("categoryData", JSON.stringify(cleaned));

    let result;
    console.log(cleaned,"submit form data")

    // if editing existing category
    if (initialData?.id) {
      result = await updateCategory(initialData.id, formData);
    } else {
      result = await createCategoriesAction(formData);
    }

    alert(result.message);
    setSaving(false);
  };

  return (
    <div className="p-4 space-y-4">
      <h2 className="text-xl font-bold">
        {initialData ? "Edit Category" : "Create Category Tree"}
      </h2>

      {categories.map((cat, index) => (
        <CategoryNode
          key={index}
          data={cat}
          onChange={(updated) => {
            const copy = [...categories];
            copy[index] = updated;
            setCategories(copy);
          }}
          onDelete={() => setCategories(categories.filter((_, i) => i !== index))}
        />
      ))}

      {!initialData && (
        <Button className="bg-blue-500 text-white" type="button" onClick={addCategory}>
          + Add Root Category
        </Button>
      )}

      <Button
        className="bg-green-700 text-white block"
        type="button"
        onClick={handleSubmit}
        disabled={saving}
      >
        {saving ? (initialData ? "Updating..." : "Submitting...") : initialData ? "Update Category" : "Submit All"}
      </Button>
    </div>
  );
}
