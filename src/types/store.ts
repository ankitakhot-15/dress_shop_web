export type ProductCategory =
  | 'anarkali-dresses'
  | 'kalamkari-suits'
  | 'kurta-sets'
  | 'midi-maxi'
  | 'lehenga-dresses'
  | 'dress-materials';

export type OccasionTag = 'everyday' | 'office' | 'festive' | 'wedding';

export type PriceBand = 'all' | 'under-499' | 'under-999' | 'under-1999' | '2000-plus';

export interface Product {
  id: string;
  slug: string;
  name: string;
  category: ProductCategory;
  categoryLabel: string;
  subCategory: string;
  craftOrigin: string;
  price: number;
  compareAtPrice?: number;
  freeShipping: boolean;
  isNew?: boolean;
  collections: Array<'new-arrivals' | 'best-sellers' | 'trending'>;
  occasions: OccasionTag[];
  image: string;
  fabric: string;
  lengthOrFit: string;
  care: string;
  description: string;
  sizes: string[];
  rating: number;
  reviewCount: number;
  inStock: boolean;
}

export interface CartItem {
  productId: string;
  slug: string;
  name: string;
  categoryLabel: string;
  price: number;
  image: string;
  size: string;
  quantity: number;
}

export interface ReviewItem {
  id: string;
  author: string;
  city: string;
  rating: number;
  purchasedItem: string;
  comment: string;
  date: string;
}

export type PaymentPreference = 'upi' | 'card' | 'prepaid' | 'cod';

export interface OrderInput {
  customerName: string;
  phone: string;
  email: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  paymentMethod: PaymentPreference;
  items: Array<{
    productId: string;
    size: string;
    quantity: number;
  }>;
}

export interface OrderReceipt {
  orderId: string;
  transactionId?: string;
  paymentStatus?: 'Captured' | 'COD Scheduled';
  paymentReference?: string;
  paymentChannelLabel?: string;
  status: string;
  createdAt: string;
  estimatedDelivery: string;
  customerName: string;
  phone: string;
  email: string;
  shippingAddress: string;
  paymentMethod: PaymentPreference;
  subtotal: number;
  discount: number;
  shippingFee: number;
  total: number;
  items: Array<{
    productId: string;
    name: string;
    size: string;
    quantity: number;
    unitPrice: number;
    lineTotal: number;
  }>;
}

export interface TransactionRecord {
  transactionId: string;
  orderId: string;
  customerName: string;
  paymentMethod: PaymentPreference;
  paymentChannelLabel?: string;
  amount: number;
  status: 'Captured' | 'COD Scheduled';
  referenceCode: string;
  createdAt: string;
}

export interface CloudinaryImageAsset {
  publicId: string;
  url: string;
  createdAt: string;
  width?: number;
  height?: number;
  format?: string;
}

export interface QuoteInput {
  name: string;
  businessOrEvent: string;
  phone: string;
  email: string;
  categoryInterest: string;
  quantityEstimate: string;
  gstRequired: boolean;
  notes: string;
}
