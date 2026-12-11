import crypto from 'node:crypto';
import { and, desc, eq } from 'drizzle-orm';
import { db } from '../src/db/index.ts';
import { orders, tickets, users, type OrderItemJson } from '../src/db/schema.ts';

export interface PublicUser {
  id: number;
  uid: string;
  name: string;
  email: string;
  phone: string;
  createdAt: string;
}

export interface OrderDto {
  id: string;
  restaurantId: string;
  restaurantName: string;
  destinationArea: string;
  destinationFull: string;
  stage: 0 | 1 | 2 | 3 | 4;
  etaTime: string;
  etaMinutes: number;
  distanceKm: number;
  handoverPin: string;
  riderName: string;
  riderVehicle: string;
  riderPlate: string;
  paymentMethod: 'ONLINE_MOCK' | 'COD';
  items: OrderItemJson[];
  subtotalSen: number;
  deliveryFeeSen: number;
  platformFeeSen: number;
  taxSen: number;
  discountSen: number;
  promoCode?: string;
  kitchenNote?: string;
  totalSen: number;
  createdAt: string;
}

export interface TicketDto {
  id: string;
  orderId: string;
  category: string;
  message: string;
  status: 'Open' | 'Resolved';
  createdAt: string;
}

interface TokenPayload {
  sub: string; // user uid
  dbId: number;
  email: string;
  name: string;
  iat: number;
  exp: number;
}

const EPHEMERAL_FALLBACK_SECRET = crypto.randomBytes(32).toString('hex');

function getSigningSecret(): string {
  const configured =
    process.env.AUTH_SECRET?.trim() || process.env.SESSION_SECRET?.trim();
  return configured && configured.length >= 16
    ? configured
    : EPHEMERAL_FALLBACK_SECRET;
}

export function hashPassword(password: string, existingSalt?: string): {
  salt: string;
  hash: string;
} {
  const salt = existingSalt || crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64);
  return { salt, hash: derived.toString('hex') };
}

export function verifyPassword(
  password: string,
  salt: string,
  expectedHashHex: string
): boolean {
  if (!salt || !expectedHashHex) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(expectedHashHex, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

export function signSessionToken(user: PublicUser): string {
  const now = Date.now();
  const payload: TokenPayload = {
    sub: user.uid,
    dbId: user.id,
    email: user.email,
    name: user.name,
    iat: now,
    exp: now + 7 * 24 * 60 * 60 * 1000,
  };
  const encodedPayload = Buffer.from(JSON.stringify(payload), 'utf8').toString(
    'base64url'
  );
  const signature = crypto
    .createHmac('sha256', getSigningSecret())
    .update(encodedPayload)
    .digest('base64url');
  return `${encodedPayload}.${signature}`;
}

export function verifySessionToken(token: string): TokenPayload | null {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encodedPayload, signature] = parts;
  if (!encodedPayload || !signature) return null;

  const expectedSig = crypto
    .createHmac('sha256', getSigningSecret())
    .update(encodedPayload)
    .digest('base64url');

  const sigBuf = Buffer.from(signature, 'utf8');
  const expectedBuf = Buffer.from(expectedSig, 'utf8');
  if (sigBuf.length !== expectedBuf.length) return null;
  if (!crypto.timingSafeEqual(sigBuf, expectedBuf)) return null;

  try {
    const parsed = JSON.parse(
      Buffer.from(encodedPayload, 'base64url').toString('utf8')
    ) as TokenPayload;
    if (
      !parsed ||
      typeof parsed.sub !== 'string' ||
      typeof parsed.dbId !== 'number' ||
      typeof parsed.email !== 'string' ||
      typeof parsed.exp !== 'number'
    ) {
      return null;
    }
    if (Date.now() > parsed.exp) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function normalizeEmail(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  return raw.trim().toLowerCase();
}

export function isValidEmail(email: string): boolean {
  return email.length <= 160 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function toPublicUser(row: typeof users.$inferSelect): PublicUser {
  return {
    id: row.id,
    uid: row.uid,
    name: row.name,
    email: row.email,
    phone: row.phone,
    createdAt: row.createdAt ? row.createdAt.toISOString() : new Date().toISOString(),
  };
}

function toOrderDto(row: typeof orders.$inferSelect): OrderDto {
  return {
    id: row.orderCode,
    restaurantId: row.restaurantId,
    restaurantName: row.restaurantName,
    destinationArea: row.destinationArea,
    destinationFull: row.destinationFull,
    stage: (Math.min(4, Math.max(0, row.stage)) as 0 | 1 | 2 | 3 | 4),
    etaTime: row.etaTime,
    etaMinutes: row.etaMinutes,
    distanceKm: row.distanceKm,
    handoverPin: row.handoverPin,
    riderName: row.riderName,
    riderVehicle: row.riderVehicle,
    riderPlate: row.riderPlate,
    paymentMethod: row.paymentMethod === 'COD' ? 'COD' : 'ONLINE_MOCK',
    items: row.itemsJson,
    subtotalSen: row.subtotalSen,
    deliveryFeeSen: row.deliveryFeeSen,
    platformFeeSen: row.platformFeeSen,
    taxSen: row.taxSen,
    discountSen: row.discountSen,
    promoCode: row.promoCode || undefined,
    kitchenNote: row.kitchenNote || undefined,
    totalSen: row.totalSen,
    createdAt: row.createdAtText,
  };
}

function toTicketDto(row: typeof tickets.$inferSelect): TicketDto {
  return {
    id: row.ticketCode,
    orderId: row.orderCode,
    category: row.category,
    message: row.message,
    status: row.status === 'Resolved' ? 'Resolved' : 'Open',
    createdAt: row.createdAtText,
  };
}

export const dbStore = {
  async findUserByEmailWithPassword(email: string) {
    try {
      const rows = await db
        .select()
        .from(users)
        .where(eq(users.email, email))
        .limit(1);
      return rows[0] || null;
    } catch (error) {
      console.error('Database query failed (findUserByEmail):', error);
      throw new Error('Database query failed. Please try again later.', {
        cause: error,
      });
    }
  },

  async findUserByUid(uid: string): Promise<PublicUser | null> {
    try {
      const rows = await db
        .select()
        .from(users)
        .where(eq(users.uid, uid))
        .limit(1);
      return rows[0] ? toPublicUser(rows[0]) : null;
    } catch (error) {
      console.error('Database query failed (findUserByUid):', error);
      throw new Error('Database query failed. Please try again later.', {
        cause: error,
      });
    }
  },

  async upsertFirebaseUser(uid: string, email: string, name: string): Promise<PublicUser> {
    try {
      const result = await db
        .insert(users)
        .values({
          uid,
          email,
          name: name || email.split('@')[0] || 'Customer',
          phone: '',
          passwordSalt: '',
          passwordHash: '',
        })
        .onConflictDoUpdate({
          target: users.uid,
          set: { email },
        })
        .returning();
      return toPublicUser(result[0]);
    } catch (error) {
      console.error('Database user upsert failed:', error);
      throw new Error('Database query failed. Please try again later.', {
        cause: error,
      });
    }
  },

  async createPasswordUser(params: {
    name: string;
    email: string;
    phone: string;
    passwordSalt: string;
    passwordHash: string;
  }): Promise<PublicUser | null> {
    try {
      const uid = `usr_${crypto.randomUUID()}`;
      const inserted = await db
        .insert(users)
        .values({
          uid,
          name: params.name,
          email: params.email,
          phone: params.phone,
          passwordSalt: params.passwordSalt,
          passwordHash: params.passwordHash,
        })
        .onConflictDoNothing({ target: users.email })
        .returning();

      return inserted[0] ? toPublicUser(inserted[0]) : null;
    } catch (error) {
      console.error('Database user insert failed:', error);
      throw new Error('Database query failed. Please try again later.', {
        cause: error,
      });
    }
  },

  async listOrdersForUser(userId: number): Promise<OrderDto[]> {
    try {
      const rows = await db
        .select()
        .from(orders)
        .where(eq(orders.userId, userId))
        .orderBy(desc(orders.id));
      return rows.map(toOrderDto);
    } catch (error) {
      console.error('Database query failed (listOrdersForUser):', error);
      throw new Error('Database query failed. Please try again later.', {
        cause: error,
      });
    }
  },

  async createOrderForUser(
    userId: number,
    input: Omit<OrderDto, 'id'>
  ): Promise<OrderDto> {
    try {
      const existingAll = await db
        .select({ id: orders.id })
        .from(orders)
        .orderBy(desc(orders.id))
        .limit(1);
      const nextNum = 1003 + (existingAll[0]?.id || 0);
      const orderCode = `ORD-${nextNum}`;

      const inserted = await db
        .insert(orders)
        .values({
          orderCode,
          userId,
          restaurantId: input.restaurantId,
          restaurantName: input.restaurantName,
          destinationArea: input.destinationArea,
          destinationFull: input.destinationFull,
          stage: input.stage,
          etaTime: input.etaTime,
          etaMinutes: input.etaMinutes,
          distanceKm: input.distanceKm,
          handoverPin: input.handoverPin,
          riderName: input.riderName,
          riderVehicle: input.riderVehicle,
          riderPlate: input.riderPlate,
          paymentMethod: input.paymentMethod,
          itemsJson: input.items,
          subtotalSen: input.subtotalSen,
          deliveryFeeSen: input.deliveryFeeSen,
          platformFeeSen: input.platformFeeSen,
          taxSen: input.taxSen,
          discountSen: input.discountSen,
          promoCode: input.promoCode || null,
          kitchenNote: input.kitchenNote || null,
          totalSen: input.totalSen,
          createdAtText: input.createdAt,
        })
        .returning();

      return toOrderDto(inserted[0]);
    } catch (error) {
      console.error('Database insert failed (createOrderForUser):', error);
      throw new Error('Database query failed. Please try again later.', {
        cause: error,
      });
    }
  },

  async updateOrderStage(
    userId: number,
    orderCode: string,
    stage: 0 | 1 | 2 | 3 | 4
  ): Promise<OrderDto | null> {
    try {
      const updated = await db
        .update(orders)
        .set({ stage })
        .where(and(eq(orders.orderCode, orderCode), eq(orders.userId, userId)))
        .returning();
      return updated[0] ? toOrderDto(updated[0]) : null;
    } catch (error) {
      console.error('Database update failed (updateOrderStage):', error);
      throw new Error('Database query failed. Please try again later.', {
        cause: error,
      });
    }
  },

  async listTicketsForUser(userId: number): Promise<TicketDto[]> {
    try {
      const rows = await db
        .select()
        .from(tickets)
        .where(eq(tickets.userId, userId))
        .orderBy(desc(tickets.id));
      return rows.map(toTicketDto);
    } catch (error) {
      console.error('Database query failed (listTicketsForUser):', error);
      throw new Error('Database query failed. Please try again later.', {
        cause: error,
      });
    }
  },

  async createTicketForUser(
    userId: number,
    input: { orderId: string; category: string; message: string }
  ): Promise<TicketDto> {
    try {
      const existingAll = await db
        .select({ id: tickets.id })
        .from(tickets)
        .orderBy(desc(tickets.id))
        .limit(1);
      const nextNum = 205 + (existingAll[0]?.id || 0);
      const ticketCode = `TKT-${nextNum}`;

      const inserted = await db
        .insert(tickets)
        .values({
          ticketCode,
          userId,
          orderCode: input.orderId,
          category: input.category,
          message: input.message,
          status: 'Open',
          createdAtText: 'Just now',
        })
        .returning();

      return toTicketDto(inserted[0]);
    } catch (error) {
      console.error('Database insert failed (createTicketForUser):', error);
      throw new Error('Database query failed. Please try again later.', {
        cause: error,
      });
    }
  },
};
