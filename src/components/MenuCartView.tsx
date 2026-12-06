import { useMemo, useState } from 'react';
import {
  DeliveryAddress,
  Language,
  PaymentMethod,
  Restaurant,
} from '../types';
import { COPY, formatRM } from '../data/mockData';
import { FoodImage } from './FoodImage';

interface MenuCartViewProps {
  restaurant: Restaurant;
  selectedAddress: DeliveryAddress;
  language: Language;
  cartQuantities: Record<string, number>;
  onUpdateQuantity: (itemId: string, delta: number) => void;
  onBack: () => void;
  onPlaceOrder: (payload: {
    restaurant: Restaurant;
    paymentMethod: PaymentMethod;
    promoCode: string;
    discountSen: number;
    kitchenNote: string;
    subtotalSen: number;
    deliveryFeeSen: number;
    platformFeeSen: number;
    taxSen: number;
    totalSen: number;
  }) => void;
}

export function MenuCartView({
  restaurant,
  language,
  cartQuantities,
  onUpdateQuantity,
  onBack,
  onPlaceOrder,
}: MenuCartViewProps) {
  const [selectedCategory, setSelectedCategory] = useState<'all' | 'Mains' | 'Drinks'>('all');
  const [kitchenNote, setKitchenNote] = useState('');
  const [promoInput, setPromoInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState('');
  const [promoDiscountSen, setPromoDiscountSen] = useState(0);
  const [promoMessage, setPromoMessage] = useState<{ text: string; ok: boolean } | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('ONLINE_MOCK');

  const t = COPY[language];
  const isClosed = restaurant.status === 'CLOSED';
  const isHalal = restaurant.halal === 'CERTIFIED';

  const visibleItems = useMemo(() => {
    if (selectedCategory === 'all') return restaurant.items;
    return restaurant.items.filter((item) => item.category === selectedCategory);
  }, [restaurant.items, selectedCategory]);

  const subtotalSen = useMemo(() => {
    return restaurant.items.reduce((sum, item) => {
      const qty = cartQuantities[item.id] || 0;
      return sum + qty * item.priceSen;
    }, 0);
  }, [restaurant.items, cartQuantities]);

  const totalItemCount = useMemo(() => {
    return restaurant.items.reduce((sum, item) => sum + (cartQuantities[item.id] || 0), 0);
  }, [restaurant.items, cartQuantities]);

  const platformFeeSen = subtotalSen > 0 ? 100 : 0;
  const deliveryFeeSen = subtotalSen > 0 ? restaurant.deliveryFeeSen : 0;
  const taxSen = Math.round(subtotalSen * restaurant.sstRate);
  const effectiveDiscountSen = subtotalSen >= 2000 ? promoDiscountSen : 0;
  const totalSen = Math.max(
    0,
    subtotalSen + deliveryFeeSen + platformFeeSen + taxSen - effectiveDiscountSen
  );

  const handleApplyPromo = () => {
    const code = promoInput.trim().toUpperCase();
    if (code === 'TEST5') {
      if (subtotalSen < 2000) {
        setPromoDiscountSen(500);
        setAppliedPromo('TEST5');
        setPromoMessage({
          text:
            language === 'EN'
              ? 'TEST5 saved — applies once food subtotal reaches RM 20.00'
              : 'TEST5 disimpan — digunakan apabila jumlah kecil capai RM 20.00',
          ok: true,
        });
      } else {
        setPromoDiscountSen(500);
        setAppliedPromo('TEST5');
        setPromoMessage({
          text:
            language === 'EN'
              ? 'Promo TEST5 applied (-RM 5.00)'
              : 'Promo TEST5 digunakan (-RM 5.00)',
          ok: true,
        });
      }
    } else {
      setPromoDiscountSen(0);
      setAppliedPromo('');
      setPromoMessage({
        text:
          language === 'EN'
            ? 'Invalid promo code. Try TEST5.'
            : 'Kod promo tidak sah. Cuba TEST5.',
        ok: false,
      });
    }
  };

  const canPlaceOrder = !isClosed && totalItemCount > 0;

  return (
    <div className="flex flex-col min-h-screen pb-28">
      {/* Contextual Glass Header */}
      <header className="sticky top-0 z-30 bg-light-surface-container-lowest/85 backdrop-blur-xl border-b border-light-outline-variant/60 px-gutter-md lg:px-gutter-xl py-3">
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBack}
            aria-label="Back to restaurants"
            className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] w-11 h-11 rounded-full bg-light-surface-container-lowest/80 border border-light-outline-variant text-light-on-surface hover:bg-light-surface-variant/60 shrink-0 transition-colors"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              arrow_back
            </span>
          </button>

          <div className="min-w-0 flex-1">
            <h1 className="font-title text-title-md text-light-on-surface truncate">
              {restaurant.name}
            </h1>
            <p className="font-body text-body-sm text-light-on-surface-variant truncate">
              {restaurant.halalCertNo
                ? `Cert: ${restaurant.halalCertNo} • Exp ${restaurant.halalCertExpiry}`
                : restaurant.sstRate > 0
                ? `${restaurant.cuisine} • SST Registered (${Math.round(
                    restaurant.sstRate * 100
                  )}%)`
                : `${restaurant.cuisine} • ${restaurant.shortAddress}`}
            </p>
          </div>

          {isHalal ? (
            <span
              role="status"
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-success text-on-success shrink-0"
            >
              <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                verified
              </span>
              <span className="font-label text-label-sm">{t.halalShort}</span>
            </span>
          ) : (
            <span
              role="status"
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-light-surface-container-low border border-light-outline-variant text-light-on-surface shrink-0"
            >
              <span
                className="material-symbols-outlined text-[14px] text-light-on-surface-variant"
                aria-hidden="true"
              >
                info
              </span>
              <span className="font-label text-label-sm">{t.notHalalShort}</span>
            </span>
          )}
        </div>
      </header>

      <main className="relative z-10 w-full max-w-6xl mx-auto px-gutter-md lg:px-gutter-xl pt-gutter-md lg:pt-gutter-lg grid grid-cols-1 lg:grid-cols-[1.35fr_1fr] gap-gutter-md lg:gap-gutter-lg lg:items-start">
        {/* Left Column: Hero, Tabs, Menu Items */}
        <div className="flex flex-col gap-gutter-md">
          {isClosed && (
            <div
              role="alert"
              className="rounded-lg bg-light-error-container border border-light-error/30 px-4 py-3 flex items-center justify-between gap-3 text-light-on-error-container"
            >
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  schedule
                </span>
                <span className="font-label text-label-md">
                  {restaurant.name} is currently closed ({t.opensAt} {restaurant.opensAt})
                </span>
              </div>
            </div>
          )}

          {/* Restaurant Hero Card */}
          <section className="rounded-lg bg-light-surface-container-lowest/80 backdrop-blur-md border border-light-outline-variant/70 overflow-hidden shadow-sm">
            <FoodImage
              src={restaurant.image}
              alt={`${restaurant.name} signature platter`}
              fallbackLabel={restaurant.name}
              className={`w-full h-36 md:h-48 object-cover ${isClosed ? 'grayscale' : ''}`}
            />
            <div className="p-3.5 flex items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-light-on-surface-variant">
                <span className="font-body text-body-sm">{restaurant.cuisine}</span>
                <span aria-hidden="true">•</span>
                <span className="font-body text-body-sm tabular-nums">
                  {restaurant.distanceKm.toFixed(1)} km
                </span>
                <span aria-hidden="true">•</span>
                <span className="font-body text-body-sm tabular-nums">
                  {restaurant.etaText}
                </span>
              </div>
              <span className="font-label text-label-sm text-light-primary shrink-0">
                {restaurant.sstRate > 0
                  ? `SST ${Math.round(restaurant.sstRate * 100)}%`
                  : 'No SST'}
              </span>
            </div>
          </section>

          {/* Category Tabs */}
          <div className="flex items-center gap-2" role="tablist" aria-label="Menu categories">
            {(
              [
                { id: 'all', label: t.allItems },
                { id: 'Mains', label: t.mains },
                { id: 'Drinks', label: t.drinks },
              ] as const
            ).map((tab) => {
              const active = selectedCategory === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedCategory(tab.id)}
                  className={`px-4 min-h-[40px] py-2 rounded-full font-label text-label-md transition-colors duration-state-change whitespace-nowrap ${
                    active
                      ? 'bg-light-primary text-light-on-primary shadow-sm'
                      : 'bg-light-surface-container-lowest/80 border border-light-outline-variant text-light-on-surface hover:bg-light-surface-variant/60'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Menu Items */}
          <section className="flex flex-col gap-3" aria-label="Menu items">
            {visibleItems.map((item) => {
              const qty = cartQuantities[item.id] || 0;
              return (
                <article
                  key={item.id}
                  className={`rounded-lg backdrop-blur-md border p-3.5 shadow-sm flex gap-3 items-start ${
                    item.soldOut
                      ? 'bg-light-surface-container-lowest/75 border-light-outline-variant/60'
                      : 'bg-light-surface-container-lowest/80 border-light-outline-variant/70'
                  }`}
                >
                  <FoodImage
                    src={item.image}
                    alt={item.name}
                    fallbackLabel={item.name}
                    className={`w-20 h-20 rounded-md object-cover shrink-0 ${
                      item.soldOut || isClosed ? 'grayscale' : ''
                    }`}
                  />

                  <div className="flex-1 min-w-0 flex flex-col gap-1.5">
                    <div className="flex items-start justify-between gap-2">
                      <h2 className="font-title text-title-md text-light-on-surface">
                        {item.name}
                      </h2>
                      <span
                        className={`font-mono text-mono-md tabular-nums shrink-0 ${
                          item.soldOut
                            ? 'text-light-on-surface-variant'
                            : 'text-light-primary'
                        }`}
                      >
                        {formatRM(item.priceSen)}
                      </span>
                    </div>

                    <p className="font-body text-body-sm text-light-on-surface-variant">
                      {t.allergens}: {item.allergens}
                    </p>

                    <div className="flex items-center justify-between pt-1">
                      <span className="font-label text-label-sm px-2 py-0.5 rounded-full bg-light-surface-variant text-light-on-surface-variant">
                        {item.category}
                      </span>

                      {item.soldOut ? (
                        <span
                          role="status"
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-light-error text-light-on-error"
                        >
                          <span
                            className="material-symbols-outlined text-[14px]"
                            aria-hidden="true"
                          >
                            block
                          </span>
                          <span className="font-label text-label-sm">{t.soldOut}</span>
                        </span>
                      ) : (
                        <div className="inline-flex items-center gap-2 rounded-full bg-light-surface-container-low border border-light-outline-variant px-1.5 py-1 min-h-[40px]">
                          <button
                            type="button"
                            disabled={isClosed || qty === 0}
                            onClick={() => onUpdateQuantity(item.id, -1)}
                            aria-label={`Decrease ${item.name} quantity`}
                            className="w-8 h-8 rounded-full bg-light-surface-container-lowest text-light-on-surface font-label text-label-md flex items-center justify-center disabled:opacity-40 hover:bg-light-surface-variant transition-colors"
                          >
                            -
                          </button>
                          <span className="font-mono text-mono-md tabular-nums px-1 min-w-[1.25rem] text-center">
                            {qty}
                          </span>
                          <button
                            type="button"
                            disabled={isClosed}
                            onClick={() => onUpdateQuantity(item.id, 1)}
                            aria-label={`Increase ${item.name} quantity`}
                            className="w-8 h-8 rounded-full bg-light-primary text-light-on-primary font-label text-label-md flex items-center justify-center disabled:opacity-40 hover:bg-light-primary-container transition-colors"
                          >
                            +
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </section>
        </div>

        {/* Right Column: Order Summary Glass Card */}
        <section className="rounded-xl bg-light-surface-container-lowest/85 backdrop-blur-xl border border-light-outline-variant p-4 shadow-md flex flex-col gap-4 lg:sticky lg:top-20">
          <div className="flex items-center justify-between">
            <h2 className="font-headline text-headline-sm text-light-on-surface">
              {t.orderSummary}
            </h2>
            <span className="font-label text-label-sm text-light-primary">
              {restaurant.sstRate > 0 ? t.sstApplied : t.quoteVerified}
            </span>
          </div>

          {/* Kitchen Note */}
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-md text-light-on-surface">
              {t.kitchenNote}
            </span>
            <input
              type="text"
              value={kitchenNote}
              onChange={(e) => setKitchenNote(e.target.value)}
              placeholder={t.kitchenNotePlaceholder}
              className="w-full min-h-[44px] rounded-full bg-light-surface-container-low border border-light-outline-variant px-3.5 py-2 text-body-md text-light-on-surface placeholder:text-light-on-surface-variant/70 focus:border-light-primary focus-visible:ring-2 focus-visible:ring-light-primary focus:outline-none"
            />
          </label>

          {/* Promo Code */}
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={promoInput}
                onChange={(e) => setPromoInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleApplyPromo();
                }}
                placeholder={t.promoPlaceholder}
                className="flex-1 min-w-0 min-h-[44px] rounded-full bg-light-surface-container-low border border-light-outline-variant px-3.5 py-2 text-body-md text-light-on-surface placeholder:text-light-on-surface-variant/70 focus:border-light-primary focus-visible:ring-2 focus-visible:ring-light-primary focus:outline-none"
              />
              <button
                type="button"
                onClick={handleApplyPromo}
                className="px-4 min-h-[44px] py-2 rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-label-md hover:bg-light-primary hover:text-light-on-primary transition-colors duration-state-change shrink-0"
              >
                {t.apply}
              </button>
            </div>
            {promoMessage && (
              <p
                className={`font-body text-body-sm ${
                  promoMessage.ok ? 'text-success' : 'text-light-error'
                }`}
              >
                {promoMessage.text}
              </p>
            )}
          </div>

          {/* Payment Method */}
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setPaymentMethod('ONLINE_MOCK')}
              className={`px-3 min-h-[44px] py-2.5 rounded-md border font-label text-label-md flex items-center justify-center gap-1.5 transition-colors ${
                paymentMethod === 'ONLINE_MOCK'
                  ? 'border-light-primary bg-light-secondary-container/60 text-light-on-surface'
                  : 'border-light-outline-variant bg-light-surface-container-low text-light-on-surface-variant hover:border-light-primary/60'
              }`}
            >
              <span
                className={`material-symbols-outlined text-[18px] ${
                  paymentMethod === 'ONLINE_MOCK' ? 'text-light-primary' : ''
                }`}
                aria-hidden="true"
              >
                qr_code_2
              </span>
              <span className="whitespace-nowrap">FPX / DuitNow</span>
            </button>

            <button
              type="button"
              onClick={() => setPaymentMethod('COD')}
              className={`px-3 min-h-[44px] py-2.5 rounded-md border font-label text-label-md flex items-center justify-center gap-1.5 transition-colors ${
                paymentMethod === 'COD'
                  ? 'border-light-primary bg-light-secondary-container/60 text-light-on-surface'
                  : 'border-light-outline-variant bg-light-surface-container-low text-light-on-surface-variant hover:border-light-primary/60'
              }`}
            >
              <span
                className={`material-symbols-outlined text-[18px] ${
                  paymentMethod === 'COD' ? 'text-light-primary' : ''
                }`}
                aria-hidden="true"
              >
                payments
              </span>
              <span className="whitespace-nowrap">Cash (COD)</span>
            </button>
          </div>

          {/* Breakdown */}
          <dl className="flex flex-col gap-2 pt-2 border-t border-light-outline-variant/60 text-body-md">
            <div className="flex justify-between">
              <dt className="text-light-on-surface-variant">{t.foodSubtotal}</dt>
              <dd className="font-mono tabular-nums text-light-on-surface">
                {formatRM(subtotalSen)}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-light-on-surface-variant">
                {t.deliveryFee} ({restaurant.distanceKm.toFixed(1)} km)
              </dt>
              <dd className="font-mono tabular-nums text-light-on-surface">
                {formatRM(deliveryFeeSen)}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-light-on-surface-variant">{t.platformFee}</dt>
              <dd className="font-mono tabular-nums text-light-on-surface">
                {formatRM(platformFeeSen)}
              </dd>
            </div>
            {restaurant.sstRate > 0 && (
              <div className="flex justify-between">
                <dt className="text-light-on-surface-variant">{t.serviceTax}</dt>
                <dd className="font-mono tabular-nums text-light-on-surface">
                  {formatRM(taxSen)}
                </dd>
              </div>
            )}
            {effectiveDiscountSen > 0 && (
              <div className="flex justify-between text-success">
                <dt>Promo ({appliedPromo})</dt>
                <dd className="font-mono tabular-nums">
                  - {formatRM(effectiveDiscountSen)}
                </dd>
              </div>
            )}
            <div className="flex justify-between pt-2 border-t border-light-outline-variant/60">
              <dt className="font-title text-title-md text-light-on-surface">
                {t.total}
              </dt>
              <dd className="font-mono text-mono-lg text-light-primary tabular-nums">
                {formatRM(totalSen)}
              </dd>
            </div>
          </dl>

          <button
            type="button"
            disabled={!canPlaceOrder}
            onClick={() =>
              onPlaceOrder({
                restaurant,
                paymentMethod,
                promoCode: effectiveDiscountSen > 0 ? appliedPromo : '',
                discountSen: effectiveDiscountSen,
                kitchenNote: kitchenNote.trim(),
                subtotalSen,
                deliveryFeeSen,
                platformFeeSen,
                taxSen,
                totalSen,
              })
            }
            className="w-full min-h-[48px] px-5 py-3 rounded-full bg-light-primary text-light-on-primary shadow-md hover:bg-light-primary-container disabled:opacity-45 disabled:cursor-not-allowed transition-colors duration-state-change flex items-center justify-center gap-2 font-label text-label-lg"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              shopping_bag
            </span>
            <span>
              {isClosed
                ? t.closed
                : totalItemCount === 0
                ? 'Select items to order'
                : `${t.placeOrder} — ${formatRM(totalSen)}`}
            </span>
          </button>
        </section>
      </main>
    </div>
  );
}
