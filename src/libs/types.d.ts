// ============================
// 🏷 COLLECTION TYPE
// ============================
export type CollectionType = {
  _id: string;
  title: string;
};

// ============================
// 🏷 CATEGORY TYPE
// ============================
export type CategoryType = {
  id: number;
  name: string;
  slug: string;
  image: string;
  imagePublicId: string;
  active: boolean;
  imageHash: string;
  parentId: number | null;
  subcategories?: CategoryType[];
};

export type CategoriesApiResponse = {
  success: boolean;
  data: CategoryType[];
};

// ============================
// 🏷 BRAND TYPE
// ============================
export type BrandType = {
  id: number;
  name: string;
  logo?: string; // optional because some APIs don't return logo
};

// ============================
// 🏷 PRODUCT IMAGE TYPE
// ============================
export type ProductImage = {
  id: number;
  productId: number;
  url: string;
  isDefault: boolean;
  hash: string | null;
  publicId: string | null;
};

// ============================
// 🏷 PRODUCT ATTRIBUTE TYPE
// ============================
export type ProductAttribute = {
  id: number;
  productId: number;
  attributeId: number;
  value: string;
  attribute?: {
    id: number;
    name: string;
  };
};

// ============================
// 🏷 PRODUCT VARIANT TYPE
// ============================
export type ProductVariant = {
  id: number;
  productId: number;
  sku: string;
  price: number;
  stock: number;
  attributes: Record<string, string>; // Example: { material: "Steel", color: "Black" }
};

// ============================
// 🏷 MAIN PRODUCT TYPE
// ============================
export type ProductType = {
  id: number;
  productCode: string;
  productName: string;
  shortDescription: string;
  fullDescription?: string; // Optional for update API
  gstPercentage: number;

  categoryId: number;
  subCategoryId?: number;
  subCategoryId2?: number;

  brandId: number;

  mrp: number;
  dp: number;
  stockQuantity: number;
  productSlug: string;
  defaultImage?: string; // Optional while creating

  // Optional relationships
  brand?: BrandType;
  category?: CategoryType;
  attributes?: ProductAttribute[];
  variants?: ProductVariant[];
  images?: ProductImage[];
};

// ============================
// 🏷 API RESPONSES
// ============================
export type ProductsApiResponse = {
  success: boolean;
  data: ProductType[];
};

export type ProductApiResponse = {
  success: boolean;
  data: ProductType;
};


export type ProductDetailsApiResponse = {
  success: boolean;
  data: ProductType;
};

export interface CustomerType {
  id: number;
  email: string;
  role: "USER" | "SELLER" | "ADMIN";
  profilePicUrl?: string | null;
}

export interface OrderItemType {
  id: number;
  orderId: number;
  productId: string;
  name: string | null;
  image: string;
  price: number;
  quantity: number;
}

export type OrderStatusType =
  | "PENDING"
  | "CREATED"
  | "PAID"
  | "FULFILLED"
  | "CANCELLED"
  | "REFUNDED";

export interface OrderType {
  id: number;
  userId: number;
  subtotal: number;
  discount: number;
  totalAmount: number;
  couponCode: string | null;
  status: OrderStatusType;
  paymentId: string | null;
  createdAt: string;
  updatedAt: string;
  items: OrderItemType[];
}

export interface UpdateOrderStatusPayload {
  status: OrderStatusType;
}

export interface CouponType {
  id: number;
  code: string;
  description: string;
  discount: number;
  type: "percentage" | "fixed";
  maxUsage: number;
  usedCount: number;
  startDate: string;
  endDate: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface BannerType {
  id: number;
  title: string;
  image?: string | null;
  imagePublicId?: string | null;
  categoryId: number;
  category?: CategoryType;
  createdAt: string;
  updatedAt: string;
}
