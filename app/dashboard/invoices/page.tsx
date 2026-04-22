"use client";

import { useEffect, useState } from "react";
import { FileText, Loader2, Eye } from "lucide-react";
import PageHeader from "@/components/ui/PageHeader";
import InvoiceModal from "@/components/invoices/InvoiceModal";
import { Invoice, Order } from "@/types";
import { getInvoices } from "@/services/invoices";
import { getOrder } from "@/services/orders";

function fmt(ts: { toDate?: () => Date } | null): string {
  if (!ts || typeof ts.toDate !== "function") return "—";
  return ts.toDate().toLocaleDateString("en-US", {
    year: "numeric", month: "short", day: "numeric",
  });
}

export default function InvoicesPage() {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<{ invoice: Invoice; order: Order | null } | null>(null);
  const [loadingDetail, setLoadingDetail] = useState(false);

  useEffect(() => {
    getInvoices().then((data) => {
      setInvoices(data);
      setLoading(false);
    });
  }, []);

  async function openInvoice(invoice: Invoice) {
    setLoadingDetail(true);
    const order = await getOrder(invoice.orderId);
    setSelected({ invoice, order });
    setLoadingDetail(false);
  }

  const totalRevenue = invoices.reduce((sum, inv) => sum + inv.totalAmount, 0);

  return (
    <div>
      <PageHeader
        title="Invoices"
        subtitle={`${invoices.length} invoices · $${totalRevenue.toFixed(2)} total revenue`}
      />

      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 size={26} className="animate-spin text-indigo-500" />
          </div>
        ) : invoices.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <FileText size={40} className="text-slate-200 mb-3" />
            <p className="text-sm font-medium text-slate-400">No invoices yet</p>
            <p className="text-xs text-slate-300 mt-1">
              Invoices are generated automatically when an order is created.
            </p>
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50">
                <th className="text-left px-5 py-3 font-medium text-slate-500">Invoice #</th>
                <th className="text-left px-5 py-3 font-medium text-slate-500">Customer</th>
                <th className="text-left px-5 py-3 font-medium text-slate-500">Order ID</th>
                <th className="text-left px-5 py-3 font-medium text-slate-500">Amount</th>
                <th className="text-left px-5 py-3 font-medium text-slate-500">Issued</th>
                <th className="px-5 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {invoices.map((inv) => (
                <tr
                  key={inv.id}
                  className="hover:bg-slate-50 transition-colors cursor-pointer"
                  onClick={() => openInvoice(inv)}
                >
                  <td className="px-5 py-3.5 font-mono text-indigo-600 font-medium">
                    {inv.invoiceNumber}
                  </td>
                  <td className="px-5 py-3.5 font-medium text-slate-800">{inv.customerName}</td>
                  <td className="px-5 py-3.5 font-mono text-slate-400 text-xs">
                    {inv.orderId.slice(0, 8)}…
                  </td>
                  <td className="px-5 py-3.5 font-semibold text-slate-800">
                    ${inv.totalAmount.toFixed(2)}
                  </td>
                  <td className="px-5 py-3.5 text-slate-500">
                    {fmt(inv.issuedAt as unknown as { toDate?: () => Date })}
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <button
                      onClick={(e) => { e.stopPropagation(); openInvoice(inv); }}
                      disabled={loadingDetail}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors disabled:opacity-50"
                      title="View invoice"
                    >
                      {loadingDetail ? <Loader2 size={15} className="animate-spin" /> : <Eye size={15} />}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {selected && (
        <InvoiceModal
          invoice={selected.invoice}
          order={selected.order}
          onClose={() => setSelected(null)}
        />
      )}
    </div>
  );
}
