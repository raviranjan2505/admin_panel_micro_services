"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { DataTable } from "@/components/custom-ui/DataTable";
import { categoryColumns } from "@/components/categories/CategoriesColumns";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import Loader from "@/components/custom-ui/Loader";
import { getCategories } from "@/libs/actions/categories.action";
import { CategoryType } from "@/libs/types";

const Categories = () => {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [categories, setCategories] = useState<CategoryType[]>([]);

  useEffect(() => {
    getCategories().then(data => setCategories(data)).finally(() => setLoading(false));
  }, []);

  if (loading) return <Loader />;

  return (
    <div className="px-10 py-5">
      <div className="flex justify-between items-center">
        <p className="text-heading2-bold">Categories</p>
        <Button className="bg-blue-1 text-[#ff4d2d]" onClick={() => router.push("/categories/add-new-category")}>
          <Plus className="h-4 w-4 mr-2" /> Create Categories
        </Button>
      </div>
      <Separator className="bg-grey-1 my-4" />
      <DataTable columns={categoryColumns} data={categories} searchKey="name" />
    </div>
  );
};

export default Categories;
