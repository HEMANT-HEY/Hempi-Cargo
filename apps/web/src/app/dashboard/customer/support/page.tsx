"use client";

import React, { useState } from "react";
import { LifeBuoy, Send } from "lucide-react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Badge, statusBadgeVariant } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Input, Select, Textarea } from "@/components/ui/FormControls";
import { usePlatform } from "@/context/PlatformContext";
import { SupportTicket } from "@/types/domain";
import { formatDateTime } from "@/lib/utils";

export default function CustomerSupportPage() {
  const { state, currentUser, createSupportTicket } = usePlatform();
  const uid = currentUser?.id ?? "usr-cust-1";
  const myTickets = state.supportTickets.filter((t) => t.userId === uid);

  const [subject, setSubject] = useState("");
  const [category, setCategory] =
    useState<SupportTicket["category"]>("SHIPMENT_DELAY");
  const [priority, setPriority] = useState<SupportTicket["priority"]>("MEDIUM");
  const [description, setDescription] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createSupportTicket({ subject, category, priority, description });
    setSubject("");
    setDescription("");
  };

  return (
    <DashboardShell
      role="BUSINESS_CUSTOMER"
      title="Support Tickets"
      subtitle="Raise shipment escalation, billing, or partner tickets directly with operations"
    >
      <div className="grid lg:grid-cols-12 gap-6 items-start">
        <Card className="lg:col-span-5">
          <CardHeader>
            <CardTitle>Open New Ticket</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <Input
                label="Subject"
                required
                placeholder="e.g. Urgent pickup rescheduling for SHP84920144"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
              />
              <div className="grid grid-cols-2 gap-3">
                <Select
                  label="Category"
                  value={category}
                  onChange={(e) =>
                    setCategory(e.target.value as SupportTicket["category"])
                  }
                >
                  <option value="SHIPMENT_DELAY">Shipment Delay</option>
                  <option value="BILLING_DISPUTE">Billing / GST Dispute</option>
                  <option value="PARTNER_COMPLAINT">Partner Complaint</option>
                  <option value="TECHNICAL">Technical / API</option>
                </Select>
                <Select
                  label="Priority"
                  value={priority}
                  onChange={(e) =>
                    setPriority(e.target.value as SupportTicket["priority"])
                  }
                >
                  <option value="LOW">Low</option>
                  <option value="MEDIUM">Medium</option>
                  <option value="HIGH">High</option>
                </Select>
              </div>
              <Textarea
                label="Description"
                rows={4}
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Include tracking # or invoice # for faster resolution..."
              />
              <Button type="submit" variant="accent" className="w-full">
                <Send className="w-4 h-4" />
                Submit Ticket
              </Button>
            </form>
          </CardContent>
        </Card>

        <div className="lg:col-span-7 space-y-3">
          {myTickets.map((t) => (
            <Card key={t.id} className="p-5 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <LifeBuoy className="w-4 h-4 text-orange-500" />
                  <span className="font-mono text-xs font-bold text-[#0F2440]">
                    {t.ticketCode}
                  </span>
                  <Badge variant={statusBadgeVariant(t.status)}>
                    {t.status.replace(/_/g, " ")}
                  </Badge>
                  <Badge variant="slate">{t.priority}</Badge>
                </div>
                <span className="text-xs text-slate-400">
                  {formatDateTime(t.createdAt)}
                </span>
              </div>
              <h3 className="font-semibold text-slate-900">{t.subject}</h3>
              <p className="text-sm text-slate-600">{t.description}</p>
              {t.resolution && (
                <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-800">
                  <strong>Resolution:</strong> {t.resolution}
                </div>
              )}
            </Card>
          ))}
        </div>
      </div>
    </DashboardShell>
  );
}
