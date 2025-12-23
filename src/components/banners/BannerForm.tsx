"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { createBanner, updateBanner } from "@/libs/actions/banners.action";
import { getCategories } from "@/libs/actions/categories.action";

import type { BannerType, CategoryType } from "@/libs/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormField, FormItem, FormLabel, FormControl } from "@/components/ui/form";

const schema = z.object({
  title: z.string().min(1),
  categoryId: z.string().min(1),
  image: z.any().optional(),
});

export default function BannerForm({ initialData }: { initialData?: BannerType | null }) {
  const router = useRouter();
  const [categories, setCategories] = useState<CategoryType[]>([]);
  const [imagePreview, setImagePreview] = useState(initialData?.image || null);

  const form = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      title: initialData?.title || "",
      categoryId: initialData?.categoryId?.toString() || "",
    },
  });

  // 🔥 Load categories just like your ProductForm
  useEffect(() => {
    (async () => {
      try {
        const cats = await getCategories(); // same pattern as ProductForm
        setCategories(cats);
      } catch (err) {
        console.error("Failed to load categories:", err);
      }
    })();
  }, []);

  const onSubmit = async (values: any) => {
  const formData = new FormData();

  // Banner JSON data
  const bannerData = {
    title: values.title,
    categoryId: Number(values.categoryId),
  };

  formData.append("bannerData", JSON.stringify(bannerData));

  // File
  if (values.image?.[0]) {
    formData.append("image", values.image[0]);
  }

  const res = initialData
    ? await updateBanner(initialData.id.toString(), formData)
    : await createBanner(formData);

  if (res.success) {
    toast.success("Banner saved");
    router.push("/banners");
  } else {
    toast.error(res.message);
  }
};

  return (
    <div className="p-5 bg-white rounded shadow">
      <h2 className="text-xl font-semibold mb-4">
        {initialData ? "Edit Banner" : "Create Banner"}
      </h2>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">

          {/* Title */}
          <FormField
            control={form.control}
            name="title"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Banner Title</FormLabel>
                <FormControl><Input {...field} /></FormControl>
              </FormItem>
            )}
          />

          {/* Category Dropdown */}
          <FormField
            control={form.control}
            name="categoryId"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Select Category</FormLabel>
                <FormControl>
                  <select {...field} className="border p-2 rounded w-full">
                    <option value="">Select Category</option>
                    {categories.map((c) => (
                      <option value={c.id} key={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </FormControl>
              </FormItem>
            )}
          />

          {/* Image */}
          <FormField
            control={form.control}
            name="image"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Banner Image</FormLabel>
                <FormControl>
                  <Input
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      field.onChange(e.target.files);
                      if (e.target.files?.[0]) {
                        setImagePreview(URL.createObjectURL(e.target.files[0]));
                      }
                    }}
                  />
                </FormControl>

                {imagePreview && (
                  <img
                    src={imagePreview}
                    alt="preview"
                    className="w-32 h-32 mt-3 rounded border"
                  />
                )}
              </FormItem>
            )}
          />

          <Button type="submit">Save Banner</Button>
        </form>
      </Form>
    </div>
  );
}
