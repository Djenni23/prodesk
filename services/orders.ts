import {
  collection,
  addDoc,
  getDocs,
  doc,
  getDoc,
  updateDoc,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import { Order, OrderItem, Invoice } from "@/types";

export async function getOrders(): Promise<Order[]> {
  const snap = await getDocs(
    query(collection(db, "orders"), orderBy("createdAt", "desc"))
  );
  return snap.docs.map((d) => ({ id: d.id, ...d.data() } as Order));
}

export async function getOrder(id: string): Promise<Order | null> {
  const snap = await getDoc(doc(db, "orders", id));
  if (!snap.exists()) return null;
  return { id: snap.id, ...snap.data() } as Order;
}

/**
 * Creates an order inside a Firestore transaction:
 *  1. Verifies stock is sufficient for every item
 *  2. Deducts stock from each product
 *  3. Saves the order document
 *  4. Generates an invoice document
 */
export async function createOrder(payload: {
  customerId: string;
  customerName: string;
  items: OrderItem[];
  totalAmount: number;
  status: "pending";
}): Promise<{ orderId: string; invoiceId: string }> {
  let orderId = "";
  let invoiceId = "";

  await runTransaction(db, async (tx) => {
    // Read all product docs first (reads must precede writes in a transaction)
    const productRefs = payload.items.map((item) =>
      doc(db, "products", item.productId)
    );
    const productSnaps = await Promise.all(productRefs.map((ref) => tx.get(ref)));

    // Validate stock
    productSnaps.forEach((snap, i) => {
      if (!snap.exists()) throw new Error(`Product not found: ${payload.items[i].productId}`);
      const current = snap.data().stockQuantity as number;
      if (current < payload.items[i].quantity) {
        throw new Error(
          `Insufficient stock for "${payload.items[i].name}". Available: ${current}`
        );
      }
    });

    // Deduct stock
    productSnaps.forEach((snap, i) => {
      const current = snap.data()!.stockQuantity as number;
      tx.update(productRefs[i], {
        stockQuantity: current - payload.items[i].quantity,
      });
    });

    // Write order
    const orderRef = doc(collection(db, "orders"));
    orderId = orderRef.id;
    tx.set(orderRef, { ...payload, createdAt: serverTimestamp() });

    // Write invoice
    const invoiceRef = doc(collection(db, "invoices"));
    invoiceId = invoiceRef.id;
    const invoiceNumber = `INV-${Date.now()}`;
    tx.set(invoiceRef, {
      orderId,
      invoiceNumber,
      customerName: payload.customerName,
      totalAmount: payload.totalAmount,
      issuedAt: serverTimestamp(), // FieldValue on write, Timestamp on read
    });
  });

  return { orderId, invoiceId };
}

export async function updateOrderStatus(
  id: string,
  status: import("@/types").OrderStatus
): Promise<void> {
  await updateDoc(doc(db, "orders", id), { status });
}
