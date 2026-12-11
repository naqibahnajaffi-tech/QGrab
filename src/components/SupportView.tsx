import React, { useState } from 'react';
import { Language, OrderRecord, SupportTicket } from '../types';
import { COPY } from '../data/mockData';

interface SupportViewProps {
  orders: OrderRecord[];
  tickets: SupportTicket[];
  preselectedOrderId: string;
  language: Language;
  onCreateTicket: (orderId: string, category: string, message: string) => void;
  onBackToExplore: () => void;
}

export function SupportView({
  orders,
  tickets,
  preselectedOrderId,
  language,
  onCreateTicket,
  onBackToExplore,
}: SupportViewProps) {
  const [selectedOrderId, setSelectedOrderId] = useState(
    preselectedOrderId || orders[0]?.id || ''
  );
  const [category, setCategory] = useState('Rider ETA Inquiry');
  const [message, setMessage] = useState('');
  const [submittedBanner, setSubmittedBanner] = useState(false);

  const t = COPY[language];

  const effectiveOrderId = orders.some((o) => o.id === selectedOrderId)
    ? selectedOrderId
    : preselectedOrderId && orders.some((o) => o.id === preselectedOrderId)
    ? preselectedOrderId
    : orders[0]?.id || '';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim() || !effectiveOrderId) return;
    onCreateTicket(effectiveOrderId, category, message.trim());
    setMessage('');
    setSubmittedBanner(true);
  };

  return (
    <div className="flex flex-col min-h-screen pb-28">
      <header className="sticky top-0 z-30 bg-light-surface-container-lowest/85 backdrop-blur-xl border-b border-light-outline-variant/60 px-gutter-md lg:px-gutter-xl py-3">
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBackToExplore}
            aria-label="Back to discovery"
            className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] w-11 h-11 rounded-full bg-light-surface-container-lowest/80 border border-light-outline-variant text-light-on-surface hover:bg-light-surface-variant/60 shrink-0 transition-colors"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              arrow_back
            </span>
          </button>
          <div className="min-w-0 flex-1">
            <h1 className="font-title text-title-md text-light-on-surface">
              SedapRoute {t.support}
            </h1>
            <p className="font-body text-body-sm text-light-on-surface-variant truncate">
              Klang Valley Customer Care • 7:00 AM – 11:30 PM
            </p>
          </div>
        </div>
      </header>

      <main className="relative z-10 w-full max-w-6xl mx-auto px-gutter-md lg:px-gutter-xl pt-gutter-md lg:pt-gutter-lg grid grid-cols-1 lg:grid-cols-2 gap-gutter-md lg:gap-gutter-lg lg:items-start">
        {/* Raise Ticket Form */}
        <section className="rounded-xl bg-light-surface-container-lowest/85 backdrop-blur-xl border border-light-outline-variant p-4 shadow-sm flex flex-col gap-4">
          <h2 className="font-headline text-headline-sm text-light-on-surface">
            Raise Support Ticket
          </h2>

          {submittedBanner && (
            <div className="rounded-lg bg-light-secondary-container/70 border border-light-primary/30 px-3.5 py-2.5 text-body-sm text-light-on-surface flex items-center justify-between">
              <span>Support ticket submitted. Our KL ops team will reply shortly.</span>
              <button
                type="button"
                onClick={() => setSubmittedBanner(false)}
                className="font-label text-label-sm text-light-primary ml-2"
              >
                OK
              </button>
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex flex-col gap-3">
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-md text-light-on-surface">
                Order Reference
              </span>
              <select
                value={effectiveOrderId}
                onChange={(e) => setSelectedOrderId(e.target.value)}
                disabled={orders.length === 0}
                className="w-full min-h-[44px] rounded-lg bg-light-surface-container-low border border-light-outline-variant px-3 py-2 text-body-md text-light-on-surface focus:border-light-primary focus:outline-none disabled:opacity-60"
              >
                {orders.length === 0 ? (
                  <option value="">No orders yet</option>
                ) : (
                  orders.map((o) => (
                    <option key={o.id} value={o.id}>
                      {o.id} — {o.restaurantName}
                    </option>
                  ))
                )}
              </select>
            </label>

            <label className="flex flex-col gap-1">
              <span className="font-label text-label-md text-light-on-surface">
                Issue Category
              </span>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full min-h-[44px] rounded-lg bg-light-surface-container-low border border-light-outline-variant px-3 py-2 text-body-md text-light-on-surface focus:border-light-primary focus:outline-none"
              >
                <option value="Rider ETA Inquiry">Rider ETA Inquiry</option>
                <option value="Missing or Wrong Item">Missing or Wrong Item</option>
                <option value="Halal / Allergen Verification">
                  Halal / Allergen Verification
                </option>
                <option value="FPX / DuitNow Payment Issue">
                  FPX / DuitNow Payment Issue
                </option>
              </select>
            </label>

            <label className="flex flex-col gap-1">
              <span className="font-label text-label-md text-light-on-surface">
                Details
              </span>
              <textarea
                rows={3}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Describe how we can help with your order..."
                className="w-full rounded-lg bg-light-surface-container-low border border-light-outline-variant px-3 py-2.5 text-body-md text-light-on-surface placeholder:text-light-on-surface-variant/70 focus:border-light-primary focus:outline-none"
              />
            </label>

            <button
              type="submit"
              disabled={!message.trim() || !effectiveOrderId}
              className="w-full min-h-[48px] rounded-full bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container disabled:opacity-45 transition-colors"
            >
              Submit Ticket
            </button>
          </form>
        </section>

        {/* Active Tickets */}
        <section className="rounded-xl bg-light-surface-container-lowest/85 backdrop-blur-xl border border-light-outline-variant p-4 shadow-sm flex flex-col gap-3">
          <h2 className="font-headline text-headline-sm text-light-on-surface">
            Recent Tickets
          </h2>

          {tickets.length === 0 ? (
            <p className="font-body text-body-sm text-light-on-surface-variant">
              No support tickets yet.
            </p>
          ) : (
            tickets.map((ticket) => (
              <div
                key={ticket.id}
                className="rounded-lg bg-light-surface-container-low border border-light-outline-variant p-3.5 flex flex-col gap-1.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-mono-md text-light-primary">
                    {ticket.id} • {ticket.orderId}
                  </span>
                  <span className="font-label text-label-sm px-2.5 py-0.5 rounded-full bg-light-secondary-container text-light-on-secondary-container">
                    {ticket.status}
                  </span>
                </div>
                <p className="font-label text-label-md text-light-on-surface">
                  {ticket.category}
                </p>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  {ticket.message}
                </p>
                <span className="font-body text-body-sm text-light-outline">
                  {ticket.createdAt}
                </span>
              </div>
            ))
          )}
        </section>
      </main>
    </div>
  );
}
