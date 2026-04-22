"use client";

import { useEffect, useState } from "react";
import {
  Users, Package, ShoppingCart, FileText, AlertTriangle, TrendingUp, Loader2,
} from "lucide-react";
import StatCard from "@/components/ui/StatCard";
import Badge from "@/components/ui/Badge";
import { getCustomers } from "@/services/customers";
import { getProducts } from "@/services/products";
import { getOrders } from "@/services/orders";
import { getInvoices } from "@/services/invoices";
import { Order, OrderStatus } from "@/types";

const LOW_STOCK = 5;

const statusVariant: Record<OrderStatus, "default" | "info" | "success" | "warning" | "danger"> = {
  pending: "warning",
  confirmed: "info",
  shipped: "info",
  delivered: "success",
  cancelled: "danger",
};

function fmt(ts: { toDate?: () => Date } | null): string {
  if (!ts || typeof ts.toDate !== "function") return "—";
  return ts.toDate().toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

export default function DashboardPage() {
  const [stats, setStats] = useState({
    customers: 0, products: 0, orders: 0, invoices: 0, lowStock: 0, revenue: 0,
  });
  const [recentOrders, setRecentOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const [customers, products, orders, invoices] = await Promise.all([
        getCustomers(), getProducts(), getOrders(), getInvoices(),
      ]);
      setStats({
        customers: customers.length,
        products: products.length,
        orders: orders.length,
        invoices: invoices.length,
        lowStock: products.filter((p) => p.stockQuantity <= LOW_STOCK).length,
        revenue: invoices.reduce((sum, inv) => sum + inv.totalAmount, 0),
      });
      setRecentOrders(orders.slice(0, 5));
      setLoading(false);
    }
    load();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 size={28} className="animate-spin text-indigo-500" />
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-800">Dashboard</h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Welcome back — here&apos;s what&apos;s happening today.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 mb-8">
        <StatCard title="Total Customers" value={stats.customers} icon={Users} accent="indigo" />
        <StatCard title="Total Products" value={stats.products} icon={Package} accent="emerald" />
        <StatCard title="Total Orders" value={stats.orders} icon={ShoppingCart} accent="sky" />
        <StatCard title="Total Invoices" value={stats.invoices} icon={FileText} accent="amber" />
        <StatCard
          title="Low Stock Products"
          value={stats.lowStock}
          icon={AlertTriangle}
          accent="rose"
          description="Products with quantity ≤ 5"
        />
        <StatCard
          title="Total Revenue"
          value={`$${stats.revenue.toFixed(2)}`}
          icon={TrendingUp}
          accent="indigo"
          description="All-time from invoices"
        />
      </div>

      {/* Recent orders */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100">
          <h2 className="text-base font-semibold text-slate-800">Recent Orders</h2>
        </div>
        {recentOrders.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <ShoppingCart size={36} className="text-slate-200 mb-3" />
            <p className="text-sm text-slate-400 font-medium">No orders yet</p>
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100">
                <th className="text-left px-5 py-3 font-medium text-slate-500">Customer</th>
                <th className="text-left px-5 py-3 font-medium text-slate-500">Total</th>
                <th className="text-left px-5 py-3 font-medium text-slate-500">Status</th>
                <th className="text-left px-5 py-3 font-medium text-slate-500">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {recentOrders.map((o) => (
                <tr key={o.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-5 py-3.5 font-medium text-slate-800">{o.customerName}</td>
                  <td className="px-5 py-3.5 font-semibold text-slate-800">${o.totalAmount.toFixed(2)}</td>
                  <td className="px-5 py-3.5">
                    <Badge label={o.status} variant={statusVariant[o.status]} />
                  </td>
                  <td className="px-5 py-3.5 text-slate-500">
                    {fmt(o.createdAt as unknown as { toDate?: () => Date })}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
