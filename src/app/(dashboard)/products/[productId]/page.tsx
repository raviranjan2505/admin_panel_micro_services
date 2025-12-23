// src/app/products/[productId]/page.tsx
import ProductForm from "@/components/products/ProductForm";
import { getProductById } from "@/libs/actions/product.actions";
import { ProductType } from "@/libs/types";

interface Props {
  params: { productId: string };
}

export default async function ProductDetailsPage(props: Props) {
  // Unwrap params
  const { productId } = await props.params;

  // Fetch product from API
  const result = await getProductById(productId);

  if (!result || !result.id) {
    return <h1>Product Not Found</h1>;
  }

  return <ProductForm initialData={result} />;
}
