import crypto from 'node:crypto';
import express, {
  type NextFunction,
  type Request,
  type Response,
  type Router,
} from 'express';
import { adminAuth } from '../src/lib/firebase-admin.ts';
import {
  dbStore,
  hashPassword,
  isValidEmail,
  normalizeEmail,
  type PublicUser,
  signSessionToken,
  verifyPassword,
  verifySessionToken,
} from './authCore.ts';

interface AuthenticatedRequest extends Request {
  authUser?: PublicUser;
}

async function requireAuth(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }

  const token = header.slice('Bearer '.length).trim();
  if (!token) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }

  try {
    // 1. Check custom HMAC-SHA256 email/password session token
    const sessionPayload = verifySessionToken(token);
    if (sessionPayload) {
      const user = await dbStore.findUserByUid(sessionPayload.sub);
      if (!user) {
        res.status(401).json({ error: 'Session account no longer exists.' });
        return;
      }
      req.authUser = user;
      next();
      return;
    }

    // 2. Fallback: verify Firebase ID token via firebase-admin if provided
    const decoded = await adminAuth.verifyIdToken(token);
    const syncedUser = await dbStore.upsertFirebaseUser(
      decoded.uid,
      decoded.email || '',
      typeof decoded.name === 'string' ? decoded.name : ''
    );
    req.authUser = syncedUser;
    next();
  } catch (error) {
    console.error('Auth verification failed:', error);
    res.status(401).json({ error: 'Invalid or expired session.' });
  }
}

export function createApiRouter(): Router {
  const router = express.Router();
  router.use(express.json({ limit: '64kb' }));

  router.get('/health', (_req: Request, res: Response) => {
    res.json({ ok: true, persistence: 'postgresql' });
  });

  // POST /api/auth/signup
  router.post('/auth/signup', async (req: Request, res: Response) => {
    try {
      const body = req.body as Record<string, unknown>;
      const rawName = typeof body?.name === 'string' ? body.name.trim() : '';
      const email = normalizeEmail(body?.email);
      const rawPhone = typeof body?.phone === 'string' ? body.phone.trim() : '';
      const password = typeof body?.password === 'string' ? body.password : '';

      if (rawName.length < 2 || rawName.length > 80) {
        res
          .status(400)
          .json({ error: 'Full name must be between 2 and 80 characters.' });
        return;
      }
      if (!isValidEmail(email)) {
        res.status(400).json({ error: 'Please enter a valid email address.' });
        return;
      }
      if (password.length < 8 || password.length > 128) {
        res
          .status(400)
          .json({ error: 'Password must be at least 8 characters long.' });
        return;
      }
      if (rawPhone.length > 24) {
        res.status(400).json({ error: 'Phone number is too long.' });
        return;
      }

      const { salt, hash } = hashPassword(password);
      const created = await dbStore.createPasswordUser({
        name: rawName,
        email,
        phone: rawPhone,
        passwordSalt: salt,
        passwordHash: hash,
      });

      if (!created) {
        res
          .status(409)
          .json({ error: 'An account with this email already exists.' });
        return;
      }

      const token = signSessionToken(created);
      res.status(201).json({ token, user: created });
    } catch (error: unknown) {
      console.error('Signup route error:', error);
      const message =
        error instanceof Error
          ? error.message
          : 'Unable to create account right now.';
      res.status(500).json({ error: message });
    }
  });

  // POST /api/auth/login
  router.post('/auth/login', async (req: Request, res: Response) => {
    try {
      const body = req.body as Record<string, unknown>;
      const email = normalizeEmail(body?.email);
      const password = typeof body?.password === 'string' ? body.password : '';

      if (!isValidEmail(email) || !password || password.length > 128) {
        res.status(401).json({ error: 'Invalid email or password.' });
        return;
      }

      const stored = await dbStore.findUserByEmailWithPassword(email);
      if (
        !stored ||
        !verifyPassword(password, stored.passwordSalt, stored.passwordHash)
      ) {
        res.status(401).json({ error: 'Invalid email or password.' });
        return;
      }

      const publicUser: PublicUser = {
        id: stored.id,
        uid: stored.uid,
        name: stored.name,
        email: stored.email,
        phone: stored.phone,
        createdAt: stored.createdAt
          ? stored.createdAt.toISOString()
          : new Date().toISOString(),
      };
      const token = signSessionToken(publicUser);
      res.json({ token, user: publicUser });
    } catch (error: unknown) {
      console.error('Login route error:', error);
      const message =
        error instanceof Error
          ? error.message
          : 'Unable to sign in right now.';
      res.status(500).json({ error: message });
    }
  });

  // GET /api/auth/me
  router.get(
    '/auth/me',
    requireAuth,
    async (req: AuthenticatedRequest, res: Response) => {
      try {
        const user = req.authUser!;
        const [userOrders, userTickets] = await Promise.all([
          dbStore.listOrdersForUser(user.id),
          dbStore.listTicketsForUser(user.id),
        ]);
        res.json({ user, orders: userOrders, tickets: userTickets });
      } catch (error: unknown) {
        console.error('Profile hydration error:', error);
        const message =
          error instanceof Error
            ? error.message
            : 'Unable to load account data.';
        res.status(500).json({ error: message });
      }
    }
  );

  // POST /api/auth/logout
  router.post('/auth/logout', (_req: Request, res: Response) => {
    res.json({ ok: true });
  });

  // GET /api/orders
  router.get(
    '/orders',
    requireAuth,
    async (req: AuthenticatedRequest, res: Response) => {
      try {
        const userOrders = await dbStore.listOrdersForUser(req.authUser!.id);
        res.json({ orders: userOrders });
      } catch (error: unknown) {
        const message =
          error instanceof Error ? error.message : 'Unable to fetch orders.';
        res.status(500).json({ error: message });
      }
    }
  );

  // POST /api/orders
  router.post(
    '/orders',
    requireAuth,
    async (req: AuthenticatedRequest, res: Response) => {
      try {
        const user = req.authUser!;
        const body = req.body as Record<string, unknown>;
        if (
          !body ||
          typeof body.restaurantId !== 'string' ||
          typeof body.restaurantName !== 'string' ||
          !Array.isArray(body.items) ||
          body.items.length === 0 ||
          typeof body.totalSen !== 'number'
        ) {
          res.status(400).json({ error: 'Invalid order payload.' });
          return;
        }

        const sanitizedItems = body.items.slice(0, 30).map((it) => {
          const item = it as Record<string, unknown>;
          return {
            itemId: String(item.itemId || ''),
            name: String(item.name || '').slice(0, 120),
            qty: Math.max(1, Math.min(50, Number(item.qty) || 1)),
            priceSen: Math.max(0, Number(item.priceSen) || 0),
          };
        });

        const order = await dbStore.createOrderForUser(user.id, {
          restaurantId: body.restaurantId,
          restaurantName: body.restaurantName.slice(0, 120),
          destinationArea:
            typeof body.destinationArea === 'string'
              ? body.destinationArea.slice(0, 120)
              : 'Kuala Lumpur',
          destinationFull:
            typeof body.destinationFull === 'string'
              ? body.destinationFull.slice(0, 240)
              : 'Kuala Lumpur',
          stage: 0,
          etaTime:
            typeof body.etaTime === 'string' ? body.etaTime.slice(0, 20) : '15:00',
          etaMinutes:
            typeof body.etaMinutes === 'number' ? body.etaMinutes : 18,
          distanceKm:
            typeof body.distanceKm === 'number' ? body.distanceKm : 2.0,
          handoverPin: String(crypto.randomInt(1000, 10000)),
          riderName: 'Hafiz Test',
          riderVehicle: 'Motorcycle',
          riderPlate: 'TEST001',
          paymentMethod: body.paymentMethod === 'COD' ? 'COD' : 'ONLINE_MOCK',
          items: sanitizedItems,
          subtotalSen: Math.max(0, Number(body.subtotalSen) || 0),
          deliveryFeeSen: Math.max(0, Number(body.deliveryFeeSen) || 0),
          platformFeeSen: Math.max(0, Number(body.platformFeeSen) || 0),
          taxSen: Math.max(0, Number(body.taxSen) || 0),
          discountSen: Math.max(0, Number(body.discountSen) || 0),
          promoCode:
            typeof body.promoCode === 'string'
              ? body.promoCode.slice(0, 32)
              : undefined,
          kitchenNote:
            typeof body.kitchenNote === 'string'
              ? body.kitchenNote.slice(0, 200)
              : undefined,
          totalSen: Math.max(0, Number(body.totalSen) || 0),
          createdAt:
            typeof body.createdAt === 'string'
              ? body.createdAt.slice(0, 20)
              : 'Just now',
        });

        const allOrders = await dbStore.listOrdersForUser(user.id);
        res.status(201).json({ order, orders: allOrders });
      } catch (error: unknown) {
        console.error('Create order route error:', error);
        const message =
          error instanceof Error ? error.message : 'Unable to place order.';
        res.status(500).json({ error: message });
      }
    }
  );

  // PATCH /api/orders/:id/stage
  router.patch(
    '/orders/:id/stage',
    requireAuth,
    async (req: AuthenticatedRequest, res: Response) => {
      try {
        const stage = Number((req.body as { stage?: unknown })?.stage);
        if (![0, 1, 2, 3, 4].includes(stage)) {
          res.status(400).json({ error: 'Invalid order stage.' });
          return;
        }
        const updated = await dbStore.updateOrderStage(
          req.authUser!.id,
          String(req.params.id),
          stage as 0 | 1 | 2 | 3 | 4
        );
        if (!updated) {
          res.status(404).json({ error: 'Order not found.' });
          return;
        }
        const allOrders = await dbStore.listOrdersForUser(req.authUser!.id);
        res.json({ order: updated, orders: allOrders });
      } catch (error: unknown) {
        const message =
          error instanceof Error ? error.message : 'Unable to update order.';
        res.status(500).json({ error: message });
      }
    }
  );

  // POST /api/tickets
  router.post(
    '/tickets',
    requireAuth,
    async (req: AuthenticatedRequest, res: Response) => {
      try {
        const body = req.body as {
          orderId?: unknown;
          category?: unknown;
          message?: unknown;
        };
        const orderId =
          typeof body?.orderId === 'string' ? body.orderId.trim() : '';
        const category =
          typeof body?.category === 'string' ? body.category.trim() : '';
        const message =
          typeof body?.message === 'string' ? body.message.trim() : '';

        if (!orderId || !category || message.length < 3 || message.length > 500) {
          res.status(400).json({
            error: 'Please provide order ID, category, and details.',
          });
          return;
        }

        const ticket = await dbStore.createTicketForUser(req.authUser!.id, {
          orderId: orderId.slice(0, 40),
          category: category.slice(0, 80),
          message,
        });
        const allTickets = await dbStore.listTicketsForUser(req.authUser!.id);
        res.status(201).json({ ticket, tickets: allTickets });
      } catch (error: unknown) {
        const message =
          error instanceof Error ? error.message : 'Unable to create ticket.';
        res.status(500).json({ error: message });
      }
    }
  );

  return router;
}
