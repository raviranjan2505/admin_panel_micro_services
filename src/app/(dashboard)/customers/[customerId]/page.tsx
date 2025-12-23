import CustomerForm from "@/components/customers/CustomerForm";
import { getCustomerById } from "@/libs/actions/server.action";

// For Next.js 15/16
interface PageProps {
  params: Promise<{ customerId: string }>;
}

export default async function CustomerDetails({ params }: PageProps) {
  // ✅ Await the params Promise
  const { customerId } = await params;

  const result = await getCustomerById(customerId);

  if (!result.success || !result.data) {
    return <h1>Customer Not Found</h1>;
  }

  return <CustomerForm initialData={result.data} />;
}