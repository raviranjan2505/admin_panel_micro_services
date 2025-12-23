"use client";

import { OrderType } from "@/libs/types";
import { ColumnDef } from "@tanstack/react-table";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";

export const orderColumns: ColumnDef<OrderType>[] = [
  {
    accessorKey: "id",
    header: "Order ID",
    cell: ({ row }) => (
      <Link
        href={`/orders/${row.original.id}`}
        className="font-medium hover:underline"
      >
        #{row.original.id}
      </Link>
    ),
  },

  {
    accessorKey: "userId",
    header: "User ID",
  },

  {
    accessorKey: "totalAmount",
    header: "Total",
    cell: ({ row }) => (
      <span>₹ {row.original.totalAmount.toLocaleString()}</span>
    ),
  },

  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => {
      const status = row.original.status;

      const color =
        status === "PAID"
          ? "bg-green-500"
          : status === "PENDING"
          ? "bg-yellow-500"
          : "bg-red-500";

      return (
        <Badge className={`${color} text-white px-3 py-1 rounded`}>
          {status}
        </Badge>
      );
    },
  },

  {
    accessorKey: "createdAt",
    header: "Date",
    cell: ({ row }) => {
      const date = new Date(row.original.createdAt);
      return date.toLocaleDateString();
    },
  },

  {
    id: "actions",
    header: "Actions",
    cell: ({ row }) => (
      <Link
        href={`/orders/${row.original.id}`}
        className="text-blue-600 hover:underline"
      >
        View
      </Link>
    ),
  },
];
