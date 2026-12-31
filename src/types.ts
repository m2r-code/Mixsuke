export type MenuCategory = 'semua' | 'jasuke' | 'ketan' | 'paket' | 'minuman';

export interface FlavorOption {
  id: string;
  name: string;
  extraPrice: number;
  description: string;
}

export interface SweetnessOption {
  id: string;
  name: string;
  extraPrice: number;
}

export interface Product {
  id: string;
  name: string;
  subtitle?: string;
  category: Exclude<MenuCategory, 'semua'>;
  categoryLabel: string;
  price: number;
  originalPrice?: number;
  image: string;
  imageClassName?: string;
  description: string;
  portionInfo: string;
  ingredients: string[];
  flavors: FlavorOption[];
  sweetnessOptions: SweetnessOption[];
  isBestSeller?: boolean;
  isPaketHemat?: boolean;
}

export interface CartItem {
  cartKey: string;
  productId: string;
  productName: string;
  productImage: string;
  variantId: string;
  variantName: string;
  sweetnessId: string;
  sweetnessName: string;
  note: string;
  quantity: number;
  unitPrice: number;
}

export type OrderStatus = 'pending' | 'processing' | 'completed' | 'cancelled';
export type DeliveryType = 'pickup' | 'delivery';
export type PaymentMethod = 'dana' | 'cash';

export interface OrderItemRecord {
  productId: string;
  productName: string;
  variantName: string;
  sweetness: string;
  note?: string;
  quantity: number;
  unitPrice: number;
  subtotal: number;
}

export interface OrderRecord {
  id: string;
  orderCode: string;
  ownerId: string;
  customerName: string;
  customerPhone: string;
  deliveryType: DeliveryType;
  deliveryAddress: string;
  paymentMethod: PaymentMethod;
  danaNumber: string;
  status: OrderStatus;
  note: string;
  items: OrderItemRecord[];
  itemCount: number;
  totalAmount: number;
  createdAtMs: number;
  updatedAtMs: number;
  source: 'cloud' | 'local';
}

export type ActiveTab = 'menu' | 'keranjang' | 'riwayat' | 'outlet';
