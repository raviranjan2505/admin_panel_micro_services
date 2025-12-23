
"use client"
import { useEffect, useState } from "react";
import { DataTable } from "@/components/custom-ui/DataTable";
import { orderColumns } from "@/components/orders/OrderColumns";
import { Separator } from '@/components/ui/separator';
import Loader from "@/components/custom-ui/Loader";
import { getAllOrderList } from "@/libs/actions/orders.actions";
import { OrderType } from "@/libs/types";

export default function ordersPage() {
  const [loading, setLoading] = useState(true);
  const [orders, setOrders] = useState<OrderType[]>([]);

  useEffect(() => {
    getAllOrderList()
      .then((data) => setOrders(data))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Loader />;

  return (
    <div className="px-10 py-5">
      <p className="text-heading2-bold">Orders</p>
      <Separator className="bg-grey-1 my-5" />

      <DataTable columns={orderColumns} data={orders} searchKey="id" />
    </div>
  );
}
