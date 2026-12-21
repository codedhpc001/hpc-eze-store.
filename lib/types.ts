export interface Product {
  id: string;
  slug: string;
  title: string;
  category: 'Templates' | 'E-Books' | 'UI Kits' | 'Dev Tools';
  priceCents: number;
  description: string;
  features: string[];
  fileName: string;
  fileSize: string;
  badge?: string;
}

export interface OrderItem {
  productId: string;
  title: string;
  unitPriceCents: number;
  quantity: number;
  fileName: string;
}

export interface Order {
  id: string;
  customerEmail: string;
  customerName: string;
  status: 'PAID' | 'FAILED';
  paymentMethod: 'MOCK_CARD' | 'MOCK_TRANSFER';
  reference: string;
  totalCents: number;
  items: OrderItem[];
  createdAt: string;
}

export interface Database {
  products: Product[];
  orders: Order[];
}