import {
  Bell,
  LayoutDashboard,
  PackageSearch,
  Shapes,
  ShoppingBag,
  Tag,
  Truck,
  UsersRound,
} from "lucide-react";

export const navLinks = [
  {
    url: "/",
    icon: <LayoutDashboard />,
    label: "Dashboard",
  },
 {
    url: "/banners",
    icon: <Shapes />,
    label: "Banners",
  },

  {
    url: "/categories",
    icon: <Shapes />,
    label: "Categories",
  },
  {
    url: "/products",
    icon: <Tag />,
    label: "Products",
  },
  {
    url: "/orders",
    icon: <ShoppingBag />,
    label: "Orders",
  },
  {
    url: "/notifications",
    icon: <Bell />,
    label: "Notifications",
  },
  {
    url: "/inventory",
    icon: <PackageSearch />,
    label: "Inventory",
  },
  {
    url: "/shipping",
    icon: <Truck />,
    label: "Shipping",
  },
  {
    url: "/customers",
    icon: <UsersRound />,
    label: "Customers",
  },
  {
    url: "/sellers",
    icon: <UsersRound />,
    label: "Sellers",
  },
  {
    url: "/coupons",
    icon: <UsersRound />,
    label: "Coupon",
  },
];
