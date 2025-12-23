// src/components/customers/CustomerForm.tsx
"use client";

import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { updateCustomer } from "@/libs/actions/users.actions";

import { CustomerType } from "@/libs/types";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Form,
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
} from "@/components/ui/form";
import ProfileImage from "../custom-ui/ProfileImage";

const schema = z.object({
  email: z.string().email(),
  role: z.enum(["USER", "SELLER", "ADMIN"]),
  profilePicUrl: z.string().optional().nullable(),
});

type FormValues = z.infer<typeof schema>;

interface Props {
  initialData: CustomerType;
}

const CustomerForm: React.FC<Props> = ({ initialData }) => {
  const router = useRouter();
  const [profileImage, setProfileImage] = useState<File[]>([]);
  const [existingImageUrl, setExistingImageUrl] = useState(initialData?.profilePicUrl ?? "");

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      email: initialData.email,
      role: initialData.role,
      profilePicUrl: initialData.profilePicUrl ?? "",
    },
  });

  const { control, handleSubmit } = form;

  const onSubmit = async (values: FormValues) => {
    try {
      const payload: any = {
        email: values.email,
        role: values.role,
        // include profilePicUrl even if empty string to signal deletion
        profilePicUrl: existingImageUrl ?? "",
      };

      // attach image if user selected one
      if (profileImage.length > 0) {
        payload.image = profileImage[0];
      }

      const res = await updateCustomer(initialData.id, payload);

      if (res?.success) {
        toast.success("Customer updated successfully!");
        router.push("/customers");
      } else {
        toast.error(res?.message || "Update failed");
      }
    } catch (err: any) {
      console.error("Update error:", err);
      const errorMessage = err.response?.data?.message || err.message || "Update failed. Please try again.";
      toast.error(errorMessage);
    }
  };

  return (
    <div className="p-6 bg-white rounded-md shadow-sm max-w-2xl mx-auto">
      <h2 className="text-xl font-semibold mb-4">Edit Customer</h2>

      <Form {...form}>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <FormField
            control={control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Email</FormLabel>
                <FormControl>
                  <Input {...field} placeholder="Enter Email" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={control}
            name="role"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Role</FormLabel>
                <FormControl>
                  <select {...field} className="border p-2 w-full rounded text-sm">
                    <option value="USER">USER</option>
                    <option value="SELLER">SELLER</option>
                    <option value="ADMIN">ADMIN</option>
                  </select>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <ProfileImage
            profileImage={profileImage}
            setProfileImage={setProfileImage}
            existingImageUrl={existingImageUrl}
            setExistingImageUrl={setExistingImageUrl}
          />

          <div className="flex gap-3">
            <Button type="submit" className="bg-blue-600 text-white hover:bg-blue-700">
              Update Customer
            </Button>

            <Button variant="outline" type="button" onClick={() => router.push("/customers")}>
              Cancel
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
};

export default CustomerForm;
