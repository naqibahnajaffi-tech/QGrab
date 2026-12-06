import { useEffect, useState } from 'react';
import { Language, OrderRecord, OrderStage } from '../types';
import { COPY, formatRM } from '../data/mockData';
import { KualaLumpurMap } from './KualaLumpurMap';

interface LiveTrackingViewProps {
  orders: OrderRecord[];
  activeOrderId: string;
  language: Language;
  onSelectOrder: (orderId: string) => void;
  onUpdateStage: (orderId: string, nextStage: OrderStage) => void;
  onBackToExplore: () => void;
  onRaiseSupportTicket: (orderId: string) => void;
}

export function LiveTrackingView({
  orders,
  activeOrderId,
  language,
  onSelectOrder,
  onUpdateStage,
  onBackToExplore,
  onRaiseSupportTicket,
}: LiveTrackingViewProps) {
  const order = orders.find((o) => o.id === activeOrderId) || orders[0];
  const [gpsAge, setGpsAge] = useState(8);
  const [showCallModal, setShowCallModal] = useState(false);
  const [riderCallNote, setRiderCallNote] = useState<string | null>(null);

  const t = COPY[language];

  useEffect(() => {
    const timer = window.setInterval(() => {
      setGpsAge((prev) => (prev >= 14 ? 2 : prev + 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  if (!order) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center gap-4">
        <span
          className="material-symbols-outlined text-[40px] text-light-primary"
          aria-hidden="true"
        >
          local_shipping
        </span>
        <p className="font-title text-title-md text-light-on-surface">
          No active orders yet
        </p>
        <button
          type="button"
          onClick={onBackToExplore}
          className="px-5 min-h-[44px] py-2.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-md"
        >
          {t.explore}
        </button>
      </div>
    );
  }

  const stageLabel = t.stages[order.stage];

  const badgeStyles: Record<OrderStage, { bg: string; icon: string }> = {
    0: { bg: 'bg-light-secondary text-light-on-secondary', icon: 'receipt_long' },
    1: { bg: 'bg-warning text-on-warning', icon: 'skillet' },
    2: { bg: 'bg-light-primary text-light-on-primary', icon: 'inventory_2' },
    3: { bg: 'bg-info text-on-info', icon: 'two_wheeler' },
    4: { bg: 'bg-success text-on-success', icon: 'check_circle' },
  };

  const headlineMap: Record<OrderStage, string> =
    language === 'EN'
      ? {
          0: `Order received by ${order.restaurantName}`,
          1: 'Kitchen is preparing your meal',
          2: 'Packed & waiting for rider pickup',
          3: `On the way to ${order.destinationArea}`,
          4: `Delivered to ${order.destinationArea}`,
        }
      : {
          0: `Pesanan diterima oleh ${order.restaurantName}`,
          1: 'Dapur sedang menyediakan makanan anda',
          2: 'Sedia dibungkus untuk diambil penghantar',
          3: `Dalam perjalanan ke ${order.destinationArea}`,
          4: `Telah dihantar ke ${order.destinationArea}`,
        };

  const activeBadge = badgeStyles[order.stage];
  const etaMinutesDisplay =
    order.stage === 4
      ? 0
      : Math.max(2, order.etaMinutes - Math.max(0, order.stage - 3) * 4);

  return (
    <div className="flex flex-col min-h-screen pb-28">
      {/* Contextual Glass Header */}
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
              Order {order.id}
            </h1>
            <p className="font-body text-body-sm text-light-on-surface-variant truncate">
              {order.restaurantName} → {order.destinationArea}
            </p>
          </div>

          <span
            role="status"
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full shrink-0 ${activeBadge.bg}`}
          >
            <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
              {activeBadge.icon}
            </span>
            <span className="font-label text-label-sm">{stageLabel}</span>
          </span>
        </div>
      </header>

      <main className="relative z-10 w-full max-w-6xl mx-auto px-gutter-md lg:px-gutter-xl pt-gutter-md lg:pt-gutter-lg flex flex-col gap-gutter-md">
        {/* Order Switcher when multiple orders exist */}
        {orders.length > 1 && (
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
            {orders.map((ord) => {
              const active = ord.id === order.id;
              return (
                <button
                  key={ord.id}
                  type="button"
                  onClick={() => onSelectOrder(ord.id)}
                  className={`px-3.5 min-h-[40px] py-1.5 rounded-full font-mono text-label-md transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-light-primary text-light-on-primary shadow-sm'
                      : 'bg-light-surface-container-lowest/80 border border-light-outline-variant text-light-on-surface hover:bg-light-surface-variant/60'
                  }`}
                >
                  {ord.id} • {ord.restaurantName}
                </button>
              );
            })}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-[1.2fr_1fr] gap-gutter-md lg:gap-gutter-lg lg:items-start">
          {/* Left Column: Live Map + Lifecycle + PIN */}
          <div className="flex flex-col gap-gutter-md">
            {/* Live Map Card */}
            <section className="relative rounded-xl overflow-hidden border border-light-outline-variant/70 shadow-sm h-64 md:h-80">
              <KualaLumpurMap
                mode="route"
                stage={order.stage}
                gpsAgeSeconds={gpsAge}
                etaMinutes={etaMinutesDisplay}
                distanceKm={order.distanceKm}
                restaurantLabel={order.restaurantName}
                destinationLabel={order.destinationArea}
              />
            </section>

            {/* Order Lifecycle Progress */}
            <section className="rounded-lg bg-light-surface-container-lowest/80 backdrop-blur-md border border-light-outline-variant/70 p-4 shadow-sm flex flex-col gap-3">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-title text-title-md text-light-on-surface">
                  {headlineMap[order.stage]}
                </h2>
                <span className="font-body text-body-sm text-light-on-surface-variant tabular-nums shrink-0">
                  {order.stage === 4 ? 'Completed' : `ETA ${order.etaTime}`}
                </span>
              </div>

              <div className="grid grid-cols-5 gap-1.5">
                {t.stages.map((label, idx) => {
                  const isDone = idx <= order.stage;
                  return (
                    <button
                      key={label}
                      type="button"
                      onClick={() => onUpdateStage(order.id, idx as OrderStage)}
                      className="flex flex-col gap-1 text-left group focus:outline-none"
                      title={`Set stage to ${label}`}
                    >
                      <div
                        className={`h-1.5 rounded-full transition-colors ${
                          isDone
                            ? 'bg-light-primary'
                            : 'bg-light-surface-container-high group-hover:bg-light-outline-variant'
                        }`}
                      />
                      <span
                        className={`font-label text-label-sm truncate ${
                          isDone
                            ? 'text-light-primary'
                            : 'text-light-on-surface-variant'
                        }`}
                      >
                        {label}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center justify-between pt-1">
                <span className="font-body text-body-sm text-light-on-surface-variant">
                  {order.stage < 4
                    ? 'Tap any step or advance rider progress'
                    : 'Order completed and verified with PIN'}
                </span>
                {order.stage < 4 ? (
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateStage(order.id, Math.min(4, order.stage + 1) as OrderStage)
                    }
                    className="px-3 min-h-[36px] py-1 rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm hover:bg-light-primary hover:text-light-on-primary transition-colors whitespace-nowrap"
                  >
                    Next Stage
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => onUpdateStage(order.id, 3)}
                    className="px-3 min-h-[36px] py-1 rounded-full bg-light-surface-container-low border border-light-outline-variant text-light-on-surface font-label text-label-sm hover:bg-light-surface-variant transition-colors whitespace-nowrap"
                  >
                    Replay Live
                  </button>
                )}
              </div>
            </section>

            {/* 4-Digit Handover Code Card */}
            <section className="rounded-lg bg-light-secondary-container/75 backdrop-blur-md border border-light-primary/30 p-4 shadow-sm flex items-center justify-between gap-4">
              <div className="flex flex-col gap-1">
                <span className="font-label text-label-md text-light-primary">
                  {t.handoverPin}
                </span>
                <p className="font-body text-body-sm text-light-on-secondary-container">
                  {t.handoverHint}
                </p>
              </div>
              <div className="px-4 py-2 rounded-md bg-light-surface-container-lowest border border-light-primary/40 shadow-sm shrink-0">
                <span className="font-mono text-mono-lg text-light-primary tabular-nums tracking-widest">
                  {order.handoverPin}
                </span>
              </div>
            </section>
          </div>

          {/* Right Column: Assigned Rider + Receipt Summary */}
          <div className="flex flex-col gap-gutter-md">
            {/* Assigned Rider Card */}
            <section className="rounded-lg bg-light-surface-container-lowest/80 backdrop-blur-md border border-light-outline-variant/70 p-4 shadow-sm flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <span className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-light-secondary-container text-light-on-secondary-container shrink-0">
                  <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
                    sports_motorsports
                  </span>
                </span>
                <div className="min-w-0">
                  <h3 className="font-title text-title-md text-light-on-surface truncate">
                    {order.riderName}
                  </h3>
                  <p className="font-body text-body-sm text-light-on-surface-variant">
                    {order.riderVehicle} • {order.riderPlate}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowCallModal(true)}
                aria-label={`Call rider ${order.riderName}`}
                className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] w-11 h-11 rounded-full bg-light-primary text-light-on-primary hover:bg-light-primary-container shrink-0 transition-colors"
              >
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  call
                </span>
              </button>
            </section>

            {riderCallNote && (
              <div className="rounded-lg bg-light-secondary-container/70 border border-light-primary/30 px-4 py-2.5 flex items-center justify-between gap-2 text-light-on-surface">
                <span className="font-body text-body-sm">{riderCallNote}</span>
                <button
                  type="button"
                  onClick={() => setRiderCallNote(null)}
                  className="font-label text-label-sm text-light-primary"
                >
                  Dismiss
                </button>
              </div>
            )}

            {/* Order Breakdown */}
            <section className="rounded-lg bg-light-surface-container-lowest/80 backdrop-blur-md border border-light-outline-variant/70 p-4 shadow-sm flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <h3 className="font-title text-title-md text-light-on-surface">
                  {t.receiptSummary}
                </h3>
                <span className="font-label text-label-sm px-2.5 py-1 rounded-full bg-light-secondary-container text-light-on-secondary-container">
                  {order.paymentMethod === 'ONLINE_MOCK' ? t.paidOnline : t.cashCod}
                </span>
              </div>

              {order.kitchenNote && (
                <p className="font-body text-body-sm text-light-on-surface-variant bg-light-surface-container-low rounded-md px-3 py-2">
                  Note: {order.kitchenNote}
                </p>
              )}

              <ul className="flex flex-col gap-1.5 text-body-md text-light-on-surface">
                {order.items.map((item) => (
                  <li key={item.itemId} className="flex justify-between">
                    <span>
                      {item.qty}x {item.name}
                    </span>
                    <span className="font-mono tabular-nums">
                      {formatRM(item.qty * item.priceSen)}
                    </span>
                  </li>
                ))}
              </ul>

              <dl className="flex flex-col gap-1.5 pt-2 border-t border-light-outline-variant/60 text-body-sm text-light-on-surface-variant">
                <div className="flex justify-between">
                  <dt>Subtotal</dt>
                  <dd className="font-mono tabular-nums">
                    {formatRM(order.subtotalSen)}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt>
                    {t.deliveryFee} ({order.distanceKm.toFixed(1)} km)
                  </dt>
                  <dd className="font-mono tabular-nums">
                    {formatRM(order.deliveryFeeSen)}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt>{t.platformFee}</dt>
                  <dd className="font-mono tabular-nums">
                    {formatRM(order.platformFeeSen)}
                  </dd>
                </div>
                {order.taxSen > 0 && (
                  <div className="flex justify-between">
                    <dt>{t.serviceTax}</dt>
                    <dd className="font-mono tabular-nums">
                      {formatRM(order.taxSen)}
                    </dd>
                  </div>
                )}
                {order.discountSen > 0 && (
                  <div className="flex justify-between text-success">
                    <dt>Promo ({order.promoCode || 'TEST5'})</dt>
                    <dd className="font-mono tabular-nums">
                      - {formatRM(order.discountSen)}
                    </dd>
                  </div>
                )}
                <div className="flex justify-between pt-2 border-t border-light-outline-variant/60 text-title-md text-light-on-surface">
                  <dt className="font-title">
                    {order.paymentMethod === 'ONLINE_MOCK' ? t.totalPaid : t.total}
                  </dt>
                  <dd className="font-mono text-light-primary tabular-nums">
                    {formatRM(order.totalSen)}
                  </dd>
                </div>
              </dl>

              <button
                type="button"
                onClick={() => onRaiseSupportTicket(order.id)}
                className="mt-1 w-full min-h-[44px] py-2.5 rounded-full border border-light-outline-variant text-light-on-surface font-label text-label-md hover:bg-light-surface-variant/60 transition-colors duration-state-change"
              >
                {t.needHelp}
              </button>
            </section>
          </div>
        </div>
      </main>

      {/* In-app Rider Call & Quick Message Sheet */}
      {showCallModal && (
        <div
          className="fixed inset-0 z-50 bg-light-on-surface/35 backdrop-blur-sm flex items-end md:items-center justify-center p-0 md:p-4"
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowCallModal(false);
          }}
        >
          <div className="w-full max-w-md rounded-t-xl md:rounded-xl bg-light-surface-container-lowest/95 backdrop-blur-xl border border-light-outline-variant p-5 shadow-xl flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-light-secondary-container text-light-on-secondary-container">
                  <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
                    sports_motorsports
                  </span>
                </span>
                <div>
                  <h3 className="font-title text-title-md text-light-on-surface">
                    {order.riderName}
                  </h3>
                  <p className="font-body text-body-sm text-light-on-surface-variant">
                    Masked call • +60 11-XXXX 001
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowCallModal(false)}
                aria-label="Close rider contact"
                className="min-w-[44px] min-h-[44px] rounded-full bg-light-surface-container-low flex items-center justify-center"
              >
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  close
                </span>
              </button>
            </div>

            <div className="flex flex-col gap-2">
              {[
                'Please leave at the guardhouse / lobby.',
                'I am waiting at the main entrance.',
                'Call me when you arrive.',
              ].map((msg) => (
                <button
                  key={msg}
                  type="button"
                  onClick={() => {
                    setRiderCallNote(`Message sent to ${order.riderName}: "${msg}"`);
                    setShowCallModal(false);
                  }}
                  className="text-left px-3.5 py-2.5 min-h-[44px] rounded-lg bg-light-surface-container-low border border-light-outline-variant text-body-md text-light-on-surface hover:border-light-primary transition-colors"
                >
                  {msg}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => {
                setRiderCallNote(`Connected masked call with ${order.riderName} (${order.riderPlate})`);
                setShowCallModal(false);
              }}
              className="w-full min-h-[48px] rounded-full bg-light-primary text-light-on-primary font-label text-label-lg flex items-center justify-center gap-2 hover:bg-light-primary-container transition-colors"
            >
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                call
              </span>
              <span>Start Masked Voice Call</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
