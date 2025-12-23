import CategoryBuilder from "@/components/categories/CategoryBuilder";
import { getCategoryById } from "@/libs/actions/categories.action";


interface Props {
  params: { categoryId: string };
}

export default async function CategoryDetails(props: Props) {
  // Unwrap params
  const { categoryId } = await props.params;

  const result = await getCategoryById(categoryId);

  if (!result.success || !result.data) {
    return <h1>Category Not Found</h1>;
  }

  return <CategoryBuilder initialData={result.data} />;
}
