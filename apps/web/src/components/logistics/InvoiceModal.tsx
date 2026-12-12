"use client";

import React from "react";
import { Download, Printer } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { InvoiceRecord } from "@/types/domain";
import { downloadCsv, formatDate, formatINRDecimal } from "@/lib/utils";

export function InvoiceModal({
  invoice,
  onClose,
}: {
  invoice: InvoiceRecord | null;
  onClose: () => void;
}) {
  if (!invoice) return null;

  const handleDownloadCsv = () => {
    downloadCsv(
      `${invoice.invoiceNumber}.csv`,
      [
        "Invoice Number",
        "Date",
        "Customer",
        "GSTIN",
        "Reference",
        "Description",
        "Subtotal",
        "CGST",
        "SGST",
        "Total",
      ],
      [
        [
          invoice.invoiceNumber,
          formatDate(invoice.issuedAt),
          invoice.customerCompany,
          invoice.customerGstin,
          invoice.bookingReference,
          invoice.description,
          invoice.subtotal,
          invoice.cgst,
          invoice.sgst,
          invoice.totalAmount,
        ],
      ]
    );
  };

  return (
    <Modal
      open={Boolean(invoice)}
      onClose={onClose}
      title={`Tax Invoice • ${invoice.invoiceNumber}`}
      subtitle="SAC 996511 • Goods Transport & Courier Marketplace Services"
      maxWidth="max-w-2xl"
    >
      <div className="space-y-6">
        <div className="p-6 rounded-xl border border-slate-200 bg-white space-y-6">
          <div className="flex flex-wrap justify-between gap-4 border-b border-slate-200 pb-4">
            <div>
              <p className="text-lg font-bold text-[#082447]">
                HempiCargo Logistics
              </p>
              <p className="text-xs text-slate-500">
                Jodhpur, Rajasthan • +91 8306844214 • GSTIN: Registration Pending
              </p>
            </div>
            <div className="text-right">
              <p className="text-xs uppercase font-semibold text-slate-500">
                Invoice Date
              </p>
              <p className="text-sm font-semibold text-slate-900">
                {formatDate(invoice.issuedAt)}
              </p>
              <p className="text-xs font-mono text-slate-500 mt-0.5">
                Ref: {invoice.bookingReference}
              </p>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4 text-sm">
            <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-100">
              <p className="text-[11px] font-semibold uppercase text-slate-500">
                Billed To
              </p>
              <p className="font-semibold text-slate-900 mt-1">
                {invoice.customerCompany}
              </p>
              <p className="text-xs font-mono text-slate-600 mt-0.5">
                GSTIN: {invoice.customerGstin}
              </p>
            </div>
            <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-100">
              <p className="text-[11px] font-semibold uppercase text-slate-500">
                Supply Classification
              </p>
              <p className="font-semibold text-slate-900 mt-1">
                B2B Taxable Supply ({invoice.gstRate}% GST)
              </p>
              <p className="text-xs text-slate-600 mt-0.5">
                Input Tax Credit Eligible
              </p>
            </div>
          </div>

          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                <th className="py-2 text-left">Service Description</th>
                <th className="py-2 text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              <tr>
                <td className="py-3 text-slate-800">{invoice.description}</td>
                <td className="py-3 text-right font-mono">
                  {formatINRDecimal(invoice.subtotal)}
                </td>
              </tr>
              <tr>
                <td className="py-2.5 text-slate-600">
                  CGST ({invoice.gstRate / 2}%)
                </td>
                <td className="py-2.5 text-right font-mono text-slate-700">
                  {formatINRDecimal(invoice.cgst)}
                </td>
              </tr>
              <tr>
                <td className="py-2.5 text-slate-600">
                  SGST ({invoice.gstRate / 2}%)
                </td>
                <td className="py-2.5 text-right font-mono text-slate-700">
                  {formatINRDecimal(invoice.sgst)}
                </td>
              </tr>
              <tr className="border-t-2 border-slate-200 font-bold text-slate-900">
                <td className="py-3">Total Invoice Value</td>
                <td className="py-3 text-right font-mono text-base text-[#0F2440]">
                  {formatINRDecimal(invoice.totalAmount)}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="flex flex-wrap justify-end gap-3 no-print">
          <Button variant="outline" onClick={handleDownloadCsv}>
            <Download className="w-4 h-4" />
            Export CSV
          </Button>
          <Button variant="primary" onClick={() => window.print()}>
            <Printer className="w-4 h-4" />
            Print / Save PDF
          </Button>
        </div>
      </div>
    </Modal>
  );
}
