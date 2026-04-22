"use client";

import { useState } from "react";
import { X, Loader2 } from "lucide-react";
import { Order, OrderStatus } from "@/types";
import Badge from "@/components/ui/Badge";
import { updateOrderStatus } from "@/services/orders";

interface Props {
  order: Order;
  onClose: () => void;
  onSaved: () => void;
}

const ALL_STATUSES: OrderStatus[] = [
  "pending",
  "confirmed",
  "shipped",
  "delivered",
  "cancelled",
];

const statusVariant: Record<OrderStatus, "warning" | "info" | "success" | "danger" | "default"> = {
  pending: "warning",
  confirmed: "info",
  shipped: "info",
  delivered: "success",
  cancelled: "danger",
};

function fmt(ts: { toDate?: () => Date } | null): string {
  if (!ts || typeof ts.toDate !== "function") return "—";
  return ts.toDate().toLocaleDateString("en-US", {
    year: "numeric", month: "long", day: "numeric",
  });
}

export default function OrderDetailModal({ order, onClose, onSaved }: Props) {
  const [status, setStatus] = useState<OrderStatus>(order.status);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const dirty = status !== order.status;

  async function handleSave() {
    setSaving(true);
    setError("");
    try {
      await updateOrderStatus(order.id, status);
      onSaved();
      onClose();
    } catch {
      setError("Failed to update status. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/30 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <div>
            <h2 className="text-base font-semibold text-slate-800">Order details</h2>
            <p className="text-xs text-slate-400 mt-0.5">{order.id}</p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {error && (
            <p className="text-sm text-rose-600 bg-rose-50 border border-rose-200 rounded-xl px-4 py-2.5">
              {error}
            </p>
          )}

          {/* Meta */}
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-slate-500 mb-0.5">Customer</p>
              <p className="font-semibold text-slate-800">{order.customerName}</p>
            </div>
            <div>
              <p className="text-slate-500 mb-0.5">Date</p>
              <p className="font-medium text-slate-800">
                {fmt(order.createdAt as unknown as { toDate?: () => Date })}
              </p>
            </div>
          </div>

          {/* Items table */}
          <div className="border border-slate-100 rounded-xl overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100">
                  <th className="text-left px-4 py-2.5 font-medium text-slate-500">Product</th>
                  <th className="text-center px-4 py-2.5 font-medium text-slate-500">Qty</th>
                  <th className="text-right px-4 py-2.5 font-medium text-slate-500">Unit</th>
                  <th className="text-right px-4 py-2.5 font-medium text-slate-500">Subtotal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {order.items.map((item) => (
                  <tr key={item.productId}>
                    <td className="px-4 py-3 text-slate-800 font-medium">{item.name}</td>
                    <td className="px-4 py-3 text-center text-slate-600">{item.quantity}</td>
                    <td className="px-4 py-3 text-right text-slate-600">${item.unitPrice.toFixed(2)}</td>
                    <td className="px-4 py-3 text-right font-semibold text-slate-800">${item.subtotal.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="border-t border-slate-100 bg-slate-50">
                  <td colSpan={3} className="px-4 py-3 text-right text-sm font-medium text-slate-600">
                    Total
                  </td>
                  <td className="px-4 py-3 text-right text-base font-bold text-slate-800">
                    ${order.totalAmount.toFixed(2)}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>

          {/* Status editor */}
          <div>
            <p className="text-sm font-medium text-slate-700 mb-2">Order status</p>
            <div className="flex flex-wrap gap-2">
              {ALL_STATUSES.map((s) => (
                <button
                  key={s}
                  onClick={() => setStatus(s)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold border transition-all capitalize ${
                    status === s
                      ? "bg-indigo-600 text-white border-indigo-600 shadow-sm"
                      : "bg-white text-slate-600 border-slate-200 hover:border-indigo-300 hover:text-indigo-600"
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
            <div className="mt-3 flex items-center gap-2">
              <span className="text-xs text-slate-500">Current status:</span>
              <Badge label={status} variant={statusVariant[status]} />
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-slate-100 flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 py-2.5 rounded-xl border border-slate-200 text-sm font-medium text-slate-600 hover:bg-slate-50 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={saving || !dirty}
            className="flex-1 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-200 disabled:text-slate-400 text-white text-sm font-semibold transition-colors flex items-center justify-center gap-2"
          >
            {saving && <Loader2 size={15} className="animate-spin" />}
            {saving ? "Saving…" : dirty ? "Save changes" : "No changes"}
          </button>
        </div>
      </div>
    </div>
  );
}
