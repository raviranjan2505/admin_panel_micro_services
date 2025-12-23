
"use client"
import { useEffect, useState } from "react";
import { DataTable } from "@/components/custom-ui/DataTable";
import { sellerColumns } from "@/components/sellers/SellerColumns";
import { Separator } from '@/components/ui/separator';
import Loader from "@/components/custom-ui/Loader";
import { getAllSeller } from "@/libs/actions/users.actions";
import { CustomerType } from "@/libs/types";

export default function SellerPage() {
  const [loading, setLoading] = useState(true);
  const [sellers, setSellers] = useState<CustomerType[]>([]);

  useEffect(() => {
    getAllSeller()
      .then((data) => setSellers(data))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Loader />;

  return (
    <div className="px-10 py-5">
      <p className="text-heading2-bold">Sellers</p>
      <Separator className="bg-grey-1 my-5" />

      <DataTable columns={sellerColumns} data={sellers} searchKey="email" />
    </div>
  );
}
