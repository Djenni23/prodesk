import { Timestamp } from "firebase/firestore";

export interface Customer {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  address: string;
  createdAt: Timestamp;
}

export interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  stockQuantity: number;
  description: string;
  createdAt: Timestamp;
}

export interface OrderItem {
  productId: string;
  name: string;
  quantity: number;
  unitPrice: number;
  subtotal: number;
}

export type OrderStatus = "pending" | "confirmed" | "shipped" | "delivered" | "cancelled";

export interface Order {
  id: string;
  customerId: string;
  customerName: string;
  items: OrderItem[];
  totalAmount: number;
  status: OrderStatus;
  createdAt: Timestamp;
}

export interface Invoice {
  id: string;
  orderId: string;
  invoiceNumber: string;
  customerName: string;
  totalAmount: number;
  issuedAt: Timestamp;
}
