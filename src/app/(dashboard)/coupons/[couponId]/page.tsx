// src/app/coupons/[couponId]/page.tsx
import CouponForm from "@/components/coupons/CouponForm";
import { getCouponById } from "@/libs/actions/server.action";

export default async function CouponDetailsPage({ params }: any) {
  const { couponId } = await params;
  

  const coupon = await getCouponById(couponId);

  if (!coupon) return <h1>Coupon Not Found</h1>;

  return <CouponForm initialData={coupon} />;
}
