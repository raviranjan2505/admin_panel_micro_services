"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { DataTable } from "@/components/custom-ui/DataTable";
import { bannerColumns } from "@/components/banners/BannerColumns";
import { getBanners } from "@/libs/actions/banners.action";
import { BannerType } from "@/libs/types";
import Loader from "@/components/custom-ui/Loader";
import { Plus } from "lucide-react";

export default function BannersPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [banners, setBanners] = useState<BannerType[]>([]);

  useEffect(() => {
    getBanners().then(setBanners).finally(() => setLoading(false));
  }, []);

  if (loading) return <Loader />;

  return (
    <div className="px-10 py-5">
      <div className="flex justify-between items-center">
        <p className="text-heading2-bold">Banners</p>
        <Button onClick={() => router.push("/banners/add-new-banner")}>
          <Plus className="w-4 h-4 mr-2" /> Create Banner
        </Button>
      </div>

      <Separator className="my-4" />

      <DataTable columns={bannerColumns} data={banners} searchKey="title" />
    </div>
  );
}
