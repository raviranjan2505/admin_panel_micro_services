

"use client";

import React, { useEffect, useState } from "react";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { getCategories } from "@/libs/actions/categories.action";
import { createProductAction, updateProductAction } from "@/libs/actions/product.server.actions";
import type { CategoryType, ProductType } from "@/libs/types";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Form, FormField, FormItem, FormLabel, FormControl, FormMessage } from "@/components/ui/form";
import Loader from "@/components/custom-ui/Loader";
import ProductImage from "../custom-ui/ProductImage";
import InventoryStockCard from "@/components/inventory/InventoryStockCard";
import { updateInventoryStock } from "@/libs/actions/inventory.actions";

// ------------------ ZOD SCHEMA ------------------
const schema = z.object({
  productCode: z.string().min(1),
  productName: z.string().min(2),
  shortDescription: z.string().optional(),
  fullDescription: z.string().optional(),
  gstPercentage: z.coerce.number().min(0),
  categoryId: z.coerce.number().min(1),
  subCategoryId: z.coerce.number().optional(),
  subCategoryId2: z.coerce.number().optional().nullable(),
  brandName: z.string().optional().nullable(),
  brandLogo: z.string().optional().nullable(),
  mrp: z.coerce.number().min(0),
  dp: z.coerce.number().min(0),
  stockQuantity: z.coerce.number().min(0),
  productSlug: z.string().optional().nullable(),
  defaultImage: z.any(),
  existingImageUrls: z.array(z.string()).optional(),
  attributes: z.array(z.object({ name: z.string(), value: z.string() })),
  variants: z.array(
    z.object({
      sku: z.string().optional(),
      price: z.coerce.number().min(0).optional(),
      stock: z.coerce.number().min(0).optional(),
      attributes: z.record(z.string(), z.string()).optional(),
    })
  ),
});

type FormValues = z.infer<typeof schema>;

interface Props {
  initialData?: ProductType | null;
}

const generateSlug = (name: string) =>
  `${name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")} -${Date.now()}`;

// ------------------ COMPONENT START ------------------
const ProductForm: React.FC<Props> = ({ initialData = null }) => {
  const router = useRouter();

  const [loading, setLoading] = useState(false);
  const [categories, setCategories] = useState<CategoryType[]>([]);

  const [defaultImage, setDefaultImage] = useState<File[]>([]);
  const [existingImageUrls, setExistingImageUrls] = useState<string[]>(
    initialData?.images?.map((i: any) => i.url) || []
  );

  useEffect(() => {
    (async () => {
      try {
        const cats = await getCategories();
        setCategories(cats);
      } catch (err) {
        console.error("Failed to load categories", err);
      }
    })();
  }, []);

  const defaultValues: FormValues = initialData
    ? {
        productCode: initialData.productCode || "",
        productName: initialData.productName || "",
        shortDescription: initialData.shortDescription || "",
        fullDescription: initialData.fullDescription || "",
        gstPercentage: initialData.gstPercentage || 0,
        categoryId: initialData.categoryId || 0,
        subCategoryId: initialData.subCategoryId || undefined,
        subCategoryId2: initialData.subCategoryId2 || undefined,
        brandName: initialData.brand?.name || "",
        brandLogo: initialData.brand?.logo || "",
        mrp: initialData.mrp || 0,
        dp: initialData.dp || 0,
        stockQuantity: initialData.stockQuantity || 0,
        productSlug: initialData.productSlug || "",
        defaultImage: [],
        existingImageUrls,
        attributes:
          initialData.attributes?.map((pa: any) => ({
            name: pa.attribute?.name || "",
            value: pa.value || "",
          })) || [{ name: "", value: "" }],
        variants:
          initialData.variants?.map((v: any) => ({
            sku: v.sku || "",
            price: v.price || 0,
            stock: v.stock || 0,
            attributes: v.attributes || {},
          })) || [],
      }
    : {
        productCode: "",
        productName: "",
        shortDescription: "",
        fullDescription: "",
        gstPercentage: 18,
        categoryId: 0,
        subCategoryId: undefined,
        subCategoryId2: undefined,
        brandName: "",
        brandLogo: "",
        mrp: 0,
        dp: 0,
        stockQuantity: 0,
        productSlug: "",
        defaultImage: [],
        existingImageUrls: [],
        attributes: [{ name: "", value: "" }],
        variants: [],
      };

  const form = useForm<FormValues>({ resolver: zodResolver(schema) as any, defaultValues });
  const { control, register, handleSubmit, watch, setValue, setFocus } = form;

  const { fields: attributeFields, append: appendAttribute, remove: removeAttribute } =
    useFieldArray({ control, name: "attributes" });

  const { fields: variantFields, append: appendVariant, remove: removeVariant } =
    useFieldArray({ control, name: "variants" });

  const addVariantRow = () => {
    const nextIndex = variantFields.length;
    appendVariant({ sku: "", price: 0, stock: 0, attributes: {} });
    // Focus SKU so the user can type immediately (prevents confusing focus jumps).
    setTimeout(() => setFocus(`variants.${nextIndex}.sku`), 0);
  };

  const preventEnterSubmit: React.KeyboardEventHandler<HTMLInputElement> = (e) => {
    if (e.key === "Enter") e.preventDefault();
  };

  const selectedCategoryId = watch("categoryId");
  const selectedCategory = categories.find((c) => c.id === Number(selectedCategoryId)) || null;

  const selectedSubCategoryId = watch("subCategoryId");
  const selectedSubCategory = selectedCategory?.subcategories?.find(
    (s) => s.id === Number(selectedSubCategoryId)
  );

  // Clear dependent selections when parent changes
  useEffect(() => {
    setValue("subCategoryId", undefined);
    setValue("subCategoryId2", undefined);
  }, [selectedCategoryId, setValue]);

  useEffect(() => {
    setValue("subCategoryId2", undefined);
  }, [selectedSubCategoryId, setValue]);

  // AUTO SLUG
  const productName = watch("productName");
  useEffect(() => {
    if (productName && !initialData) setValue("productSlug", generateSlug(productName));
  }, [productName, initialData]);

  // ------------------ SUBMIT ------------------
  const onSubmit = async (values: FormValues) => {
    try {
      setLoading(true);

      const cleanedAttributes = (values.attributes || []).filter(
        (a) => a?.name?.trim() && a?.value?.trim()
      );

      const cleanedVariants = (values.variants || []).filter(
        (v) => typeof v?.sku === "string" && v.sku.trim()
      ).map((v) => ({
        sku: String(v.sku || "").trim(),
        price: typeof v.price === "number" && Number.isFinite(v.price) ? v.price : Number(v.price || 0),
        stock: typeof v.stock === "number" && Number.isFinite(v.stock) ? v.stock : Number(v.stock || 0),
        attributes: v.attributes || {},
      }));

      const hasSubCategories = !!(selectedCategory?.subcategories?.length);

      const safeProductSlug =
        typeof values.productSlug === "string" && values.productSlug.trim()
          ? values.productSlug
          : generateSlug(values.productName);

      const payload = {
        productCode: values.productCode,
        productName: values.productName,
        shortDescription: values.shortDescription,
        fullDescription: values.fullDescription,
        gstPercentage: values.gstPercentage,
        categoryId: values.categoryId,
        subCategoryId: hasSubCategories ? (values.subCategoryId ?? null) : null,
        subCategoryId2: hasSubCategories ? (values.subCategoryId2 ?? null) : null,
        brandName: values.brandName,
        brandLogo: values.brandLogo,
        mrp: values.mrp,
        dp: values.dp,
        stockQuantity: values.stockQuantity,
        productSlug: safeProductSlug,
        attributes: cleanedAttributes,
        variants: cleanedVariants,
        existingImageUrls,
      };

      const formData = new FormData();
      formData.append("productData", JSON.stringify(payload));

      defaultImage.forEach((file) => {
        if (file instanceof File) formData.append("images", file);
      });

      let res;
      if (initialData?.id) res = await updateProductAction(initialData.id, formData);
      else res = await createProductAction(formData);

      const savedProductId = initialData?.id ?? res?.data?.id ?? res?.data?.data?.id ?? null;
      if (savedProductId) {
        // Best-effort sync to inventory-service so checkout uses the latest stock.
        try {
          await updateInventoryStock(savedProductId, values.stockQuantity);
        } catch {
          // ignore inventory sync errors (do not block product save)
        }
      }

      toast.success("Product saved successfully");
      router.push("/products");
    } catch (err: any) {
      console.error("PRODUCT SAVE ERROR", err);
      toast.error(err?.message || "Failed to save product");
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <Loader />;

  return (
    <div className="p-6 bg-white rounded-md shadow-sm">
      <h2 className="text-xl font-semibold mb-4">{initialData ? "Edit Product" : "Create Product"}</h2>

      {initialData?.id && (
        <div className="mb-6">
          <InventoryStockCard
            productId={initialData.id}
            onStockSynced={(stock) => setValue("stockQuantity", stock)}
          />
        </div>
      )}

      <Form {...form}>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <FormField
              control={control}
              name="productCode"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Product Code</FormLabel>
                  <FormControl><Input placeholder="PRD0001" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={control}
              name="productName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Product Name</FormLabel>
                  <FormControl><Input placeholder="Oak Coffee Table" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          {/* DESCRIPTION */}
          <FormField
            control={control}
            name="shortDescription"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Short Description</FormLabel>
                <FormControl><Input placeholder="Short description" {...field} /></FormControl>
              </FormItem>
            )}
          />

          <FormField
            control={control}
            name="fullDescription"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Full Description</FormLabel>
                <FormControl><Textarea rows={4} placeholder="Full description" {...field} /></FormControl>
              </FormItem>
            )}
          />

          {/* PRICE / STOCK / GST */}
          <div className="grid grid-cols-3 gap-4">
            <FormField
              control={control}
              name="mrp"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>MRP</FormLabel>
                  <FormControl><Input type="number" {...field} /></FormControl>
                </FormItem>
              )}
            />

            <FormField
              control={control}
              name="dp"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>DP</FormLabel>
                  <FormControl><Input type="number" {...field} /></FormControl>
                </FormItem>
              )}
            />

            <FormField
              control={control}
              name="stockQuantity"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Stock</FormLabel>
                  <FormControl><Input type="number" {...field} /></FormControl>
                </FormItem>
              )}
            />
          </div>

          <div className="grid grid-cols-3 gap-4">
            <FormField
              control={control}
              name="gstPercentage"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>GST %</FormLabel>
                  <FormControl><Input type="number" {...field} /></FormControl>
                </FormItem>
              )}
            />

            {/* CATEGORY */}
            <FormItem>
              <FormLabel>Category</FormLabel>
              <FormControl>
                <select {...register("categoryId", { valueAsNumber: true })} className="border p-2 w-full rounded">
                  <option value={0}>Select</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </FormControl>
            </FormItem>

            {/* SUB CATEGORY */}
            <FormItem>
              <FormLabel>Subcategory</FormLabel>
              <FormControl>
                <select
                  {...register("subCategoryId", { valueAsNumber: true })}
                  disabled={!selectedCategory || !(selectedCategory?.subcategories?.length)}
                  className="border p-2 w-full rounded"
                >
                  <option value="">Select</option>
                  {selectedCategory?.subcategories?.map((s) => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                  ))}
                </select>
              </FormControl>
            </FormItem>
          </div>

          {/* SUB SUB CATEGORY */}
          <FormItem>
            <FormLabel>Sub - Subcategory</FormLabel>
            <FormControl>
              <select
                {...register("subCategoryId2", { valueAsNumber: true })}
                disabled={!selectedSubCategory || !(selectedSubCategory?.subcategories?.length)}
                className="border p-2 w-full rounded"
              >
                <option value="">Select</option>
                {selectedSubCategory?.subcategories?.map((sc) => (
                  <option key={sc.id} value={sc.id}>{sc.name}</option>
                ))}
              </select>
            </FormControl>
          </FormItem>

          {/* BRAND */}
          <div className="grid grid-cols-3 gap-4">
            <FormField
              control={control}
              name="brandName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Brand</FormLabel>
                  <FormControl><Input {...field} value={field.value || ""} /></FormControl>
                </FormItem>
              )}
            />

            <FormField
              control={control}
              name="brandLogo"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Brand Logo URL</FormLabel>
                  <FormControl><Input placeholder="https://..." {...field} value={field.value || ""} /></FormControl>
                </FormItem>
              )}
            />

            <FormField
              control={control}
              name="productSlug"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Slug</FormLabel>
                  <FormControl><Input {...field} value={field.value || ""} /></FormControl>
                </FormItem>
              )}
            />
          </div>

          {/* IMAGES COMPONENT */}
          <ProductImage
            defaultImage={defaultImage}
            setDefaultImage={setDefaultImage}
            existingImageUrls={existingImageUrls}
            setExistingImageUrls={setExistingImageUrls}
          />

          {/* ATTRIBUTES */}
          <div>
            <h3 className="font-medium">Attributes</h3>
            {attributeFields.map((af, i) => (
              <div key={af.id} className="flex gap-2 mt-2">
                <Input {...register(`attributes.${i}.name`)} placeholder="Name" />
                <Input {...register(`attributes.${i}.value`)} placeholder="Value" />
                <Button type="button" onClick={() => removeAttribute(i)}>Remove</Button>
              </div>
            ))}
            <Button type="button" className="mt-2" onClick={() => appendAttribute({ name: "", value: "" })}>
              Add Attribute
            </Button>
          </div>

          {/* VARIANTS */}
          <div>
            <h3 className="font-medium">Variants</h3>
            {variantFields.map((vf, i) => (
              <div key={vf.id} className="flex gap-2 mt-2 flex-wrap">
                <Input {...register(`variants.${i}.sku`)} placeholder="SKU" onKeyDown={preventEnterSubmit} />
                <Input {...register(`variants.${i}.price`)} type="number" placeholder="Price" onKeyDown={preventEnterSubmit} />
                <Input {...register(`variants.${i}.stock`)} type="number" placeholder="Stock" onKeyDown={preventEnterSubmit} />
                <Input {...register(`variants.${i}.attributes.color`)} placeholder="Color" onKeyDown={preventEnterSubmit} />
                <Input {...register(`variants.${i}.attributes.material`)} placeholder="Material" onKeyDown={preventEnterSubmit} />
                <Button type="button" onClick={() => removeVariant(i)}>Remove</Button>
              </div>
            ))}
            <Button type="button" className="mt-2" onClick={addVariantRow}>
              Add Variant
            </Button>
          </div>

          <div className="flex gap-3 mt-6">
            <Button type="submit" className="bg-blue-600 text-white">{initialData ? "Update" : "Create"}</Button>
            <Button type="button" onClick={() => router.push("/products")}>Cancel</Button>
          </div>
        </form>
      </Form>
    </div>
  );
};

export default ProductForm;


