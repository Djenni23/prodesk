"use client";

import { useEffect, useState } from "react";
import { ShoppingCart, Loader2, Eye } from "lucide-react";
import PageHeader from "@/components/ui/PageHeader";
import Badge from "@/components/ui/Badge";
import NewOrderModal from "@/components/orders/NewOrderModal";
import OrderDetailModal from "@/components/orders/OrderDetailModal";
import { Order, OrderStatus } from "@/types";
import { getOrders } from "@/services/orders";

const statusVariant: Record<OrderStatus, "default" | "info" | "success" | "warning" | "danger"> = {
  pending: "warning",
  confirmed: "info",
  shipped: "info",
  delivered: "success",
  cancelled: "danger",
};

function fmt(ts: { toDate?: () => Date } | null): string {
  if (!ts || typeof ts.toDate !== "function") return "—";
  return ts.toDate().toLocaleDateString("en-US", {
    year: "numeric", month: "short", day: "numeric",
  });
}

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [newModalOpen, setNewModalOpen] = useState(false);
  const [selected, setSelected] = useState<Order | null>(null);

  async function load() {
    setLoading(true);
    const data = await getOrders();
    setOrders(data);
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  return (
    <div>
      <PageHeader
        title="Orders"
        subtitle={`${orders.length} total`}
        actionLabel="New Order"
        onAction={() => setNewModalOpen(true)}
      />

      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 size={26} className="animate-spin text-indigo-500" />
          </div>
        ) : orders.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <ShoppingCart size={40} className="text-slate-200 mb-3" />
            <p className="text-sm font-medium text-slate-400">No orders yet</p>
            <p className="text-xs text-slate-300 mt-1">Create your first order above.</p>
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50">
                <th className="text-left px-5 py-3 font-medium text-slate-500">Customer</th>
                <th className="text-left px-5 py-3 font-medium text-slate-500">Items</th>
                <th className="text-left px-5 py-3 font-medium text-slate-500">Total</th>
                <th className="text-left px-5 py-3 font-medium text-slate-500">Status</th>
                <th className="text-left px-5 py-3 font-medium text-slate-500">Date</th>
                <th className="px-5 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {orders.map((o) => (
                <tr
                  key={o.id}
                  className="hover:bg-slate-50 transition-colors cursor-pointer"
                  onClick={() => setSelected(o)}
                >
                  <td className="px-5 py-3.5 font-medium text-slate-800">{o.customerName}</td>
                  <td className="px-5 py-3.5 text-slate-600 max-w-[200px] truncate">
                    {o.items.map((i) => `${i.name} ×${i.quantity}`).join(", ")}
                  </td>
                  <td className="px-5 py-3.5 font-semibold text-slate-800">
                    ${o.totalAmount.toFixed(2)}
                  </td>
                  <td className="px-5 py-3.5">
                    <Badge label={o.status} variant={statusVariant[o.status]} />
                  </td>
                  <td className="px-5 py-3.5 text-slate-500">
                    {fmt(o.createdAt as unknown as { toDate?: () => Date })}
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <button
                      onClick={(e) => { e.stopPropagation(); setSelected(o); }}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors"
                      title="View / edit"
                    >
                      <Eye size={15} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {newModalOpen && (
        <NewOrderModal onClose={() => setNewModalOpen(false)} onSaved={load} />
      )}

      {selected && (
        <OrderDetailModal
          order={selected}
          onClose={() => setSelected(null)}
          onSaved={load}
        />
      )}
    </div>
  );
}
