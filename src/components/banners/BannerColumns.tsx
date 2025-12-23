// "use client";

// import { ColumnDef } from "@tanstack/react-table";
// import { BannerType } from "@/libs/types";
// import Link from "next/link";
// import Delete from "../custom-ui/Delete";

// export const bannerColumns: ColumnDef<BannerType>[] = [
//   {
//     accessorKey: "title",
//     header: "Title",
//   },

//   {
//     accessorKey: "image",
//     header: "Image",
//     cell: ({ row }) =>
//       row.original.image ? (
//         <img src={row.original.image} className="w-16 h-16 rounded" />
//       ) : (
//         "No Image"
//       ),
//   },

//   {
//     accessorKey: "categoryId",
//     header: "Category ID",
//   },

//   {
//     id: "actions",
//     header: "Actions",
//     cell: ({ row }) => (
//       <Delete item="banner" id={row.original.id.toString()} />
//     ),
//   },
// ];


"use client";

import { ColumnDef } from "@tanstack/react-table";
import { BannerType } from "@/libs/types";
import Link from "next/link";
import Delete from "../custom-ui/Delete";

export const bannerColumns: ColumnDef<BannerType>[] = [
  {
    accessorKey: "title",
    header: "Banner",
    cell: ({ row }) => (
      <Link
        href={`/banners/${row.original.id}`}
        className="hover:underline"
      >
        <div className="flex items-center gap-3">
          {/* Image */}
          <img
            src={row.original.image || "/placeholder.png"}
            alt={row.original.title}
            className="w-12 h-12 object-cover rounded"
          />

          {/* Text */}
          <div>
            <div className="font-medium">{row.original.title}</div>
            <div className="text-xs text-muted-foreground">
              Category: {row.original.category?.name || row.original.categoryId}
            </div>
          </div>
        </div>
      </Link>
    ),
  },

  {
    accessorKey: "categoryId",
    header: "Category",
    cell: ({ row }) => row.original.category?.name || row.original.categoryId,
  },

  {
    id: "actions",
    header: "Actions",
    cell: ({ row }) => (
      <Delete item="banner" id={row.original.id.toString()} />
    ),
  },
];
