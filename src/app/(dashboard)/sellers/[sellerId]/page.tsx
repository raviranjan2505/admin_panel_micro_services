import SellerForm from "@/components/sellers/SellerForm";
import { getSellerById } from "@/libs/actions/server.action";

// For Next.js 15/16
interface PageProps {
  params: Promise<{ sellerId: string }>;
}

export default async function SellerDetails({ params }: PageProps) {

  const { sellerId } = await params;

  const result = await getSellerById(sellerId);

  if (!result.success || !result.data) {
    return <h1>Customer Not Found</h1>;
  }

  return <SellerForm initialData={result.data} />;
}