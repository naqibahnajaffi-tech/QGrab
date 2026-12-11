import { useMemo, useState } from 'react';
import {
  AuthUser,
  DeliveryAddress,
  Language,
  Restaurant,
} from '../types';
import { COPY, formatRM } from '../data/mockData';
import { FoodImage } from './FoodImage';

type FilterKey = 'all' | 'halal' | 'rated' | 'Malay' | 'Chinese' | 'Indian';

interface DiscoveryViewProps {
  restaurants: Restaurant[];
  selectedAddress: DeliveryAddress;
  language: Language;
  authUser: AuthUser | null;
  onToggleLanguage: () => void;
  onOpenAddressPicker: () => void;
  onSelectRestaurant: (restaurantId: string) => void;
  onOpenAccount: () => void;
}

export function DiscoveryView({
  restaurants,
  selectedAddress,
  language,
  authUser,
  onToggleLanguage,
  onOpenAddressPicker,
  onSelectRestaurant,
  onOpenAccount,
}: DiscoveryViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<FilterKey>('all');

  const t = COPY[language];

  const filteredRestaurants = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return restaurants.filter((r) => {
      const matchesQuery =
        !q ||
        r.name.toLowerCase().includes(q) ||
        r.cuisine.toLowerCase().includes(q) ||
        r.items.some((item) => item.name.toLowerCase().includes(q));

      let matchesChip = true;
      if (activeFilter === 'halal') matchesChip = r.halal === 'CERTIFIED';
      else if (activeFilter === 'rated') matchesChip = r.rating >= 4.6;
      else if (activeFilter !== 'all') matchesChip = r.cuisine === activeFilter;

      return matchesQuery && matchesChip;
    });
  }, [restaurants, searchQuery, activeFilter]);

  const filterOptions: { key: FilterKey; label: string; icon?: 'halal' | 'star' }[] = [
    { key: 'all', label: t.all },
    { key: 'halal', label: t.halalCertified, icon: 'halal' },
    { key: 'rated', label: '4.6+', icon: 'star' },
    { key: 'Malay', label: 'Malay' },
    { key: 'Chinese', label: 'Chinese' },
    { key: 'Indian', label: 'Indian' },
  ];

  return (
    <div className="flex flex-col min-h-screen pb-24">
      {/* Sticky Frosted Glass Header */}
      <header className="sticky top-0 z-30 bg-light-surface-container-lowest/85 backdrop-blur-xl border-b border-light-outline-variant/60 px-gutter-md lg:px-gutter-xl py-3">
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onOpenAddressPicker}
            className="flex items-center gap-2.5 text-left min-w-0 flex-1 max-w-md rounded-full py-1 pr-3 min-h-[44px] hover:bg-light-surface-variant/50 transition-colors duration-state-change"
          >
            <span className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-light-primary text-light-on-primary shadow-sm shrink-0">
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                location_on
              </span>
            </span>
            <div className="min-w-0">
              <div className="flex items-center gap-1">
                <span className="font-label text-label-sm text-light-primary whitespace-nowrap">
                  {t.deliveringTo} {selectedAddress.label}
                </span>
                <span
                  className="material-symbols-outlined text-[16px] text-light-primary"
                  aria-hidden="true"
                >
                  expand_more
                </span>
              </div>
              <p className="font-title text-title-md text-light-on-surface truncate">
                {selectedAddress.shortArea}
              </p>
            </div>
          </button>

          <div className="flex items-center gap-2 shrink-0">
            {/* EN / BM Language Toggle */}
            <button
              type="button"
              onClick={onToggleLanguage}
              className="inline-flex items-center gap-1.5 px-3 min-h-[44px] rounded-full bg-light-surface-container-lowest/80 backdrop-blur-md border border-light-outline-variant text-light-on-surface hover:bg-light-surface-variant/60 transition-colors duration-state-change shrink-0 whitespace-nowrap"
              aria-label="Switch language"
            >
              <span
                className="material-symbols-outlined text-[16px] text-light-primary"
                aria-hidden="true"
              >
                translate
              </span>
              <span className="font-label text-label-md">{language}</span>
            </button>

            {/* Sign In / Account Trigger */}
            <button
              type="button"
              onClick={onOpenAccount}
              className={`inline-flex items-center gap-1.5 px-3.5 min-h-[44px] rounded-full font-label text-label-md transition-colors duration-state-change shrink-0 whitespace-nowrap ${
                authUser
                  ? 'bg-light-secondary-container text-light-on-secondary-container hover:bg-light-primary hover:text-light-on-primary'
                  : 'bg-light-primary text-light-on-primary shadow-sm hover:bg-light-primary-container'
              }`}
            >
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                {authUser ? 'person' : 'login'}
              </span>
              <span className="max-w-[96px] truncate">
                {authUser ? authUser.name.split(' ')[0] : t.signIn}
              </span>
            </button>
          </div>
        </div>
      </header>

      <main className="relative z-10 w-full max-w-6xl mx-auto px-gutter-md lg:px-gutter-xl pt-gutter-md lg:pt-gutter-lg flex flex-col gap-gutter-md">
        {/* Brand Greeting & Pilot Radius */}
        <section className="flex items-end justify-between gap-2">
          <div>
            <h1 className="font-headline text-display-lg-mobile md:text-headline-lg text-light-on-surface text-balance">
              SedapRoute KL
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant">
              {t.subtitle}
            </p>
          </div>
          <span className="font-label text-label-sm px-2.5 py-1 rounded-full bg-light-secondary-container text-light-on-surface shrink-0 whitespace-nowrap">
            {filteredRestaurants.length} {t.nearby}
          </span>
        </section>

        {/* Glass Search Bar & Filter Chips */}
        <div className="flex flex-col lg:flex-row lg:items-center gap-3">
          <section className="lg:w-96 shrink-0">
            <label className="flex flex-col gap-1.5">
              <span className="sr-only">Search Klang Valley restaurants</span>
              <div className="relative flex items-center">
                <span
                  aria-hidden="true"
                  className="material-symbols-outlined text-[20px] text-light-on-surface-variant absolute left-3.5 pointer-events-none"
                >
                  search
                </span>
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t.searchPlaceholder}
                  className="w-full min-h-[44px] rounded-full bg-light-surface-container-lowest/85 backdrop-blur-md border border-light-outline-variant pl-10 pr-4 py-2.5 text-body-md text-light-on-surface placeholder:text-light-on-surface-variant/70 focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none"
                />
              </div>
            </label>
          </section>

          {/* Filter Chips */}
          <section
            aria-label="Restaurant filters"
            className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 lg:pb-0"
          >
            {filterOptions.map((chip) => {
              const isActive = activeFilter === chip.key;
              return (
                <button
                  key={chip.key}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => setActiveFilter(chip.key)}
                  className={`shrink-0 inline-flex items-center gap-1.5 px-3.5 min-h-[40px] py-2 rounded-full transition-colors duration-state-change whitespace-nowrap ${
                    isActive
                      ? 'bg-light-primary text-light-on-primary shadow-sm'
                      : 'bg-light-surface-container-lowest/80 backdrop-blur-md border border-light-outline-variant text-light-on-surface hover:bg-light-surface-variant/60'
                  }`}
                >
                  {chip.icon === 'halal' && (
                    <span
                      className={`material-symbols-outlined text-[16px] ${
                        isActive ? 'text-light-on-primary' : 'text-success'
                      }`}
                      aria-hidden="true"
                    >
                      verified
                    </span>
                  )}
                  {chip.icon === 'star' && (
                    <span
                      className={`material-symbols-outlined text-[16px] icon-filled ${
                        isActive ? 'text-light-on-primary' : 'text-light-tertiary'
                      }`}
                      aria-hidden="true"
                    >
                      star
                    </span>
                  )}
                  <span className="font-label text-label-md">{chip.label}</span>
                </button>
              );
            })}
          </section>
        </div>

        {/* Restaurant Cards Grid */}
        {filteredRestaurants.length === 0 ? (
          <section className="rounded-xl bg-light-surface-container-lowest/80 backdrop-blur-md border border-light-outline-variant/70 p-8 text-center flex flex-col items-center gap-3">
            <span
              className="material-symbols-outlined text-[36px] text-light-on-surface-variant"
              aria-hidden="true"
            >
              storefront
            </span>
            <p className="font-body text-body-md text-light-on-surface-variant">
              {t.noResults}
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setActiveFilter('all');
              }}
              className="px-4 min-h-[44px] py-2 rounded-full bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container transition-colors"
            >
              {t.resetFilters}
            </button>
          </section>
        ) : (
          <section
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-md"
            aria-label="Nearby restaurants"
          >
            {filteredRestaurants.map((restaurant) => {
              const isOpen = restaurant.status === 'OPEN';
              const isHalal = restaurant.halal === 'CERTIFIED';

              return (
                <button
                  key={restaurant.id}
                  type="button"
                  onClick={() => onSelectRestaurant(restaurant.id)}
                  className={`text-left group rounded-xl backdrop-blur-md border overflow-hidden shadow-sm transition-all duration-state-change flex flex-col ${
                    isOpen
                      ? 'bg-light-surface-container-lowest/80 border-light-outline-variant/70 hover:border-light-primary/60 hover:shadow-md'
                      : 'bg-light-surface-container-lowest/65 border-light-outline-variant/60 opacity-85 hover:opacity-100'
                  }`}
                >
                  <div
                    className={`relative w-full overflow-hidden ${
                      isOpen ? 'h-44' : 'h-40 md:h-44'
                    }`}
                  >
                    <FoodImage
                      src={restaurant.image}
                      alt={restaurant.name}
                      fallbackLabel={restaurant.name}
                      className={`w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02] ${
                        !isOpen ? 'grayscale' : ''
                      }`}
                    />

                    {/* Top Left Status / Halal Pill */}
                    <div className="absolute top-3 left-3 flex items-center gap-2">
                      {!isOpen ? (
                        <span
                          role="status"
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-light-error text-light-on-error shadow-sm"
                        >
                          <span
                            className="material-symbols-outlined text-[14px]"
                            aria-hidden="true"
                          >
                            schedule
                          </span>
                          <span className="font-label text-label-sm">{t.closed}</span>
                        </span>
                      ) : isHalal ? (
                        <span
                          role="status"
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-success text-on-success shadow-sm"
                        >
                          <span
                            className="material-symbols-outlined text-[14px]"
                            aria-hidden="true"
                          >
                            verified
                          </span>
                          <span className="font-label text-label-sm">
                            {t.halalCertified}
                          </span>
                        </span>
                      ) : (
                        <span
                          role="status"
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-light-surface-container-lowest/90 backdrop-blur-md border border-light-outline-variant text-light-on-surface"
                        >
                          <span
                            className="material-symbols-outlined text-[14px] text-light-on-surface-variant"
                            aria-hidden="true"
                          >
                            info
                          </span>
                          <span className="font-label text-label-sm">
                            {t.notHalalCertified}
                          </span>
                        </span>
                      )}
                    </div>

                    {/* Rating overlay */}
                    {isOpen && (
                      <div className="absolute bottom-3 right-3 px-2.5 py-1 rounded-full bg-light-surface-container-lowest/90 backdrop-blur-md border border-light-outline-variant/60 flex items-center gap-1">
                        <span
                          className="material-symbols-outlined text-[14px] text-light-tertiary icon-filled"
                          aria-hidden="true"
                        >
                          star
                        </span>
                        <span className="font-label text-label-sm text-light-on-surface tabular-nums">
                          {restaurant.rating.toFixed(1)}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="p-4 flex flex-col gap-2 w-full">
                    <div className="flex items-start justify-between gap-2">
                      <h2 className="font-title text-title-md text-light-on-surface group-hover:text-light-primary transition-colors">
                        {restaurant.name}
                      </h2>
                      {isOpen ? (
                        <span className="font-label text-label-sm px-2.5 py-0.5 rounded-full bg-light-secondary-container text-light-on-secondary-container shrink-0">
                          {t.open}
                        </span>
                      ) : (
                        <span className="font-label text-label-sm text-light-on-surface-variant shrink-0">
                          {t.opensAt} {restaurant.opensAt}
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-light-on-surface-variant">
                      <span className="font-body text-body-sm">
                        {restaurant.cuisine}
                        {restaurant.sstRate > 0
                          ? ` • SST ${Math.round(restaurant.sstRate * 100)}%`
                          : !isOpen && !isHalal
                          ? ` • ${t.notHalalCertified}`
                          : ''}
                      </span>
                      <span aria-hidden="true">•</span>
                      <span className="font-body text-body-sm tabular-nums">
                        {restaurant.distanceKm.toFixed(1)} km
                      </span>
                      {isOpen && (
                        <>
                          <span aria-hidden="true">•</span>
                          <span className="font-body text-body-sm tabular-nums">
                            {restaurant.etaText}
                          </span>
                        </>
                      )}
                      <span aria-hidden="true">•</span>
                      <span
                        className={`font-mono text-mono-md tabular-nums ${
                          isOpen
                            ? 'text-light-primary'
                            : 'text-light-on-surface-variant'
                        }`}
                      >
                        {formatRM(restaurant.deliveryFeeSen)}
                      </span>
                    </div>
                  </div>
                </button>
              );
            })}
          </section>
        )}
      </main>
    </div>
  );
}
