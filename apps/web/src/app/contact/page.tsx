"use client";

import React, { useState } from "react";
import { Phone, MapPin, CheckCircle2, Send } from "lucide-react";
import { BRAND } from "@/config/brand";
import { PublicHeader } from "@/components/layout/PublicHeader";
import { PublicFooter } from "@/components/layout/PublicFooter";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Input, Select, Textarea } from "@/components/ui/FormControls";
import { usePlatform } from "@/context/PlatformContext";

export default function ContactPage() {
  const { submitContactInquiry } = usePlatform();
  const [name, setName] = useState("");
  const [company, setCompany] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [topic, setTopic] = useState("Enterprise Plan & Custom Rates");
  const [message, setMessage] = useState("");
  const [submittedId, setSubmittedId] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = submitContactInquiry({
      name,
      company,
      email,
      phone,
      topic,
      message,
    });
    setSubmittedId(res.id);
    setName("");
    setCompany("");
    setEmail("");
    setPhone("");
    setMessage("");
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <PublicHeader />

      <section className="bg-[#082447] text-white py-14">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-3">
          <Badge variant="orange">Contact Us</Badge>
          <h1 className="text-3xl sm:text-4xl font-bold">
            Speak with our B2B Logistics Architects
          </h1>
          <p className="text-slate-300 max-w-2xl">
            Need custom enterprise shipment limits, ERP API integration, or
            partner onboarding support? Reach out below.
          </p>
        </div>
      </section>

      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid lg:grid-cols-12 gap-8 flex-1 w-full">
        <div className="lg:col-span-5 space-y-4">
          <Card className="p-6 space-y-5">
            <h2 className="text-lg font-bold text-slate-900">
              {BRAND.name} Operations Desk
            </h2>
            <div className="space-y-4 text-sm text-slate-600">
              <div className="flex items-start gap-3">
                <Phone className="w-5 h-5 text-[#F26500] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-slate-900">Phone / WhatsApp Desk</p>
                  <p className="font-mono font-semibold text-[#082447]">{BRAND.phone}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-[#F26500] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-slate-900">Head Office</p>
                  <p>{BRAND.address}</p>
                </div>
              </div>
              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-500">
                {BRAND.tagline} • Business Email &amp; GSTIN details will be
                updated once registration is finalized.
              </div>
            </div>
          </Card>
        </div>

        <div className="lg:col-span-7">
          <Card className="p-6">
            {submittedId ? (
              <div className="py-10 text-center space-y-3">
                <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
                <h3 className="text-xl font-bold text-slate-900">
                  Inquiry Logged Successfully
                </h3>
                <p className="text-sm text-slate-600">
                  Reference ID:{" "}
                  <span className="font-mono font-semibold">{submittedId}</span>.
                  Our enterprise logistics team will respond within 4 business
                  hours.
                </p>
                <Button variant="outline" onClick={() => setSubmittedId(null)}>
                  Submit Another Message
                </Button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <h2 className="text-lg font-bold text-slate-900">
                  Send a Business Inquiry
                </h2>
                <div className="grid sm:grid-cols-2 gap-4">
                  <Input
                    label="Full Name"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Rohan Mehta"
                  />
                  <Input
                    label="Company Name"
                    required
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    placeholder="Apex Industrial Supplies"
                  />
                </div>
                <div className="grid sm:grid-cols-2 gap-4">
                  <Input
                    label="Work Email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="ops@company.in"
                  />
                  <Input
                    label="Phone Number"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98201 44510"
                  />
                </div>
                <Select
                  label="Inquiry Topic"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                >
                  <option>Enterprise Plan &amp; Custom Rates</option>
                  <option>Courier Partner Onboarding</option>
                  <option>Transporter / Fleet Partnership</option>
                  <option>API &amp; Bulk Shipment Integration</option>
                </Select>
                <Textarea
                  label="Requirements"
                  rows={4}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Share monthly shipment volumes, key corridors, or fleet types..."
                />
                <Button type="submit" variant="accent" size="lg" className="w-full">
                  <Send className="w-4 h-4" />
                  Submit Inquiry
                </Button>
              </form>
            )}
          </Card>
        </div>
      </section>

      <PublicFooter />
    </div>
  );
}
