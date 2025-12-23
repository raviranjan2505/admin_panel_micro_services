"use client";
import { CustomerType } from "@/libs/types";
import { ColumnDef } from "@tanstack/react-table";
import Link from "next/link";
import Delete from "../custom-ui/Delete";

export const customerColumns: ColumnDef<CustomerType>[] = [
  {
    accessorKey: "id",
    header: "Customer",
    cell: ({ row }) => (
      <Link href={`/customers/${row.original.id}`} className="hover:underline">
        <div className="flex items-center gap-3">
          <img
            src={row.original.profilePicUrl ?? "/placeholder.png"}
            alt={row.original.email}
            className="w-10 h-10 object-cover rounded"
          />
          <div>
            <div className="font-medium">{row.original.email}</div>
            <div className="text-xs text-muted-foreground">
              ID: {row.original.id}
            </div>
          </div>
        </div>
      </Link>
    ),
  },

  {
    accessorKey: "role",
    header: "Role",
  },

  {
    accessorKey: "email",
    header: "Email",
  },

  {
    id: "actions",
    header: "Actions",
    cell: ({ row }) => <Delete item="customer" id={row.original.id} />,
  },
];
