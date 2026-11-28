import React, { useState } from 'react';
import { ExternalLink, MessageCircle, Send } from 'lucide-react';
import { useHms } from '../context/HmsContext';
import { WHATSAPP_TEMPLATES } from '../data/mockData';
import type { WhatsAppMessageRecord } from '../types/hms';

interface AdminWhatsAppSectionProps {
  messages: WhatsAppMessageRecord[];
}

export const AdminWhatsAppSection: React.FC<AdminWhatsAppSectionProps> = ({ messages }) => {
  const { sendDemoWhatsApp } = useHms();

  const [recipientPhone, setRecipientPhone] = useState('');
  const [recipientName, setRecipientName] = useState('');
  const [selectedTemplateId, setSelectedTemplateId] = useState('');
  const [category, setCategory] = useState<'booking' | 'order' | 'promo' | 'menu' | 'general'>(
    'booking'
  );
  const [messageBody, setMessageBody] = useState('');
  const [consentVerified, setConsentVerified] = useState(false);
  const [statusNote, setStatusNote] = useState('');
  const [fallbackLink, setFallbackLink] = useState('');

  const applyTemplate = (tplId: string) => {
    setSelectedTemplateId(tplId);
    const tpl = WHATSAPP_TEMPLATES.find((t) => t.id === tplId);
    if (tpl) {
      setCategory(tpl.category);
      setMessageBody(tpl.body.replace('{{name}}', recipientName || 'Guest'));
    }
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    setStatusNote('');
    setFallbackLink('');
    try {
      const rec = sendDemoWhatsApp({
        recipientPhone,
        recipientName,
        templateName: selectedTemplateId || 'custom',
        messageBody,
        category,
        consentVerified,
      });
      setFallbackLink(rec.clickToChatUrl || '');
      setStatusNote(
        'Integration-Ready UI: Generated an official wa.me click-to-chat link (live Business Cloud API requires backend webhook & Meta credentials).'
      );
    } catch (err) {
      setStatusNote(err instanceof Error ? err.message : 'Unable to prepare message.');
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_1.2fr]">
      <form
        onSubmit={handleSend}
        className="space-y-4 rounded-2xl border border-[#e6dfd2] bg-white p-6 shadow-xs"
      >
        <div className="flex items-center justify-between border-b border-[#f0eae0] pb-3">
          <div className="flex items-center gap-2">
            <MessageCircle className="h-5 w-5 text-emerald-700" />
            <h3 className="font-display text-2xl text-[#18362e]">WhatsApp Communication UI</h3>
          </div>
          <span className="rounded-full bg-amber-100 px-3 py-1 text-[10px] font-bold text-amber-900">
            Click-to-Chat Demo
          </span>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <label className="text-xs font-bold text-stone-700">
            Customer Name
            <input
              value={recipientName}
              onChange={(e) => setRecipientName(e.target.value)}
              placeholder="e.g. Rajesh Kulkarni"
              className="mt-1 h-10 w-full rounded-lg border border-stone-300 px-3 text-xs"
            />
          </label>
          <label className="text-xs font-bold text-stone-700">
            WhatsApp Phone *
            <input
              required
              value={recipientPhone}
              onChange={(e) => setRecipientPhone(e.target.value)}
              placeholder="10-digit mobile"
              className="mt-1 h-10 w-full rounded-lg border border-stone-300 px-3 text-xs"
            />
          </label>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <label className="text-xs font-bold text-stone-700">
            Template
            <select
              value={selectedTemplateId}
              onChange={(e) => applyTemplate(e.target.value)}
              className="mt-1 h-10 w-full rounded-lg border border-stone-300 px-3 text-xs"
            >
              <option value="">Custom Message</option>
              {WHATSAPP_TEMPLATES.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.label}
                </option>
              ))}
            </select>
          </label>
          <label className="text-xs font-bold text-stone-700">
            Category
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as typeof category)}
              className="mt-1 h-10 w-full rounded-lg border border-stone-300 px-3 text-xs"
            >
              <option value="booking">Booking Confirmation / Update</option>
              <option value="menu">Menu &amp; Catch Update</option>
              <option value="order">Order Update</option>
              <option value="promo">Promotional Offer</option>
              <option value="general">General Support</option>
            </select>
          </label>
        </div>

        <label className="block text-xs font-bold text-stone-700">
          Message Text *
          <textarea
            required
            rows={4}
            value={messageBody}
            onChange={(e) => setMessageBody(e.target.value)}
            className="mt-1 w-full rounded-lg border border-stone-300 p-3 text-xs"
            placeholder="Write or pick a template above…"
          />
        </label>

        <label className="flex items-center gap-2 text-xs text-stone-700">
          <input
            type="checkbox"
            checked={consentVerified}
            onChange={(e) => setConsentVerified(e.target.checked)}
            className="h-4 w-4 accent-[#183a31]"
          />
          Customer opt-in consent verified (mandatory for promotional messages)
        </label>

        <button
          type="submit"
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-700 py-3 text-xs font-bold uppercase tracking-wider text-white hover:bg-emerald-800"
        >
          <Send className="h-4 w-4" /> Prepare WhatsApp Message
        </button>

        {statusNote && (
          <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-950">
            <p>{statusNote}</p>
            {fallbackLink && (
              <a
                href={fallbackLink}
                target="_blank"
                rel="noreferrer"
                className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 px-3 py-1.5 font-bold text-white hover:bg-emerald-800"
              >
                Open in WhatsApp <ExternalLink className="h-3.5 w-3.5" />
              </a>
            )}
          </div>
        )}
      </form>

      <section className="rounded-2xl border border-[#e6dfd2] bg-white p-6 shadow-xs">
        <h3 className="font-display text-2xl text-[#18362e]">Prepared Message Log</h3>
        <div className="mt-4 max-h-[520px] space-y-3 overflow-y-auto">
          {messages.map((m) => (
            <div key={m.id} className="rounded-xl border border-stone-200 bg-[#faf8f3] p-3.5 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-[#18362e]">
                  {m.recipientName || m.recipientPhone} ({m.recipientPhone})
                </span>
                <span className="rounded-full bg-stone-200 px-2.5 py-0.5 text-[10px] font-bold">
                  {m.deliveryStatus}
                </span>
              </div>
              <p className="mt-2 text-stone-700">{m.messageBody}</p>
              <div className="mt-2 flex items-center justify-between text-[10px] text-stone-400">
                <span>
                  By {m.sentByUsername} · {m.category}
                </span>
                {m.clickToChatUrl && (
                  <a
                    href={m.clickToChatUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="font-bold text-emerald-700 underline"
                  >
                    wa.me link
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
