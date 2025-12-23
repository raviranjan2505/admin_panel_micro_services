// "use client";

// import { useState } from "react";
// import { Trash } from "lucide-react";
// import { Button } from "../ui/button";
// import { toast } from "sonner";
// import { deleteCategory } from "@/libs/actions/categories.action";

// import {
//   AlertDialog,
//   AlertDialogAction,
//   AlertDialogCancel,
//   AlertDialogContent,
//   AlertDialogDescription,
//   AlertDialogFooter,
//   AlertDialogHeader,
//   AlertDialogTitle,
//   AlertDialogTrigger,
// } from "@/components/ui/alert-dialog";

// interface DeleteProps {
//   id: string | number;
// }

// const DeleteCategory: React.FC<DeleteProps> = ({ id }) => {
//   const [loading, setLoading] = useState(false);

//   const onDelete = async () => {
//     setLoading(true);

//     const response = await deleteCategory(id); // 👈 USE ACTION

//     if (response.success) {
//       toast.success(response.message);
//       window.location.reload(); // or Router refresh
//     } else {
//       toast.error(response.message);
//     }

//     setLoading(false);
//   };

//   return (
//     <AlertDialog>
//       <AlertDialogTrigger asChild>
//         <Button className="bg-red-500 text-white" size="sm" disabled={loading}>
//           <Trash className="h-4 w-4" />
//         </Button>
//       </AlertDialogTrigger>

//       <AlertDialogContent className="bg-white text-gray-800">
//         <AlertDialogHeader>
//           <AlertDialogTitle className="text-red-600">
//             Delete Category?
//           </AlertDialogTitle>
//           <AlertDialogDescription>
//             This action cannot be undone. This will permanently delete this category
//             including its children.
//           </AlertDialogDescription>
//         </AlertDialogHeader>

//         <AlertDialogFooter>
//           <AlertDialogCancel disabled={loading}>Cancel</AlertDialogCancel>
//           <AlertDialogAction
//             className="bg-red-600 text-white"
//             onClick={onDelete}
//             disabled={loading}
//           >
//             {loading ? "Deleting..." : "Delete"}
//           </AlertDialogAction>
//         </AlertDialogFooter>
//       </AlertDialogContent>
//     </AlertDialog>
//   );
// };

// export default DeleteCategory;


"use client";

import { useState } from "react";
import { Trash } from "lucide-react";
import { Button } from "../ui/button";
import { toast } from "sonner";
import { deleteCategory } from "@/libs/actions/categories.action";
import { deleteProduct } from "@/libs/actions/product.actions";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { deleteCustomer, deleteSeller } from "@/libs/actions/users.actions";
import { deleteCoupon } from "@/libs/actions/coupon.actions";
import { deleteBanner } from "@/libs/actions/banners.action";

interface DeleteProps {
  id: string | number;
  item: "product" | "category" | "customer" | "seller" | "coupon" | "banner";
}

const Delete: React.FC<DeleteProps> = ({ id, item }) => {
  const [loading, setLoading] = useState(false);

  const onDelete = async () => {
    setLoading(true);

    try {
      let response: { success: boolean; message: string };

      if (item === "category") {
        response = await deleteCategory(id);
      }
      else if(item ==="customer"){
        response = await deleteCustomer(id)
      }
      else if(item ==="coupon"){
        response = await deleteCoupon(id)
      }
      else if(item === "seller"){
        response = await deleteSeller(id)
      }
      else if(item === "banner"){
        response = await deleteBanner(id)
      }
      else {
        response = await deleteProduct(id);
      }

      if (response.success) {
        toast.success(response.message);
        window.location.reload(); // or router.refresh()
      } else {
        toast.error(response.message);
      }
    } catch (error: any) {
      toast.error(error.message || "Delete failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button className="bg-red-500 text-white" size="sm" disabled={loading}>
          <Trash className="h-4 w-4" />
        </Button>
      </AlertDialogTrigger>

      <AlertDialogContent className="bg-white text-gray-800">
        <AlertDialogHeader>
          <AlertDialogTitle className="text-red-600">
            Delete {item.charAt(0).toUpperCase() + item.slice(1)}?
          </AlertDialogTitle>
          <AlertDialogDescription>
            This action cannot be undone. This will permanently delete this {item}.
          </AlertDialogDescription>
        </AlertDialogHeader>

        <AlertDialogFooter>
          <AlertDialogCancel disabled={loading}>Cancel</AlertDialogCancel>
          <AlertDialogAction
            className="bg-red-600 text-white"
            onClick={onDelete}
            disabled={loading}
          >
            {loading ? "Deleting..." : "Delete"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

export default Delete;

