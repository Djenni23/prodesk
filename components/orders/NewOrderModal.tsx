"use client";

import { useState, useEffect, FormEvent } from "react";
import { X, Plus, Trash2, Loader2 } from "lucide-react";
import { Customer, Product, OrderItem } from "@/types";
import { getCustomers } from "@/services/customers";
import { getProducts } from "@/services/products";
import { createOrder } from "@/services/orders";

interface Props {
  onClose: () => void;
  onSaved: () => void;
}

interface DraftItem {
  product: Product;
  quantity: number;
}

export default function NewOrderModal({ onClose, onSaved }: Props) {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedCustomerId, setSelectedCustomerId] = useState("");
  const [items, setItems] = useState<DraftItem[]>([]);
  const [selectedProductId, setSelectedProductId] = useState("");
  const [qty, setQty] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([getCustomers(), getProducts()]).then(([c, p]) => {
      setCustomers(c);
      setProducts(p.filter((pr) => pr.stockQuantity > 0));
    });
  }, []);

  const selectedCustomer = customers.find((c) => c.id === selectedCustomerId);
  const total = items.reduce((sum, i) => sum + i.product.price * i.quantity, 0);

  const availableProducts = products.filter(
    (p) => !items.some((i) => i.product.id === p.id)
  );

  function addItem() {
    const product = products.find((p) => p.id === selectedProductId);
    if (!product) return;
    setItems((prev) => [...prev, { product, quantity: qty }]);
    setSelectedProductId("");
    setQty(1);
  }

  function removeItem(productId: string) {
    setItems((prev) => prev.filter((i) => i.product.id !== productId));
  }

  function updateQty(productId: string, value: number) {
    setItems((prev) =>
      prev.map((i) =>
        i.product.id === productId ? { ...i, quantity: value } : i
      )
    );
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!selectedCustomer) { setError("Please select a customer."); return; }
    if (items.length === 0) { setError("Add at least one product."); return; }
    setError("");
    setLoading(true);
    try {
      const orderItems: OrderItem[] = items.map((i) => ({
        productId: i.product.id,
        name: i.product.name,
        quantity: i.quantity,
        unitPrice: i.product.price,
        subtotal: i.product.price * i.quantity,
      }));
      await createOrder({
        customerId: selectedCustomer.id,
        customerName: selectedCustomer.fullName,
        items: orderItems,
        totalAmount: total,
        status: "pending",
      });
      onSaved();
      onClose();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/30 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <h2 className="text-base font-semibold text-slate-800">New Order</h2>
          <button onClick={onClose} className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 transition-colors">
            <X size={18} />
          </button>
        </div>

        <div className="overflow-y-auto flex-1 p-6 space-y-5">
          {error && (
            <p className="text-sm text-rose-600 bg-rose-50 border border-rose-200 rounded-xl px-4 py-2.5">
              {error}
            </p>
          )}

          {/* Customer */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Customer
            </label>
            <select
              value={selectedCustomerId}
              onChange={(e) => setSelectedCustomerId(e.target.value)}
              className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition bg-white"
            >
              <option value="">Select a customer…</option>
              {customers.map((c) => (
                <option key={c.id} value={c.id}>{c.fullName}</option>
              ))}
            </select>
          </div>

          {/* Add product row */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Add product
            </label>
            <div className="flex gap-2">
              <select
                value={selectedProductId}
                onChange={(e) => setSelectedProductId(e.target.value)}
                className="flex-1 px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition bg-white"
              >
                <option value="">Select a product…</option>
                {availableProducts.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} — ${p.price.toFixed(2)} (stock: {p.stockQuantity})
                  </option>
                ))}
              </select>
              <input
                type="number" min={1}
                value={qty}
                onChange={(e) => setQty(Math.max(1, parseInt(e.target.value) || 1))}
                className="w-20 px-3 py-2.5 border border-slate-200 rounded-xl text-sm text-center focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition"
              />
              <button
                type="button"
                onClick={addItem}
                disabled={!selectedProductId}
                className="px-3.5 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-200 text-white rounded-xl transition-colors"
              >
                <Plus size={16} />
              </button>
            </div>
          </div>

          {/* Items list */}
          {items.length > 0 && (
            <div className="border border-slate-100 rounded-xl overflow-hidden">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-100">
                    <th className="text-left px-4 py-2.5 font-medium text-slate-500">Product</th>
                    <th className="text-center px-4 py-2.5 font-medium text-slate-500">Qty</th>
                    <th className="text-right px-4 py-2.5 font-medium text-slate-500">Unit</th>
                    <th className="text-right px-4 py-2.5 font-medium text-slate-500">Subtotal</th>
                    <th className="px-4 py-2.5" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {items.map((item) => (
                    <tr key={item.product.id}>
                      <td className="px-4 py-3 font-medium text-slate-800">{item.product.name}</td>
                      <td className="px-4 py-3 text-center">
                        <input
                          type="number" min={1} max={item.product.stockQuantity}
                          value={item.quantity}
                          onChange={(e) => updateQty(item.product.id, Math.max(1, parseInt(e.target.value) || 1))}
                          className="w-16 px-2 py-1 border border-slate-200 rounded-lg text-center text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition"
                        />
                      </td>
                      <td className="px-4 py-3 text-right text-slate-600">${item.product.price.toFixed(2)}</td>
                      <td className="px-4 py-3 text-right font-semibold text-slate-800">
                        ${(item.product.price * item.quantity).toFixed(2)}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          onClick={() => removeItem(item.product.id)}
                          className="p-1 rounded text-slate-400 hover:text-rose-500 transition-colors"
                        >
                          <Trash2 size={14} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="border-t border-slate-100 bg-slate-50">
                    <td colSpan={3} className="px-4 py-3 text-right text-sm font-medium text-slate-600">
                      Total
                    </td>
                    <td className="px-4 py-3 text-right text-base font-bold text-slate-800">
                      ${total.toFixed(2)}
                    </td>
                    <td />
                  </tr>
                </tfoot>
              </table>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-slate-100 flex gap-3">
          <button
            type="button" onClick={onClose}
            className="flex-1 py-2.5 rounded-xl border border-slate-200 text-sm font-medium text-slate-600 hover:bg-slate-50 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={loading}
            className="flex-1 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white text-sm font-semibold transition-colors flex items-center justify-center gap-2"
          >
            {loading && <Loader2 size={15} className="animate-spin" />}
            {loading ? "Creating…" : "Create order & invoice"}
          </button>
        </div>
      </div>
    </div>
  );
}
