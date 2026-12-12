"use client";

import React, { useState } from "react";
import { FileText, Download } from "lucide-react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { InvoiceModal } from "@/components/logistics/InvoiceModal";
import { usePlatform } from "@/context/PlatformContext";
import { InvoiceRecord } from "@/types/domain";
import { downloadCsv, formatDate, formatINRDecimal } from "@/lib/utils";

export default function CustomerInvoicesPage() {
  const { state, currentUser } = usePlatform();
  const uid = currentUser?.id ?? "usr-cust-1";
  const myInvoices = state.invoices.filter((i) => i.userId === uid);
  const [selectedInvoice, setSelectedInvoice] = useState<InvoiceRecord | null>(
    null
  );

  const handleExportAll = () => {
    downloadCsv(
      "HempiCargo_GST_Invoices.csv",
      ["Invoice #", "Date", "Ref", "Description", "Subtotal", "CGST", "SGST", "Total"],
      myInvoices.map((i) => [
        i.invoiceNumber,
        formatDate(i.issuedAt),
        i.bookingReference,
        i.description,
        i.subtotal,
        i.cgst,
        i.sgst,
        i.totalAmount,
      ])
    );
  };

  return (
    <DashboardShell
      role="BUSINESS_CUSTOMER"
      title="GST Invoices"
      subtitle="Download tax-compliant B2B logistics invoices with CGST/SGST breakdown"
      actions={
        <Button variant="outline" size="sm" onClick={handleExportAll}>
          <Download className="w-4 h-4" />
          Export Ledger CSV
        </Button>
      }
    >
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3 text-left">Invoice Number</th>
                <th className="px-5 py-3 text-left">Booking Ref</th>
                <th className="px-5 py-3 text-left">Description</th>
                <th className="px-5 py-3 text-right">Subtotal</th>
                <th className="px-5 py-3 text-right">GST (18%)</th>
                <th className="px-5 py-3 text-right">Total</th>
                <th className="px-5 py-3 text-right">PDF / View</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {myInvoices.map((inv) => (
                <tr key={inv.id} className="hover:bg-slate-50/70">
                  <td className="px-5 py-3.5 font-mono font-bold text-[#0F2440]">
                    {inv.invoiceNumber}
                    <p className="text-xs font-sans font-normal text-slate-400">
                      {formatDate(inv.issuedAt)}
                    </p>
                  </td>
                  <td className="px-5 py-3.5 font-mono text-xs">
                    {inv.bookingReference}
                  </td>
                  <td className="px-5 py-3.5 text-slate-700 max-w-xs truncate">
                    {inv.description}
                  </td>
                  <td className="px-5 py-3.5 text-right font-mono">
                    {formatINRDecimal(inv.subtotal)}
                  </td>
                  <td className="px-5 py-3.5 text-right font-mono text-slate-600">
                    {formatINRDecimal(inv.cgst + inv.sgst)}
                  </td>
                  <td className="px-5 py-3.5 text-right font-mono font-bold">
                    {formatINRDecimal(inv.totalAmount)}
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setSelectedInvoice(inv)}
                    >
                      <FileText className="w-3.5 h-3.5" />
                      Download PDF
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <InvoiceModal
        invoice={selectedInvoice}
        onClose={() => setSelectedInvoice(null)}
      />
    </DashboardShell>
  );
}
