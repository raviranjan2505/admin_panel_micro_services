// src/components/products/Products.tsx
"use client";

import { useEffect, useState } from "react";
import { Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import Loader from "@/components/custom-ui/Loader";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { DataTable } from "@/components/custom-ui/DataTable";
import { ProductType } from "@/libs/types";
import { productColumns } from "@/components/products/ProductColumns";
import { getAllProducts } from "@/libs/actions/product.actions";

const Products = () => {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [products, setProducts] = useState<ProductType[]>([]);

  useEffect(() => {
    (async () => {
      const data = await getAllProducts();
      setProducts(data);
      setLoading(false);
    })();
  }, []);

  if (loading) return <Loader />;

  return (
    <div className="px-10 py-5">
      <div className="flex items-center justify-between">
        <p className="text-heading2-bold">Products</p>
        <Button className="bg-blue-1 text-[#000]" onClick={() => router.push("/products/new")}>
          <Plus className="h-4 w-4 mr-2" />
          Create Product
        </Button>
      </div>

      <Separator className="bg-grey-1 my-4" />

      <DataTable columns={ productColumns} data={products} searchKey="productName" />
    </div>
  );
};

export default Products;
