// src/app/coupons/page.tsx
"use client";

import { useEffect, useState } from "react";
import { DataTable } from "@/components/custom-ui/DataTable";
import { couponColumns } from "@/components/coupons/CouponColumns";
import Loader from "@/components/custom-ui/Loader";
import { getAllCoupons } from "@/libs/actions/coupon.actions";
import { CouponType } from "@/libs/types";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function CouponPage() {
  const [loading, setLoading] = useState(true);
  const [coupons, setCoupons] = useState<CouponType[]>([]);

  useEffect(() => {
    getAllCoupons()
      .then(setCoupons)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Loader />;

  return (
    <div className="px-10 py-5">
      <div className="flex justify-between items-center mb-5">
        <h1 className="text-heading2-bold">Coupons</h1>
        <Link href="/coupons/create-new-coupon">
          <Button>Create Coupon</Button>
        </Link>
      </div>

      <DataTable columns={couponColumns} data={coupons} searchKey="code" />
    </div>
  );
}
