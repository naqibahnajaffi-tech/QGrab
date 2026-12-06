import {
  DeliveryAddress,
  Language,
  OrderRecord,
  Restaurant,
  SupportTicket,
  UserProfile,
} from '../types';

export const IMAGES = {
  nasiLemak: '/src/assets/images/nasi_lemak_ayam_goreng_1796567338867.jpg',
  charKueyTeow: '/src/assets/images/char_kuey_teow_1796567339328.jpg',
  bananaLeaf: '/src/assets/images/banana_leaf_set_1796567339507.jpg',
  meeGoreng: '/src/assets/images/mee_goreng_mamak_1796567340788.jpg',
  tehTarik: '/src/assets/images/teh_tarik_1796567340913.jpg',
  chickenRice: '/src/assets/images/chicken_rice_1796567341716.jpg',
};

export const SAVED_ADDRESSES: DeliveryAddress[] = [
  {
    id: 'addr-1',
    label: 'Home',
    shortArea: 'Kampung Baru, Kuala Lumpur',
    fullAddress: 'Test Address 1, Kampung Baru, Kuala Lumpur',
    pinX: 62,
    pinY: 36,
  },
  {
    id: 'addr-2',
    label: 'Office',
    shortArea: 'KL Sentral, Kuala Lumpur',
    fullAddress: 'Test Address 2, KL Sentral, Kuala Lumpur',
    pinX: 31,
    pinY: 66,
  },
  {
    id: 'addr-3',
    label: 'Home (Bangsar)',
    shortArea: 'Bangsar, Kuala Lumpur',
    fullAddress: 'Test Address 3, Bangsar, Kuala Lumpur',
    pinX: 20,
    pinY: 74,
  },
];

export const RESTAURANTS: Restaurant[] = [
  {
    id: 'r01',
    name: 'Dapur Contoh Nasi Lemak',
    cuisine: 'Malay',
    halal: 'CERTIFIED',
    halalCertNo: 'TEST-0001',
    halalCertExpiry: '2027-12-31',
    sstRate: 0,
    rating: 4.7,
    distanceKm: 2.4,
    etaText: '18–25 min',
    deliveryFeeSen: 400,
    status: 'OPEN',
    image: IMAGES.nasiLemak,
    shortAddress: 'Jalan Raja Muda Musa, Kampung Baru',
    items: [
      {
        id: 'm01',
        restaurantId: 'r01',
        name: 'Nasi Lemak Ayam Goreng',
        priceSen: 1250,
        allergens: 'Peanut, Fish',
        category: 'Mains',
        image: IMAGES.nasiLemak,
      },
      {
        id: 'm02',
        restaurantId: 'r01',
        name: 'Mee Goreng Mamak',
        priceSen: 900,
        allergens: 'Gluten, Soy',
        category: 'Mains',
        image: IMAGES.meeGoreng,
      },
      {
        id: 'm03',
        restaurantId: 'r01',
        name: 'Teh Tarik',
        priceSen: 350,
        allergens: 'Dairy',
        category: 'Drinks',
        image: IMAGES.tehTarik,
      },
    ],
  },
  {
    id: 'r02',
    name: 'Sample Wok Kitchen',
    cuisine: 'Chinese',
    halal: 'NOT_CERTIFIED',
    sstRate: 0.06,
    rating: 4.5,
    distanceKm: 1.2,
    etaText: '15–20 min',
    deliveryFeeSen: 400,
    status: 'OPEN',
    image: IMAGES.charKueyTeow,
    shortAddress: 'Jalan Alor, Bukit Bintang',
    items: [
      {
        id: 'm04',
        restaurantId: 'r02',
        name: 'Char Kuey Teow',
        priceSen: 1100,
        allergens: 'Shellfish, Egg, Soy',
        category: 'Mains',
        image: IMAGES.charKueyTeow,
      },
      {
        id: 'm05',
        restaurantId: 'r02',
        name: 'Chicken Rice',
        priceSen: 1000,
        allergens: 'Soy, Sesame',
        category: 'Mains',
        image: IMAGES.chickenRice,
      },
      {
        id: 'm06',
        restaurantId: 'r02',
        name: 'Barley Drink',
        priceSen: 300,
        allergens: 'Gluten',
        category: 'Drinks',
        image: IMAGES.tehTarik,
        soldOut: true,
      },
    ],
  },
  {
    id: 'r03',
    name: 'Demo Banana Leaf House',
    cuisine: 'Indian',
    halal: 'NOT_CERTIFIED',
    sstRate: 0,
    rating: 4.4,
    distanceKm: 4.8,
    etaText: '28–35 min',
    deliveryFeeSen: 600,
    status: 'CLOSED',
    opensAt: '11:00 AM',
    image: IMAGES.bananaLeaf,
    shortAddress: 'Jalan Telawi, Bangsar',
    items: [
      {
        id: 'm07',
        restaurantId: 'r03',
        name: 'Banana Leaf Chicken Set',
        priceSen: 1450,
        allergens: 'Mustard, Dairy',
        category: 'Mains',
        image: IMAGES.bananaLeaf,
      },
      {
        id: 'm08',
        restaurantId: 'r03',
        name: 'Teh Tarik Halia',
        priceSen: 400,
        allergens: 'Dairy',
        category: 'Drinks',
        image: IMAGES.tehTarik,
      },
    ],
  },
];

export const INITIAL_ORDERS: OrderRecord[] = [
  {
    id: 'ORD-1002',
    restaurantId: 'r02',
    restaurantName: 'Sample Wok Kitchen',
    destinationArea: 'KL Sentral',
    destinationFull: 'Test Address 2, KL Sentral, Kuala Lumpur',
    stage: 3, // Picked Up
    etaTime: '14:48',
    etaMinutes: 6,
    distanceKm: 1.2,
    handoverPin: '4829',
    riderName: 'Hafiz Test',
    riderVehicle: 'Motorcycle',
    riderPlate: 'TEST001',
    paymentMethod: 'ONLINE_MOCK',
    items: [
      { itemId: 'm04', name: 'Char Kuey Teow', qty: 1, priceSen: 1100 },
      { itemId: 'm05', name: 'Chicken Rice', qty: 2, priceSen: 1000 },
    ],
    subtotalSen: 3100,
    deliveryFeeSen: 400,
    platformFeeSen: 100,
    taxSen: 186,
    discountSen: 0,
    totalSen: 3786,
    createdAt: '14:28',
  },
];

export const USER_PROFILES: UserProfile[] = [
  {
    id: 'u_cust01',
    name: 'Aisyah',
    phone: '+60 12-345 6789',
    email: 'aisyah@sedaproute.my',
    defaultAddressId: 'addr-1',
  },
  {
    id: 'u_cust02',
    name: 'Wei Jie',
    phone: '+60 16-882 4019',
    email: 'weijie@sedaproute.my',
    defaultAddressId: 'addr-2',
  },
];

export const INITIAL_TICKETS: SupportTicket[] = [
  {
    id: 'TKT-204',
    orderId: 'ORD-1002',
    category: 'Rider ETA Inquiry',
    message: 'Rider is approaching KL Sentral main lobby drop-off point.',
    status: 'Open',
    createdAt: 'Today, 14:41',
  },
];

export function formatRM(sen: number): string {
  return `RM ${(sen / 100).toFixed(2)}`;
}

export const COPY: Record<
  Language,
  {
    deliveringTo: string;
    subtitle: string;
    nearby: string;
    searchPlaceholder: string;
    all: string;
    halalCertified: string;
    notHalalCertified: string;
    notHalalShort: string;
    halalShort: string;
    open: string;
    closed: string;
    opensAt: string;
    deliveryAddress: string;
    dragPin: string;
    explore: string;
    track: string;
    support: string;
    allItems: string;
    mains: string;
    drinks: string;
    orderSummary: string;
    quoteVerified: string;
    sstApplied: string;
    kitchenNote: string;
    kitchenNotePlaceholder: string;
    promoPlaceholder: string;
    apply: string;
    foodSubtotal: string;
    deliveryFee: string;
    platformFee: string;
    serviceTax: string;
    total: string;
    placeOrder: string;
    soldOut: string;
    allergens: string;
    handoverPin: string;
    handoverHint: string;
    receiptSummary: string;
    paidOnline: string;
    cashCod: string;
    totalPaid: string;
    needHelp: string;
    noResults: string;
    resetFilters: string;
    stages: [string, string, string, string, string];
  }
> = {
  EN: {
    deliveringTo: 'Delivering to',
    subtitle: 'Halal-verified & local favourites within 10 km',
    nearby: 'nearby',
    searchPlaceholder: 'Search nasi lemak, wok, banana leaf...',
    all: 'All',
    halalCertified: 'Halal Certified',
    notHalalCertified: 'Not Halal Certified',
    notHalalShort: 'Not Halal',
    halalShort: 'Halal',
    open: 'Open',
    closed: 'Closed',
    opensAt: 'Opens',
    deliveryAddress: 'Delivery Address',
    dragPin: 'Drag or tap map to fine-tune pin',
    explore: 'Explore',
    track: 'Track',
    support: 'Support',
    allItems: 'All Items',
    mains: 'Mains',
    drinks: 'Drinks',
    orderSummary: 'Order Summary',
    quoteVerified: 'Quote verified',
    sstApplied: 'SST 6% applied',
    kitchenNote: 'Kitchen note',
    kitchenNotePlaceholder: 'e.g., Extra sambal, no cockles',
    promoPlaceholder: 'Promo code (try TEST5)',
    apply: 'Apply',
    foodSubtotal: 'Food subtotal',
    deliveryFee: 'Delivery fee',
    platformFee: 'Platform fee',
    serviceTax: 'Service tax (6% SST)',
    total: 'Total',
    placeOrder: 'Place Order',
    soldOut: 'Sold Out',
    allergens: 'Allergens',
    handoverPin: 'Handover PIN Code',
    handoverHint: 'Share with rider Hafiz only when receiving your food',
    receiptSummary: 'Receipt Summary',
    paidOnline: 'Paid (Online)',
    cashCod: 'Cash (COD)',
    totalPaid: 'Total Paid',
    needHelp: 'Need help? Raise Support Ticket',
    noResults: 'No restaurants match your current filters.',
    resetFilters: 'Show all restaurants',
    stages: ['Placed', 'Kitchen', 'Ready', 'Picked Up', 'Delivered'],
  },
  BM: {
    deliveringTo: 'Hantar ke',
    subtitle: 'Pilihan disahkan Halal & kegemaran tempatan dalam 10 km',
    nearby: 'berhampiran',
    searchPlaceholder: 'Cari nasi lemak, wok, daun pisang...',
    all: 'Semua',
    halalCertified: 'Disahkan Halal',
    notHalalCertified: 'Tidak Disahkan Halal',
    notHalalShort: 'Tidak Halal',
    halalShort: 'Halal',
    open: 'Buka',
    closed: 'Tutup',
    opensAt: 'Buka',
    deliveryAddress: 'Alamat Penghantaran',
    dragPin: 'Seret atau ketik peta untuk laras pin',
    explore: 'Teroka',
    track: 'Jejak',
    support: 'Bantuan',
    allItems: 'Semua Menu',
    mains: 'Hidangan',
    drinks: 'Minuman',
    orderSummary: 'Ringkasan Pesanan',
    quoteVerified: 'Sebut harga disahkan',
    sstApplied: 'SST 6% dikenakan',
    kitchenNote: 'Nota dapur',
    kitchenNotePlaceholder: 'cth., Tambah sambal, tiada kerang',
    promoPlaceholder: 'Kod promo (cuba TEST5)',
    apply: 'Guna',
    foodSubtotal: 'Jumlah kecil makanan',
    deliveryFee: 'Caj penghantaran',
    platformFee: 'Caj platform',
    serviceTax: 'Cukai perkhidmatan (6% SST)',
    total: 'Jumlah',
    placeOrder: 'Buat Pesanan',
    soldOut: 'Habis Dijual',
    allergens: 'Alergen',
    handoverPin: 'Kod PIN Serahan',
    handoverHint: 'Kongsi dengan penghantar Hafiz hanya apabila menerima makanan',
    receiptSummary: 'Ringkasan Resit',
    paidOnline: 'Dibayar (Dalam Talian)',
    cashCod: 'Tunai (COD)',
    totalPaid: 'Jumlah Dibayar',
    needHelp: 'Perlukan bantuan? Buka Tiket Sokongan',
    noResults: 'Tiada restoran sepadan dengan penapis anda.',
    resetFilters: 'Papar semua restoran',
    stages: ['Dipesan', 'Dapur', 'Sedia', 'Diambil', 'Dihantar'],
  },
};
