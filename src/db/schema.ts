import { relations } from 'drizzle-orm';
import {
  doublePrecision,
  integer,
  jsonb,
  pgTable,
  serial,
  text,
  timestamp,
} from 'drizzle-orm/pg-core';

export interface OrderItemJson {
  itemId: string;
  name: string;
  qty: number;
  priceSen: number;
}

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(),
  name: text('name').notNull(),
  email: text('email').notNull().unique(),
  phone: text('phone').notNull().default(''),
  passwordSalt: text('password_salt').notNull().default(''),
  passwordHash: text('password_hash').notNull().default(''),
  createdAt: timestamp('created_at').defaultNow(),
});

export const orders = pgTable('orders', {
  id: serial('id').primaryKey(),
  orderCode: text('order_code').notNull().unique(),
  userId: integer('user_id')
    .references(() => users.id)
    .notNull(),
  restaurantId: text('restaurant_id').notNull(),
  restaurantName: text('restaurant_name').notNull(),
  destinationArea: text('destination_area').notNull(),
  destinationFull: text('destination_full').notNull(),
  stage: integer('stage').notNull().default(0),
  etaTime: text('eta_time').notNull(),
  etaMinutes: integer('eta_minutes').notNull(),
  distanceKm: doublePrecision('distance_km').notNull(),
  handoverPin: text('handover_pin').notNull(),
  riderName: text('rider_name').notNull(),
  riderVehicle: text('rider_vehicle').notNull(),
  riderPlate: text('rider_plate').notNull(),
  paymentMethod: text('payment_method').notNull(),
  itemsJson: jsonb('items_json').$type<OrderItemJson[]>().notNull(),
  subtotalSen: integer('subtotal_sen').notNull(),
  deliveryFeeSen: integer('delivery_fee_sen').notNull(),
  platformFeeSen: integer('platform_fee_sen').notNull(),
  taxSen: integer('tax_sen').notNull(),
  discountSen: integer('discount_sen').notNull().default(0),
  promoCode: text('promo_code'),
  kitchenNote: text('kitchen_note'),
  totalSen: integer('total_sen').notNull(),
  createdAtText: text('created_at_text').notNull(),
  createdAt: timestamp('created_at').defaultNow(),
});

export const tickets = pgTable('tickets', {
  id: serial('id').primaryKey(),
  ticketCode: text('ticket_code').notNull().unique(),
  userId: integer('user_id')
    .references(() => users.id)
    .notNull(),
  orderCode: text('order_code').notNull(),
  category: text('category').notNull(),
  message: text('message').notNull(),
  status: text('status').notNull().default('Open'),
  createdAtText: text('created_at_text').notNull(),
  createdAt: timestamp('created_at').defaultNow(),
});

export const usersRelations = relations(users, ({ many }) => ({
  orders: many(orders),
  tickets: many(tickets),
}));

export const ordersRelations = relations(orders, ({ one }) => ({
  customer: one(users, {
    fields: [orders.userId],
    references: [users.id],
  }),
}));

export const ticketsRelations = relations(tickets, ({ one }) => ({
  customer: one(users, {
    fields: [tickets.userId],
    references: [users.id],
  }),
}));
