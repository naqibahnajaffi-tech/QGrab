import {
  DeliveryAddress,
  Language,
  OrderRecord,
  UserProfile,
} from '../types';
import { formatRM } from '../data/mockData';

interface ProfileViewProps {
  profiles: UserProfile[];
  activeProfile: UserProfile;
  addresses: DeliveryAddress[];
  selectedAddress: DeliveryAddress;
  orders: OrderRecord[];
  language: Language;
  onSelectProfile: (profileId: string) => void;
  onSelectAddress: (addr: DeliveryAddress) => void;
  onToggleLanguage: () => void;
  onOpenOrder: (orderId: string) => void;
}

export function ProfileView({
  profiles,
  activeProfile,
  addresses,
  selectedAddress,
  orders,
  language,
  onSelectProfile,
  onSelectAddress,
  onToggleLanguage,
  onOpenOrder,
}: ProfileViewProps) {
  return (
    <div className="flex flex-col min-h-screen pb-28">
      <header className="sticky top-0 z-30 bg-light-surface-container-lowest/85 backdrop-blur-xl border-b border-light-outline-variant/60 px-gutter-md lg:px-gutter-xl py-3">
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-3">
          <div>
            <h1 className="font-title text-title-md text-light-on-surface">
              {activeProfile.name}
            </h1>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              {activeProfile.phone} • {activeProfile.email}
            </p>
          </div>
          <button
            type="button"
            onClick={onToggleLanguage}
            className="inline-flex items-center gap-1.5 px-3.5 min-h-[44px] rounded-full bg-light-surface-container-lowest/80 border border-light-outline-variant text-light-on-surface hover:bg-light-surface-variant/60 transition-colors shrink-0"
          >
            <span className="material-symbols-outlined text-[16px] text-light-primary" aria-hidden="true">
              translate
            </span>
            <span className="font-label text-label-md">{language}</span>
          </button>
        </div>
      </header>

      <main className="relative z-10 w-full max-w-6xl mx-auto px-gutter-md lg:px-gutter-xl pt-gutter-md lg:pt-gutter-lg grid grid-cols-1 lg:grid-cols-2 gap-gutter-md lg:gap-gutter-lg lg:items-start">
        <div className="flex flex-col gap-gutter-md">
          {/* Customer Profile Switcher (Aisyah / Wei Jie per Stitch designs) */}
          <section className="rounded-xl bg-light-surface-container-lowest/85 backdrop-blur-xl border border-light-outline-variant p-4 shadow-sm flex flex-col gap-3">
            <h2 className="font-headline text-headline-sm text-light-on-surface">
              Customer Account
            </h2>
            <div className="grid grid-cols-2 gap-2">
              {profiles.map((p) => {
                const active = p.id === activeProfile.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => onSelectProfile(p.id)}
                    className={`p-3 min-h-[56px] rounded-lg border text-left transition-colors ${
                      active
                        ? 'border-light-primary bg-light-secondary-container/60 text-light-on-surface'
                        : 'border-light-outline-variant bg-light-surface-container-low text-light-on-surface-variant hover:border-light-primary/60'
                    }`}
                  >
                    <p className="font-title text-title-md text-light-on-surface">
                      {p.name}
                    </p>
                    <p className="font-body text-body-sm text-light-on-surface-variant truncate">
                      {p.email}
                    </p>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Saved Addresses */}
          <section className="rounded-xl bg-light-surface-container-lowest/85 backdrop-blur-xl border border-light-outline-variant p-4 shadow-sm flex flex-col gap-2.5">
            <h2 className="font-headline text-headline-sm text-light-on-surface">
              Saved Addresses
            </h2>
            {addresses.map((addr) => {
              const active = addr.id === selectedAddress.id;
              return (
                <button
                  key={addr.id}
                  type="button"
                  onClick={() => onSelectAddress(addr)}
                  className={`p-3 min-h-[52px] rounded-lg border text-left flex items-center justify-between transition-colors ${
                    active
                      ? 'border-light-primary bg-light-secondary-container/60'
                      : 'border-light-outline-variant bg-light-surface-container-low hover:border-light-primary/60'
                  }`}
                >
                  <div>
                    <p className="font-label text-label-md text-light-on-surface">
                      {addr.label}
                    </p>
                    <p className="font-body text-body-sm text-light-on-surface-variant">
                      {addr.fullAddress}
                    </p>
                  </div>
                  {active && (
                    <span className="material-symbols-outlined text-[20px] text-light-primary" aria-hidden="true">
                      check_circle
                    </span>
                  )}
                </button>
              );
            })}
          </section>
        </div>

        {/* Order History */}
        <section className="rounded-xl bg-light-surface-container-lowest/85 backdrop-blur-xl border border-light-outline-variant p-4 shadow-sm flex flex-col gap-3">
          <h2 className="font-headline text-headline-sm text-light-on-surface">
            Recent Orders
          </h2>
          {orders.map((ord) => (
            <button
              key={ord.id}
              type="button"
              onClick={() => onOpenOrder(ord.id)}
              className="text-left p-3.5 rounded-lg bg-light-surface-container-low border border-light-outline-variant hover:border-light-primary transition-colors flex items-center justify-between gap-3"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-mono-md text-light-primary">
                    {ord.id}
                  </span>
                  <span className="font-body text-body-sm text-light-on-surface-variant">
                    • {ord.createdAt}
                  </span>
                </div>
                <p className="font-title text-title-md text-light-on-surface truncate">
                  {ord.restaurantName}
                </p>
                <p className="font-body text-body-sm text-light-on-surface-variant truncate">
                  {ord.destinationArea}
                </p>
              </div>
              <div className="text-right shrink-0">
                <p className="font-mono text-mono-md text-light-primary tabular-nums">
                  {formatRM(ord.totalSen)}
                </p>
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  Track →
                </span>
              </div>
            </button>
          ))}
        </section>
      </main>
    </div>
  );
}
