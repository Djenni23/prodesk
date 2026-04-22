"use client";

import { useState } from "react";
import { Loader2, DatabaseZap, CheckCircle2 } from "lucide-react";
import { addCustomer } from "@/services/customers";
import { addProduct } from "@/services/products";
import { createOrder } from "@/services/orders";
import { getCustomers } from "@/services/customers";
import { getProducts } from "@/services/products";

const FAKE_CUSTOMERS = [
  { fullName: "Alice Martin", email: "alice.martin@example.com", phone: "+1 555 101 0001", address: "12 Oak Street, New York, NY" },
  { fullName: "Bob Johnson", email: "bob.johnson@example.com", phone: "+1 555 101 0002", address: "45 Pine Ave, Los Angeles, CA" },
  { fullName: "Claire Dupont", email: "claire.dupont@example.com", phone: "+1 555 101 0003", address: "8 Maple Blvd, Chicago, IL" },
  { fullName: "David Lee", email: "david.lee@example.com", phone: "+1 555 101 0004", address: "99 Birch Rd, Houston, TX" },
  { fullName: "Emma Wilson", email: "emma.wilson@example.com", phone: "+1 555 101 0005", address: "3 Cedar Lane, Phoenix, AZ" },
];

const FAKE_PRODUCTS = [
  { name: "Running Shoes", category: "Footwear", price: 89.99, stockQuantity: 50, description: "Lightweight running shoes for all terrains." },
  { name: "Wireless Headphones", category: "Electronics", price: 149.99, stockQuantity: 30, description: "Noise-cancelling over-ear headphones." },
  { name: "Yoga Mat", category: "Sports", price: 34.99, stockQuantity: 4, description: "Non-slip, extra thick yoga mat." },
  { name: "Office Chair", category: "Furniture", price: 299.99, stockQuantity: 12, description: "Ergonomic mesh office chair with lumbar support." },
  { name: "Stainless Water Bottle", category: "Lifestyle", price: 24.99, stockQuantity: 80, description: "Insulated 750ml water bottle." },
  { name: "Mechanical Keyboard", category: "Electronics", price: 119.99, stockQuantity: 3, description: "Compact TKL mechanical keyboard, blue switches." },
  { name: "Desk Lamp", category: "Furniture", price: 44.99, stockQuantity: 20, description: "LED desk lamp with adjustable brightness." },
  { name: "Protein Powder", category: "Nutrition", price: 59.99, stockQuantity: 5, description: "Vanilla whey protein, 2kg bag." },
];

type Step = { label: string; done: boolean };

export default function SeedPage() {
  const [steps, setSteps] = useState<Step[]>([]);
  const [running, setRunning] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");

  function addStep(label: string) {
    setSteps((prev) => [...prev, { label, done: false }]);
  }

  function completeLastStep() {
    setSteps((prev) =>
      prev.map((s, i) => (i === prev.length - 1 ? { ...s, done: true } : s))
    );
  }

  async function seed() {
    setRunning(true);
    setDone(false);
    setSteps([]);
    setError("");

    try {
      // 1. Customers
      addStep("Creating 5 customers…");
      await Promise.all(FAKE_CUSTOMERS.map((c) => addCustomer(c)));
      completeLastStep();

      // 2. Products
      addStep("Creating 8 products…");
      await Promise.all(FAKE_PRODUCTS.map((p) => addProduct(p)));
      completeLastStep();

      // 3. Fetch what was just created so we have real IDs
      addStep("Fetching inserted records…");
      const [customers, products] = await Promise.all([getCustomers(), getProducts()]);
      completeLastStep();

      // Helper to find product by name
      const byName = (name: string) => products.find((p) => p.name === name)!;

      // 4. Orders (transaction handles stock deduction + invoice creation)
      const orderDefs = [
        {
          customer: customers[0], // Alice
          items: [
            { product: byName("Running Shoes"), quantity: 2 },
            { product: byName("Stainless Water Bottle"), quantity: 3 },
          ],
        },
        {
          customer: customers[1], // Bob
          items: [
            { product: byName("Wireless Headphones"), quantity: 1 },
            { product: byName("Desk Lamp"), quantity: 2 },
          ],
        },
        {
          customer: customers[2], // Claire
          items: [
            { product: byName("Office Chair"), quantity: 1 },
            { product: byName("Mechanical Keyboard"), quantity: 1 },
          ],
        },
        {
          customer: customers[3], // David
          items: [
            { product: byName("Protein Powder"), quantity: 2 },
            { product: byName("Yoga Mat"), quantity: 1 },
          ],
        },
      ];

      for (const def of orderDefs) {
        addStep(`Creating order for ${def.customer.fullName}…`);
        const orderItems = def.items.map((i) => ({
          productId: i.product.id,
          name: i.product.name,
          quantity: i.quantity,
          unitPrice: i.product.price,
          subtotal: i.product.price * i.quantity,
        }));
        const totalAmount = orderItems.reduce((s, i) => s + i.subtotal, 0);
        await createOrder({
          customerId: def.customer.id,
          customerName: def.customer.fullName,
          items: orderItems,
          totalAmount,
          status: "pending",
        });
        completeLastStep();
      }

      setDone(true);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Seeding failed.");
    } finally {
      setRunning(false);
    }
  }

  return (
    <div className="max-w-lg mx-auto mt-10">
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="bg-indigo-50 p-2.5 rounded-xl">
            <DatabaseZap size={20} className="text-indigo-600" />
          </div>
          <h1 className="text-xl font-bold text-slate-800">Seed Database</h1>
        </div>
        <p className="text-sm text-slate-500 mb-6">
          Populates Firestore with 5 customers, 8 products, 4 orders, and 4
          auto-generated invoices. Run this only once.
        </p>

        {error && (
          <p className="mb-4 text-sm text-rose-600 bg-rose-50 border border-rose-200 rounded-xl px-4 py-3">
            {error}
          </p>
        )}

        {/* Steps log */}
        {steps.length > 0 && (
          <ul className="mb-6 space-y-2">
            {steps.map((s, i) => (
              <li key={i} className="flex items-center gap-2.5 text-sm">
                {s.done ? (
                  <CheckCircle2 size={16} className="text-emerald-500 flex-shrink-0" />
                ) : (
                  <Loader2 size={16} className="animate-spin text-indigo-400 flex-shrink-0" />
                )}
                <span className={s.done ? "text-slate-600" : "text-slate-800 font-medium"}>
                  {s.label}
                </span>
              </li>
            ))}
          </ul>
        )}

        {done ? (
          <div className="flex items-center gap-2 bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm font-medium px-4 py-3 rounded-xl">
            <CheckCircle2 size={17} />
            Database seeded successfully! You can now explore the app.
          </div>
        ) : (
          <button
            onClick={seed}
            disabled={running}
            className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white font-semibold py-2.5 rounded-xl transition-colors text-sm flex items-center justify-center gap-2"
          >
            {running && <Loader2 size={16} className="animate-spin" />}
            {running ? "Seeding…" : "Seed database"}
          </button>
        )}
      </div>
    </div>
  );
}
