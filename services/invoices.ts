import {
  collection,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  where,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import { Invoice } from "@/types";

export async function getInvoices(): Promise<Invoice[]> {
  const snap = await getDocs(
    query(collection(db, "invoices"), orderBy("issuedAt", "desc"))
  );
  return snap.docs.map((d) => ({ id: d.id, ...d.data() } as Invoice));
}

export async function getInvoice(id: string): Promise<Invoice | null> {
  const snap = await getDoc(doc(db, "invoices", id));
  if (!snap.exists()) return null;
  return { id: snap.id, ...snap.data() } as Invoice;
}

export async function getInvoiceByOrderId(orderId: string): Promise<Invoice | null> {
  const snap = await getDocs(
    query(collection(db, "invoices"), where("orderId", "==", orderId))
  );
  if (snap.empty) return null;
  const d = snap.docs[0];
  return { id: d.id, ...d.data() } as Invoice;
}
