import BannerForm from "@/components/banners/BannerForm";
import { getBannerById } from "@/libs/actions/banners.action";

interface PageProps {
  params: Promise<{ bannerId: string }>;
}

export default async function BannerDetails({ params }: PageProps) {
  const { bannerId } = await params;

  const result = await getBannerById(bannerId);

  if (!result.success || !result.data) {
    return <h1>Banner Not Found</h1>;
  }

  return <BannerForm initialData={result.data} />;
}
