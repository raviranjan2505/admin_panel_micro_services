"use client";

import { ColumnDef } from "@tanstack/react-table";
import Link from "next/link";
import Delete from "../custom-ui/Delete";
import { CategoryType } from "@/libs/types";

export const categoryColumns: ColumnDef<CategoryType>[] = [
  {
    accessorKey: "name",
    header: "Category",
    cell: ({ row }) => (
      <Link href={`/categories/${row.original.id}`} className="hover:underline">
        <div className="flex items-center gap-3">
          <img
            src={row.original.image ?? "/placeholder.png"} // fallback image
            alt={row.original.name}
            className="w-10 h-10 object-cover rounded"
          />
          <div>
            <div className="font-medium">{row.original.name}</div>
            <div className="text-xs text-muted-foreground">
              Slug: {row.original.slug ?? "-"}
            </div>
          </div>
        </div>
      </Link>
    ),
  },
  {
    accessorKey: "parentId",
    header: "Parent ID",
    cell: ({ getValue }) => getValue() ?? "None",
  },
  {
    accessorKey: "active",
    header: "Active",
    cell: ({ getValue }) => (getValue() ? "Yes" : "No"),
  },
  {
    id: "actions",
    header: "Actions",
    cell: ({ row }) => <Delete item="category" id={row.original.id} />,
  },
];


