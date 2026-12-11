import { useState } from 'react';
import {
  AuthUser,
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
} from './data/mockData';
import { DiscoveryView } from './components/DiscoveryView';
import { MenuCartView } from './components/MenuCartView';
import { LiveTrackingView } from './components/LiveTrackingView';
import { SupportView } from './components/SupportView';
import { ProfileView } from './components/ProfileView';
import { AddressPickerModal } from './components/AddressPickerModal';
import { AuthCard } from './components/AuthCard';

interface PendingOrderPayload {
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
}

export default function App() {
  const [screen, setScreen] = useState<ScreenMode>({ view: 'explore' });
  const [language, setLanguage] = useState<Language>('EN');
  const [selectedAddress, setSelectedAddress] = useState<DeliveryAddress>(
    SAVED_ADDRESSES[0]
  );
  const [isAddressModalOpen, setIsAddressModalOpen] = useState(false);

  // In-memory Bearer session token & user (never stored in localStorage/sessionStorage)
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [authUser, setAuthUser] = useState<AuthUser | null>(null);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [pendingOrder, setPendingOrder] = useState<PendingOrderPayload | null>(null);

  const [cartsByRestaurant, setCartsByRestaurant] = useState<
    Record<string, Record<string, number>>
  >({
    r01: { m01: 2, m03: 2 },
    r02: { m04: 1, m05: 2 },
    r03: {},
  });

  const [orders, setOrders] = useState<OrderRecord[]>(INITIAL_ORDERS);
  const [activeOrderId, setActiveOrderId] = useState<string>('');
  const [tickets, setTickets] = useState<SupportTicket[]>(INITIAL_TICKETS);
  const [supportOrderId, setSupportOrderId] = useState<string>('');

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

  const submitAuthenticatedOrder = async (
    payload: PendingOrderPayload,
    token: string
  ) => {
    const qtyMap = cartsByRestaurant[payload.restaurant.id] || {};
    const items = payload.restaurant.items
      .filter((item) => (qtyMap[item.id] || 0) > 0)
      .map((item) => ({
        itemId: item.id,
        name: item.name,
        qty: qtyMap[item.id],
        priceSen: item.priceSen,
      }));

    const areaShort = selectedAddress.shortArea.split(',')[0];
    const now = new Date();
    const etaDate = new Date(now.getTime() + 18 * 60000);
    const pad = (n: number) => String(n).padStart(2, '0');
    const createdAt = `${pad(now.getHours())}:${pad(now.getMinutes())}`;
    const etaTime = `${pad(etaDate.getHours())}:${pad(etaDate.getMinutes())}`;

    const res = await fetch('/api/orders', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        restaurantId: payload.restaurant.id,
        restaurantName: payload.restaurant.name,
        destinationArea: areaShort,
        destinationFull: selectedAddress.fullAddress,
        etaTime,
        etaMinutes: 18,
        distanceKm: payload.restaurant.distanceKm,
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
      }),
    });

    if (res.ok) {
      const data = (await res.json()) as {
        order: OrderRecord;
        orders: OrderRecord[];
      };
      setOrders(data.orders);
      setActiveOrderId(data.order.id);
      setScreen({ view: 'track' });
    }
  };

  const handlePlaceOrder = (payload: PendingOrderPayload) => {
    if (!authToken || !authUser) {
      setPendingOrder(payload);
      setIsAuthModalOpen(true);
      return;
    }
    void submitAuthenticatedOrder(payload, authToken);
  };

  const handleAuthSuccess = async (token: string, user: AuthUser) => {
    setAuthToken(token);
    setAuthUser(user);
    setIsAuthModalOpen(false);

    try {
      const meRes = await fetch('/api/auth/me', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (meRes.ok) {
        const meData = (await meRes.json()) as {
          orders?: OrderRecord[];
          tickets?: SupportTicket[];
        };
        const userOrders = Array.isArray(meData.orders) ? meData.orders : [];
        const userTickets = Array.isArray(meData.tickets) ? meData.tickets : [];
        setOrders(userOrders);
        setActiveOrderId(userOrders[0]?.id || '');
        setTickets(userTickets);
      } else {
        setOrders([]);
        setActiveOrderId('');
        setTickets([]);
      }
    } catch {
      setOrders([]);
      setActiveOrderId('');
      setTickets([]);
    }

    if (pendingOrder) {
      const orderToSubmit = pendingOrder;
      setPendingOrder(null);
      await submitAuthenticatedOrder(orderToSubmit, token);
    }
  };

  const handleSignOut = async () => {
    const tokenToClear = authToken;
    setAuthToken(null);
    setAuthUser(null);
    setOrders([]);
    setActiveOrderId('');
    setTickets([]);
    setSupportOrderId('');
    if (tokenToClear) {
      try {
        await fetch('/api/auth/logout', {
          method: 'POST',
          headers: { Authorization: `Bearer ${tokenToClear}` },
        });
      } catch {
        // Ignore network errors on sign out
      }
    }
  };

  const handleUpdateOrderStage = (orderId: string, nextStage: OrderStage) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, stage: nextStage } : o))
    );
    if (authToken) {
      void fetch(`/api/orders/${encodeURIComponent(orderId)}/stage`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({ stage: nextStage }),
      });
    }
  };

  const handleCreateTicket = async (
    orderId: string,
    category: string,
    message: string
  ) => {
    if (authToken) {
      try {
        const res = await fetch('/api/tickets', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${authToken}`,
          },
          body: JSON.stringify({ orderId, category, message }),
        });
        if (res.ok) {
          const data = (await res.json()) as { ticket: SupportTicket };
          setTickets((prev) => [data.ticket, ...prev]);
          return;
        }
      } catch {
        // Fall through to local update if offline
      }
    }

    const newTicket: SupportTicket = {
      id: `TKT-${201 + tickets.length}`,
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

  const accountTabLabel = authUser ? authUser.name.split(' ')[0] : t.signIn;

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
          authUser={authUser}
          onToggleLanguage={() => setLanguage((l) => (l === 'EN' ? 'BM' : 'EN'))}
          onOpenAddressPicker={() => setIsAddressModalOpen(true)}
          onSelectRestaurant={(restaurantId) => {
            setScreen({ view: 'menu', restaurantId });
          }}
          onOpenAccount={() => setScreen({ view: 'profile' })}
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
          onCreateTicket={(orderId, category, message) => {
            void handleCreateTicket(orderId, category, message);
          }}
          onBackToExplore={() => setScreen({ view: 'explore' })}
        />
      )}

      {screen.view === 'profile' && (
        <ProfileView
          authUser={authUser}
          addresses={SAVED_ADDRESSES}
          selectedAddress={selectedAddress}
          orders={orders}
          language={language}
          onAuthSuccess={(token, user) => {
            void handleAuthSuccess(token, user);
          }}
          onSignOut={() => {
            void handleSignOut();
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

      {/* Sign In / Sign Up Prompt Modal (triggered when placing an order while signed out) */}
      {isAuthModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-light-on-surface/35 backdrop-blur-sm flex items-end md:items-center justify-center p-0 md:p-4"
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setIsAuthModalOpen(false);
              setPendingOrder(null);
            }
          }}
        >
          <div className="w-full max-w-md">
            <AuthCard
              language={language}
              initialMode="signup"
              subtitle={
                language === 'BM'
                  ? 'Log masuk atau daftar akaun untuk menghantar pesanan anda.'
                  : 'Sign in or create an account to place your order.'
              }
              onSuccess={(token, user) => {
                void handleAuthSuccess(token, user);
              }}
              onCancel={() => {
                setIsAuthModalOpen(false);
                setPendingOrder(null);
              }}
            />
          </div>
        </div>
      )}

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
              {authUser ? 'person' : 'login'}
            </span>
            <span className="font-label text-label-sm truncate max-w-[76px]">
              {accountTabLabel}
            </span>
          </button>
        </div>
      </nav>
    </div>
  );
}
