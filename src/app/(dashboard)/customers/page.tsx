"use client"
import { useEffect, useState } from "react";
import { DataTable } from "@/components/custom-ui/DataTable";
import { customerColumns } from "@/components/customers/CustomerColumns";
import { Separator } from '@/components/ui/separator';
import Loader from "@/components/custom-ui/Loader";
import { getAllCustomer } from "@/libs/actions/users.actions";
import { CustomerType } from "@/libs/types";

export default function CustomersPage() {
  const [loading, setLoading] = useState(true);
  const [customers, setCustomers] = useState<CustomerType[]>([]);

  useEffect(() => {
    getAllCustomer()
      .then((data) => setCustomers(data))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Loader />;

  return (
    <div className="px-10 py-5">
      <p className="text-heading2-bold">Customers</p>
      <Separator className="bg-grey-1 my-5" />

      <DataTable columns={customerColumns} data={customers} searchKey="email" />
    </div>
  );
}
