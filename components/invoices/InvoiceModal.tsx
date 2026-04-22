"use client";

import { useRef, useState } from "react";
import { X, Printer, Download, Loader2 } from "lucide-react";
import { Invoice, Order } from "@/types";

interface Props {
  invoice: Invoice;
  order: Order | null;
  onClose: () => void;
}

function fmt(ts: { toDate?: () => Date } | null): string {
  if (!ts || typeof ts.toDate !== "function") return "—";
  return ts.toDate().toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

/** Inline-styled invoice so html2canvas never touches Tailwind lab() colors */
function InvoiceDocument({
  invoice,
  order,
}: {
  invoice: Invoice;
  order: Order | null;
}) {
  return (
    <div
      style={{
        fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
        color: "#0f172a",
        background: "#fff",
        padding: 40,
        borderRadius: 12,
        minWidth: 560,
      }}
    >
      {/* Logo row */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 10,
          marginBottom: 36,
        }}
      >
        <div
          style={{
            background: "#4f46e5",
            borderRadius: 10,
            width: 34,
            height: 34,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#fff"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
          </svg>
        </div>
        <span
          style={{
            fontSize: 20,
            fontWeight: 800,
            color: "#0f172a",
            letterSpacing: "-0.5px",
          }}
        >
          ProDesk
        </span>
      </div>

      {/* Invoice header */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          marginBottom: 32,
        }}
      >
        <div>
          <div
            style={{
              fontSize: 30,
              fontWeight: 900,
              color: "#0f172a",
              letterSpacing: "-1px",
            }}
          >
            INVOICE
          </div>
          <div
            style={{
              fontSize: 14,
              color: "#6366f1",
              fontWeight: 700,
              marginTop: 4,
            }}
          >
            {invoice.invoiceNumber}
          </div>
        </div>
        <div
          style={{
            textAlign: "right",
            fontSize: 13,
            color: "#64748b",
            lineHeight: 1.9,
          }}
        >
          <div>
            <b style={{ color: "#334155" }}>Issued:</b>{" "}
            {fmt(invoice.issuedAt as unknown as { toDate?: () => Date })}
          </div>
          <div>
            <b style={{ color: "#334155" }}>Order:</b>{" "}
            <span style={{ fontFamily: "monospace", fontSize: 11 }}>
              {invoice.orderId.slice(0, 12)}…
            </span>
          </div>
        </div>
      </div>

      <hr
        style={{
          border: "none",
          borderTop: "1px solid #e2e8f0",
          marginBottom: 28,
        }}
      />

      {/* Bill to */}
      <div style={{ marginBottom: 28 }}>
        <div
          style={{
            fontSize: 10,
            fontWeight: 700,
            textTransform: "uppercase",
            letterSpacing: "0.1em",
            color: "#94a3b8",
            marginBottom: 6,
          }}
        >
          Bill to
        </div>
        <div style={{ fontSize: 16, fontWeight: 700, color: "#0f172a" }}>
          {invoice.customerName}
        </div>
      </div>

      {/* Items table */}
      {order ? (
        <table
          style={{
            width: "100%",
            borderCollapse: "collapse",
            marginBottom: 8,
            fontSize: 13,
          }}
        >
          <thead>
            <tr
              style={{
                background: "#f8fafc",
                borderBottom: "1px solid #e2e8f0",
              }}
            >
              <th
                style={{
                  textAlign: "left",
                  padding: "10px 14px",
                  color: "#94a3b8",
                  fontWeight: 700,
                  fontSize: 11,
                  textTransform: "uppercase",
                  letterSpacing: "0.05em",
                }}
              >
                Description
              </th>
              <th
                style={{
                  textAlign: "center",
                  padding: "10px 14px",
                  color: "#94a3b8",
                  fontWeight: 700,
                  fontSize: 11,
                  textTransform: "uppercase",
                  letterSpacing: "0.05em",
                }}
              >
                Qty
              </th>
              <th
                style={{
                  textAlign: "right",
                  padding: "10px 14px",
                  color: "#94a3b8",
                  fontWeight: 700,
                  fontSize: 11,
                  textTransform: "uppercase",
                  letterSpacing: "0.05em",
                }}
              >
                Unit price
              </th>
              <th
                style={{
                  textAlign: "right",
                  padding: "10px 14px",
                  color: "#94a3b8",
                  fontWeight: 700,
                  fontSize: 11,
                  textTransform: "uppercase",
                  letterSpacing: "0.05em",
                }}
              >
                Subtotal
              </th>
            </tr>
          </thead>
          <tbody>
            {order.items.map((item, i) => (
              <tr
                key={item.productId}
                style={{
                  borderBottom: "1px solid #f1f5f9",
                  background: i % 2 === 0 ? "#fff" : "#fafafa",
                }}
              >
                <td
                  style={{
                    padding: "12px 14px",
                    color: "#1e293b",
                    fontWeight: 600,
                  }}
                >
                  {item.name}
                </td>
                <td
                  style={{
                    padding: "12px 14px",
                    textAlign: "center",
                    color: "#475569",
                  }}
                >
                  {item.quantity}
                </td>
                <td
                  style={{
                    padding: "12px 14px",
                    textAlign: "right",
                    color: "#475569",
                  }}
                >
                  ${item.unitPrice.toFixed(2)}
                </td>
                <td
                  style={{
                    padding: "12px 14px",
                    textAlign: "right",
                    fontWeight: 700,
                    color: "#1e293b",
                  }}
                >
                  ${item.subtotal.toFixed(2)}
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr
              style={{ borderTop: "2px solid #e2e8f0", background: "#f8fafc" }}
            >
              <td
                colSpan={3}
                style={{
                  padding: "14px 14px",
                  textAlign: "right",
                  fontWeight: 700,
                  color: "#475569",
                  fontSize: 14,
                }}
              >
                Total
              </td>
              <td
                style={{
                  padding: "14px 14px",
                  textAlign: "right",
                  fontWeight: 900,
                  fontSize: 18,
                  color: "#4f46e5",
                }}
              >
                ${invoice.totalAmount.toFixed(2)}
              </td>
            </tr>
          </tfoot>
        </table>
      ) : (
        <div
          style={{
            border: "1px solid #e2e8f0",
            borderRadius: 10,
            padding: 24,
            textAlign: "center",
            fontSize: 14,
            color: "#64748b",
          }}
        >
          Total:{" "}
          <strong style={{ color: "#4f46e5" }}>
            ${invoice.totalAmount.toFixed(2)}
          </strong>
        </div>
      )}

      {/* Footer */}
      <div
        style={{
          marginTop: 40,
          paddingTop: 20,
          borderTop: "1px solid #e2e8f0",
          fontSize: 11,
          color: "#94a3b8",
          textAlign: "center",
        }}
      >
        Thank you for your business — ProDesk © 2026
      </div>
    </div>
  );
}

export default function InvoiceModal({ invoice, order, onClose }: Props) {
  const printRef = useRef<HTMLDivElement>(null);
  const [downloading, setDownloading] = useState(false);

  function handlePrint() {
    const content = printRef.current;
    if (!content) return;
    const win = window.open("", "_blank", "width=820,height=960");
    if (!win) return;
    win.document.write(
      `<!DOCTYPE html><html><head><title>${invoice.invoiceNumber}</title><style>body{margin:0;padding:40px;background:#fff;}</style></head><body>${content.innerHTML}<script>window.onload=()=>{window.print();}<\/script></body></html>`,
    );
    win.document.close();
  }

  async function handleDownloadPDF() {
    if (!printRef.current) return;
    setDownloading(true);
    try {
      const { default: jsPDF } = await import("jspdf");
      const { default: html2canvas } = await import("html2canvas");
      const canvas = await html2canvas(printRef.current, {
        scale: 2,
        useCORS: true,
        backgroundColor: "#ffffff",
        logging: false,
      });
      const imgData = canvas.toDataURL("image/png");
      const pdf = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4",
      });
      const pdfW = pdf.internal.pageSize.getWidth();
      const pdfH = (canvas.height * pdfW) / canvas.width;
      pdf.addImage(imgData, "PNG", 0, 0, pdfW, pdfH);
      pdf.save(`${invoice.invoiceNumber}.pdf`);
    } finally {
      setDownloading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/30 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl max-h-[90vh] flex flex-col">
        {/* Toolbar */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 flex-shrink-0">
          <h2 className="text-base font-semibold text-slate-800">
            Invoice — {invoice.invoiceNumber}
          </h2>
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
            >
              <Printer size={15} />
              Print
            </button>
            <button
              onClick={handleDownloadPDF}
              disabled={downloading}
              className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 rounded-lg transition-colors"
            >
              {downloading ? (
                <Loader2 size={15} className="animate-spin" />
              ) : (
                <Download size={15} />
              )}
              {downloading ? "Generating…" : "Download PDF"}
            </button>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 transition-colors ml-1"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Preview */}
        <div className="overflow-y-auto flex-1 p-6 bg-slate-50">
          <div ref={printRef}>
            <InvoiceDocument invoice={invoice} order={order} />
          </div>
        </div>
      </div>
    </div>
  );
}
