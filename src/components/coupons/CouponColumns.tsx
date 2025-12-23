// // src/components/coupons/CouponColumns.tsx
// "use client";

// import { ColumnDef } from "@tanstack/react-table";
// import { CouponType } from "@/libs/types";
// import Link from "next/link";
// import Delete from "../custom-ui/Delete";

// export const couponColumns: ColumnDef<CouponType>[] = [
//   {
//     accessorKey: "code",
//     header: "Code",
//     cell: ({ row }) => (
//       <Link href={`/coupons/${row.original.code}`} className="font-medium hover:underline">
//         {row.original.code}
//       </Link>
//     ),
//   },
//   {
//     accessorKey: "discount",
//     header: "Discount",
//     cell: ({ row }) =>
//       row.original.type === "percentage"
//         ? `${row.original.discount}%`
//         : `₹${row.original.discount}`,
//   },
//   {
//     accessorKey: "maxUsage",
//     header: "Max Usage",
//   },
//   {
//     accessorKey: "usedCount",
//     header: "Used",
//   },
//   {
//     accessorKey: "isActive",
//     header: "Active",
//     cell: ({ row }) => (row.original.isActive ? "Yes" : "No"),
//   },
//   {
//     id: "actions",
//     header: "Actions",
//     cell: ({ row }) => <Delete item="coupon" id={row.original.id.toString()} />,
//   },
// ];


"use client";

import { ColumnDef } from "@tanstack/react-table";
import { CouponType } from "@/libs/types";
import Link from "next/link";
import Delete from "../custom-ui/Delete";

export const couponColumns: ColumnDef<CouponType>[] = [
  {
    accessorKey: "code",
    header: "Code",
    cell: ({ row }) => (
      <Link
        href={`/coupons/${row.original.code}`} // use ID for correct routing
        className="font-medium hover:underline"
      >
        {row.original.code}
      </Link>
    ),
  },

  {
    accessorKey: "discount",
    header: "Discount",
    cell: ({ row }) =>
      row.original.type === "percentage"
        ? `${row.original.discount}%`
        : `₹${row.original.discount}`,
  },

  {
    accessorKey: "maxUsage",
    header: "Max Usage",
  },

  {
    accessorKey: "usedCount",
    header: "Used",
  },

  {
    accessorKey: "startDate",
    header: "Start Date",
    cell: ({ row }) => {
      const date = new Date(row.original.startDate);
      return date.toLocaleDateString("en-IN", {
        year: "numeric",
        month: "short",
        day: "numeric",
      });
    },
  },

  {
    accessorKey: "endDate",
    header: "Expiry Date",
    cell: ({ row }) => {
      const date = new Date(row.original.endDate);
      return date.toLocaleDateString("en-IN", {
        year: "numeric",
        month: "short",
        day: "numeric",
      });
    },
  },

  {
    accessorKey: "isActive",
    header: "Active",
    cell: ({ row }) => (row.original.isActive ? "Yes" : "No"),
  },

  {
    id: "actions",
    header: "Actions",
    cell: ({ row }) => <Delete item="coupon" id={row.original.id.toString()} />,
  },
];
