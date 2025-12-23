"use client";

import { OrderItemType } from "@/libs/types";
import { ColumnDef } from "@tanstack/react-table";
import Link from "next/link";

export const orderItemColumns: ColumnDef<OrderItemType>[] = [
  {
    accessorKey: "image",
    header: "Image",
    cell: ({ row }) => (
      <Link href={`/products/${row.original.productId}`}>
        <img
          src={row.original.image}
          className="w-16 h-16 rounded object-cover border hover:opacity-80 transition"
          alt="product"
        />
      </Link>
    ),
  },
  {
    accessorKey: "productId",
    header: "Product ID",
  },
  {
    accessorKey: "price",
    header: "Price",
    cell: ({ row }) => <>₹ {row.original.price.toLocaleString()}</>,
  },
  {
    accessorKey: "quantity",
    header: "Qty",
  },
  {
    id: "total",
    header: "Total",
    cell: ({ row }) => (
      <>₹ {(row.original.price * row.original.quantity).toLocaleString()}</>
    ),
  },
];

