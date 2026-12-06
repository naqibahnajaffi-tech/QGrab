import { useState } from 'react';
import {
  DeliveryAddress,
  Language,
  NavTab,
  OrderRecord,
  OrderStage,
  PaymentMethod,
  Restaurant,
  ScreenMode,
  SupportTicket,
} from './types';
import {
  COPY,
  INITIAL_ORDERS,
  INITIAL_TICKETS,
  RESTAURANTS,
  SAVED_ADDRESSES,
  USER_PROFILES,
} from './data/mockData';
import { DiscoveryView } from './components/DiscoveryView';
import { MenuCartView } from './components/MenuCartView';
import { LiveTrackingView } from './components/LiveTrackingView';
import { SupportView } from './components/SupportView';
import { ProfileView } from './components/ProfileView';
import { AddressPickerModal } from './components/AddressPickerModal';

export default function App() {
  const [screen, setScreen] = useState<ScreenMode>({ view: 'explore' });
  const [language, setLanguage] = useState<Language>('EN');
  const [selectedAddress, setSelectedAddress] = useState<DeliveryAddress>(
    SAVED_ADDRESSES[0]
  );
  const [isAddressModalOpen, setIsAddressModalOpen] = useState(false);

  const [cartsByRestaurant, setCartsByRestaurant] = useState<
    Record<string, Record<string, number>>
  >({
    r01: { m01: 2, m03: 2 },
    r02: { m04: 1, m05: 2 },
    r03: {},
  });

  const [orders, setOrders] = useState<OrderRecord[]>(INITIAL_ORDERS);
  const [activeOrderId, setActiveOrderId] = useState<string>(INITIAL_ORDERS[0].id);
  const [tickets, setTickets] = useState<SupportTicket[]>(INITIAL_TICKETS);
  const [supportOrderId, setSupportOrderId] = useState<string>(INITIAL_ORDERS[0].id);
  const [activeProfileId, setActiveProfileId] = useState<string>(USER_PROFILES[0].id);

  const activeProfile =
    USER_PROFILES.find((p) => p.id === activeProfileId) || USER_PROFILES[0];

  const t = COPY[language];

  const handleUpdateQuantity = (restaurantId: string, itemId: string, delta: number) => {
    setCartsByRestaurant((prev) => {
      const current = prev[restaurantId] || {};
      const nextQty = Math.max(0, (current[itemId] || 0) + delta);
      return {
        ...prev,
        [restaurantId]: {
          ...current,
          [itemId]: nextQty,
        },
      };
    });
  };

  const handlePlaceOrder = (payload: {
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
  }) => {
    const qtyMap = cartsByRestaurant[payload.restaurant.id] || {};
    const items = payload.restaurant.items
      .filter((item) => (qtyMap[item.id] || 0) > 0)
      .map((item) => ({
        itemId: item.id,
        name: item.name,
        qty: qtyMap[item.id],
        priceSen: item.priceSen,
      }));

    const nextNum = 1002 + orders.length;
    const newId = `ORD-${nextNum}`;
    const pin = String(Math.floor(1000 + Math.random() * 9000));
    const areaShort = selectedAddress.shortArea.split(',')[0];

    const now = new Date();
    const etaDate = new Date(now.getTime() + 18 * 60000);
    const pad = (n: number) => String(n).padStart(2, '0');
    const createdAt = `${pad(now.getHours())}:${pad(now.getMinutes())}`;
    const etaTime = `${pad(etaDate.getHours())}:${pad(etaDate.getMinutes())}`;

    const newOrder: OrderRecord = {
      id: newId,
      restaurantId: payload.restaurant.id,
      restaurantName: payload.restaurant.name,
      destinationArea: areaShort,
      destinationFull: selectedAddress.fullAddress,
      stage: 0,
      etaTime,
      etaMinutes: 18,
      distanceKm: payload.restaurant.distanceKm,
      handoverPin: pin,
      riderName: 'Hafiz Test',
      riderVehicle: 'Motorcycle',
      riderPlate: 'TEST001',
      paymentMethod: payload.paymentMethod,
      items,
      subtotalSen: payload.subtotalSen,
      deliveryFeeSen: payload.deliveryFeeSen,
      platformFeeSen: payload.platformFeeSen,
      taxSen: payload.taxSen,
      discountSen: payload.discountSen,
      promoCode: payload.promoCode || undefined,
      kitchenNote: payload.kitchenNote || undefined,
      totalSen: payload.totalSen,
      createdAt,
    };

    setOrders((prev) => [newOrder, ...prev]);
    setActiveOrderId(newId);
    setScreen({ view: 'track' });
  };

  const handleUpdateOrderStage = (orderId: string, nextStage: OrderStage) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, stage: nextStage } : o))
    );
  };

  const handleCreateTicket = (orderId: string, category: string, message: string) => {
    const newTicket: SupportTicket = {
      id: `TKT-${204 + tickets.length}`,
      orderId,
      category,
      message,
      status: 'Open',
      createdAt: 'Just now',
    };
    setTickets((prev) => [newTicket, ...prev]);
  };

  const activeNavTab: NavTab =
    screen.view === 'menu' ? 'explore' : screen.view;

  const selectedRestaurant =
    screen.view === 'menu'
      ? RESTAURANTS.find((r) => r.id === screen.restaurantId) || RESTAURANTS[0]
      : null;

  return (
    <div className="relative min-h-screen w-full bg-gradient-to-br from-light-surface via-light-surface-variant to-light-secondary-container/50 overflow-x-hidden">
      {/* Ambient light-mode glass washes */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-24 -right-16 w-96 h-96 rounded-full bg-light-primary-container/15 blur-3xl" />
        <div className="absolute top-72 -left-24 w-96 h-96 rounded-full bg-light-tertiary-container/12 blur-3xl" />
      </div>

      {/* Screen Content */}
      {screen.view === 'explore' && (
        <DiscoveryView
          restaurants={RESTAURANTS}
          selectedAddress={selectedAddress}
          language={language}
          onToggleLanguage={() => setLanguage((l) => (l === 'EN' ? 'BM' : 'EN'))}
          onOpenAddressPicker={() => setIsAddressModalOpen(true)}
          onSelectRestaurant={(restaurantId) => {
            setScreen({ view: 'menu', restaurantId });
          }}
        />
      )}

      {screen.view === 'menu' && selectedRestaurant && (
        <MenuCartView
          restaurant={selectedRestaurant}
          selectedAddress={selectedAddress}
          language={language}
          cartQuantities={cartsByRestaurant[selectedRestaurant.id] || {}}
          onUpdateQuantity={(itemId, delta) =>
            handleUpdateQuantity(selectedRestaurant.id, itemId, delta)
          }
          onBack={() => setScreen({ view: 'explore' })}
          onPlaceOrder={handlePlaceOrder}
        />
      )}

      {screen.view === 'track' && (
        <LiveTrackingView
          orders={orders}
          activeOrderId={activeOrderId}
          language={language}
          onSelectOrder={(orderId) => setActiveOrderId(orderId)}
          onUpdateStage={handleUpdateOrderStage}
          onBackToExplore={() => setScreen({ view: 'explore' })}
          onRaiseSupportTicket={(orderId) => {
            setSupportOrderId(orderId);
            setScreen({ view: 'support' });
          }}
        />
      )}

      {screen.view === 'support' && (
        <SupportView
          orders={orders}
          tickets={tickets}
          preselectedOrderId={supportOrderId}
          language={language}
          onCreateTicket={handleCreateTicket}
          onBackToExplore={() => setScreen({ view: 'explore' })}
        />
      )}

      {screen.view === 'profile' && (
        <ProfileView
          profiles={USER_PROFILES}
          activeProfile={activeProfile}
          addresses={SAVED_ADDRESSES}
          selectedAddress={selectedAddress}
          orders={orders}
          language={language}
          onSelectProfile={(profileId) => {
            setActiveProfileId(profileId);
            const prof = USER_PROFILES.find((p) => p.id === profileId);
            if (prof) {
              const addr = SAVED_ADDRESSES.find((a) => a.id === prof.defaultAddressId);
              if (addr) setSelectedAddress(addr);
            }
          }}
          onSelectAddress={(addr) => setSelectedAddress(addr)}
          onToggleLanguage={() => setLanguage((l) => (l === 'EN' ? 'BM' : 'EN'))}
          onOpenOrder={(orderId) => {
            setActiveOrderId(orderId);
            setScreen({ view: 'track' });
          }}
        />
      )}

      {/* Address Picker Glass Modal */}
      <AddressPickerModal
        isOpen={isAddressModalOpen}
        addresses={SAVED_ADDRESSES}
        selectedAddress={selectedAddress}
        language={language}
        onSelect={(addr) => setSelectedAddress(addr)}
        onClose={() => setIsAddressModalOpen(false)}
      />

      {/* Bottom Glass Navigation Bar */}
      <nav
        aria-label="Primary navigation"
        className="fixed bottom-0 left-0 right-0 z-30 bg-light-surface-container-lowest/90 backdrop-blur-xl border-t border-light-outline-variant/70 px-gutter-md py-1.5"
      >
        <div className="max-w-md mx-auto grid grid-cols-4 gap-1">
          <button
            type="button"
            onClick={() => setScreen({ view: 'explore' })}
            aria-current={activeNavTab === 'explore' ? 'page' : undefined}
            className={`flex flex-col items-center justify-center gap-0.5 py-1.5 min-h-[44px] rounded-md transition-colors ${
              activeNavTab === 'explore'
                ? 'text-light-primary'
                : 'text-light-on-surface-variant hover:text-light-primary'
            }`}
          >
            <span
              className={`material-symbols-outlined text-[22px] ${
                activeNavTab === 'explore' ? 'icon-filled' : ''
              }`}
              aria-hidden="true"
            >
              explore
            </span>
            <span className="font-label text-label-sm">{t.explore}</span>
          </button>

          <button
            type="button"
            onClick={() => setScreen({ view: 'track' })}
            aria-current={activeNavTab === 'track' ? 'page' : undefined}
            className={`flex flex-col items-center justify-center gap-0.5 py-1.5 min-h-[44px] rounded-md transition-colors ${
              activeNavTab === 'track'
                ? 'text-light-primary'
                : 'text-light-on-surface-variant hover:text-light-primary'
            }`}
          >
            <span
              className={`material-symbols-outlined text-[22px] ${
                activeNavTab === 'track' ? 'icon-filled' : ''
              }`}
              aria-hidden="true"
            >
              local_shipping
            </span>
            <span className="font-label text-label-sm">{t.track}</span>
          </button>

          <button
            type="button"
            onClick={() => setScreen({ view: 'support' })}
            aria-current={activeNavTab === 'support' ? 'page' : undefined}
            className={`flex flex-col items-center justify-center gap-0.5 py-1.5 min-h-[44px] rounded-md transition-colors ${
              activeNavTab === 'support'
                ? 'text-light-primary'
                : 'text-light-on-surface-variant hover:text-light-primary'
            }`}
          >
            <span
              className={`material-symbols-outlined text-[22px] ${
                activeNavTab === 'support' ? 'icon-filled' : ''
              }`}
              aria-hidden="true"
            >
              support_agent
            </span>
            <span className="font-label text-label-sm">{t.support}</span>
          </button>

          <button
            type="button"
            onClick={() => setScreen({ view: 'profile' })}
            aria-current={activeNavTab === 'profile' ? 'page' : undefined}
            className={`flex flex-col items-center justify-center gap-0.5 py-1.5 min-h-[44px] rounded-md transition-colors ${
              activeNavTab === 'profile'
                ? 'text-light-primary'
                : 'text-light-on-surface-variant hover:text-light-primary'
            }`}
          >
            <span
              className={`material-symbols-outlined text-[22px] ${
                activeNavTab === 'profile' ? 'icon-filled' : ''
              }`}
              aria-hidden="true"
            >
              person
            </span>
            <span className="font-label text-label-sm">{activeProfile.name}</span>
          </button>
        </div>
      </nav>
    </div>
  );
}
