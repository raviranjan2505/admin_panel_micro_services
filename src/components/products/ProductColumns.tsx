
"use client";

import { ColumnDef } from "@tanstack/react-table";
import Link from "next/link";
import Delete from "../custom-ui/Delete";
import { ProductType } from "@/libs/types";

export const productColumns: ColumnDef<ProductType>[] = [
  {
    accessorKey: "productName",
    header: "Product",
    cell: ({ row }) => (
      <Link href={`/products/${row.original.id}`} className="hover:underline">
        <div className="flex items-center gap-3">
          <img
            src={row.original.defaultImage}
            alt={row.original.productName}
            className="w-10 h-10 object-cover rounded"
          />
          <div>
            <div className="font-medium">{row.original.productName}</div>
            <div className="text-xs text-muted-foreground">{row.original.productCode}</div>
          </div>
        </div>
      </Link>
    ),
  },
  {
    accessorKey: "category.name",
    header: "Category",
    cell: ({ row }) => row.original.category?.name ?? "-",
  },
  {
    accessorKey: "brand.name",
    header: "Brand",
    cell: ({ row }) => row.original.brand?.name ?? "-",
  },
  {
    accessorKey: "mrp",
    header: "MRP (₹)",
    cell: ({ row }) => row.original.mrp?.toString() ?? "-",
  },
  {
    accessorKey: "dp",
    header: "DP (₹)",
    cell: ({ row }) => row.original.dp?.toString() ?? "-",
  },
  {
    accessorKey: "stockQuantity",
    header: "Stock",
    cell: ({ row }) => row.original.stockQuantity?.toString() ?? "-",
  },
  {
    id: "actions",
    header: "Actions",
    cell: ({ row }) => <Delete item="product" id={row.original.id.toString()} />,
  },
];
