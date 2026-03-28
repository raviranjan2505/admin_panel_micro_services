// src/components/coupons/CouponForm.tsx
"use client";

import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { CouponType } from "@/libs/types";
import { createCoupon, updateCoupon } from "@/libs/actions/coupon.actions";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Form,
  FormItem,
  FormField,
  FormLabel,
  FormControl,
  FormMessage,
} from "@/components/ui/form";

const schema = z.object({
  code: z.string().min(1),
  description: z.string().min(1),
  discount: z.coerce.number(),
  type: z.enum(["percentage", "fixed"]),
  maxUsage: z.coerce.number(),
  startDate: z.string().min(1),
  endDate: z.string().min(1),
  isActive: z.boolean(),
});

type FormValues = z.infer<typeof schema>;

// Convert ISO date → datetime-local format
function toDatetimeLocal(value: string) {
  if (!value) return "";
  const date = new Date(value);
  const offset = date.getTimezoneOffset();
  const local = new Date(date.getTime() - offset * 60 * 1000);
  return local.toISOString().slice(0, 16); // "YYYY-MM-DDTHH:mm"
}

export default function CouponForm({
  initialData,
}: {
  initialData?: CouponType | null;
}) {
  const router = useRouter();

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: initialData
      ? {
          ...initialData,
          startDate: toDatetimeLocal(initialData.startDate),
          endDate: toDatetimeLocal(initialData.endDate),
        }
      : {
          code: "",
          description: "",
          discount: 0,
          type: "percentage",
          maxUsage: 1,
          startDate: "",
          endDate: "",
          isActive: true,
        },
  });

  const onSubmit = async (values: FormValues) => {
    try {
      const payload = {
        ...values,
        code: values.code.trim().toUpperCase(),
        startDate: new Date(values.startDate).toISOString(),
        endDate: new Date(values.endDate).toISOString(),
      };

      let res;

      if (initialData) {
        res = await updateCoupon(initialData.id.toString(), payload);
      } else {
        res = await createCoupon(payload);
      }

      if (res?.success) {
        toast.success("Coupon saved!");
        router.push("/coupons");
      } else {
        toast.error(res?.message || "Failed to save coupon");
      }
    } catch (err) {
      toast.error("Failed to save coupon");
    }
  };

  return (
    <div className="p-6 bg-white rounded-md shadow-sm">
      <h2 className="text-xl font-semibold mb-4">
        {initialData ? "Edit Coupon" : "Create Coupon"}
      </h2>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <FormField
            name="code"
            control={form.control}
            render={({ field }) => (
              <FormItem>
                <FormLabel>Coupon Code</FormLabel>
                <FormControl>
                  <Input {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            name="description"
            control={form.control}
            render={({ field }) => (
              <FormItem>
                <FormLabel>Description</FormLabel>
                <FormControl>
                  <Input {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <div className="grid grid-cols-3 gap-3">
            <FormField
              name="discount"
              control={form.control}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Discount</FormLabel>
                  <FormControl>
                    <Input type="number" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              name="type"
              control={form.control}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Type</FormLabel>
                  <FormControl>
                    <select {...field} className="border p-2 rounded">
                      <option value="percentage">Percentage</option>
                      <option value="fixed">Fixed Amount</option>
                    </select>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              name="maxUsage"
              control={form.control}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Max Usage</FormLabel>
                  <FormControl>
                    <Input type="number" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <FormField
              name="startDate"
              control={form.control}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Start Date</FormLabel>
                  <FormControl>
                    <Input type="datetime-local" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              name="endDate"
              control={form.control}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>End Date</FormLabel>
                  <FormControl>
                    <Input type="datetime-local" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <FormField
            name="isActive"
            control={form.control}
            render={({ field }) => (
              <FormItem className="flex items-center gap-2">
                <FormLabel>Active?</FormLabel>
                <input
                  type="checkbox"
                  checked={field.value}
                  onChange={(e) => field.onChange(e.target.checked)}
                />
              </FormItem>
            )}
          />

          <Button type="submit">Save</Button>
        </form>
      </Form>
    </div>
  );
}
