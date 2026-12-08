import express from 'express';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { v2 as cloudinary } from 'cloudinary';
import { PRODUCTS, REVIEWS } from './src/data/catalog.ts';
import type {
  CloudinaryImageAsset,
  OrderInput,
  OrderReceipt,
  Product,
  QuoteInput,
  ReviewItem,
  TransactionRecord,
} from './src/types/store.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT) || 3000;
const DATA_DIR = path.resolve(__dirname, 'data');
const STORE_FILE = path.join(DATA_DIR, 'store.json');

// Session signing key read from env with in-memory fallback (never stored in files)
const SESSION_SIGNING_KEY = process.env.SESSION_SECRET?.trim() || crypto.randomBytes(32).toString('hex');

interface PersistentStore {
  orders: OrderReceipt[];
  transactions: TransactionRecord[];
  quotes: Array<QuoteInput & { quoteId: string; createdAt: string }>;
  newsletter: Array<{ email: string; subscribedAt: string }>;
  reviews: ReviewItem[];
  customProducts: Product[];
  cloudinaryOverrides: Record<string, string>;
  adminHash?: string;
}

function loadStore(): PersistentStore {
  try {
    if (fs.existsSync(STORE_FILE)) {
      const raw = fs.readFileSync(STORE_FILE, 'utf-8');
      const parsed = JSON.parse(raw) as Partial<PersistentStore>;
      return {
        orders: Array.isArray(parsed.orders) ? parsed.orders : [],
        transactions: Array.isArray(parsed.transactions) ? parsed.transactions : [],
        quotes: Array.isArray(parsed.quotes) ? parsed.quotes : [],
        newsletter: Array.isArray(parsed.newsletter) ? parsed.newsletter : [],
        reviews: Array.isArray(parsed.reviews) ? parsed.reviews : [],
        customProducts: Array.isArray(parsed.customProducts) ? parsed.customProducts : [],
        cloudinaryOverrides:
          parsed.cloudinaryOverrides && typeof parsed.cloudinaryOverrides === 'object'
            ? parsed.cloudinaryOverrides
            : {},
        adminHash: typeof parsed.adminHash === 'string' ? parsed.adminHash : undefined,
      };
    }
  } catch (err) {
    console.warn('Could not read store.json, initializing fresh store:', err);
  }
  return {
    orders: [],
    transactions: [],
    quotes: [],
    newsletter: [],
    reviews: [],
    customProducts: [],
    cloudinaryOverrides: {},
  };
}

function saveStore(store: PersistentStore): void {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(STORE_FILE, JSON.stringify(store, null, 2), 'utf-8');
  } catch (err) {
    console.warn('Could not persist store.json:', err);
  }
}

const storeData: PersistentStore = loadStore();

// Cloudinary server-side configuration strictly from process.env
function getCloudinaryStatus() {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME?.trim() || 'qudcaa6j';
  const apiKey = process.env.CLOUDINARY_API_KEY?.trim() || '';
  const apiSecret = process.env.CLOUDINARY_API_SECRET?.trim() || '';
  const configured = Boolean(cloudName && apiKey && apiSecret);
  if (configured) {
    cloudinary.config({
      cloud_name: cloudName,
      api_key: apiKey,
      api_secret: apiSecret,
      secure: true,
    });
  }
  return { configured, cloudName };
}

// Scrypt password hashing & verification for Atelier Admin
function hashPasscode(passcode: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(passcode, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPasscodeHash(passcode: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, expectedHex] = parts;
  const actualBuf = crypto.scryptSync(passcode, salt, 64);
  const expectedBuf = Buffer.from(expectedHex, 'hex');
  if (actualBuf.length !== expectedBuf.length) return false;
  return crypto.timingSafeEqual(actualBuf, expectedBuf);
}

function createAdminToken(): string {
  const exp = Date.now() + 1000 * 60 * 60 * 6;
  const payload = Buffer.from(JSON.stringify({ role: 'admin', exp })).toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SIGNING_KEY).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

function verifyAdminToken(authHeader?: string): boolean {
  if (!authHeader || !authHeader.startsWith('Bearer ')) return false;
  const token = authHeader.slice(7).trim();
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [payload, sig] = parts;
  const expectedSig = crypto
    .createHmac('sha256', SESSION_SIGNING_KEY)
    .update(payload)
    .digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return false;
  }
  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf-8')) as {
      role?: string;
      exp?: number;
    };
    return parsed.role === 'admin' && typeof parsed.exp === 'number' && parsed.exp > Date.now();
  } catch {
    return false;
  }
}

function requireAdmin(req: express.Request, res: express.Response, next: express.NextFunction) {
  if (!verifyAdminToken(req.headers.authorization)) {
    res.status(401).json({ error: 'Atelier Studio sign-in required.' });
    return;
  }
  next();
}

function getAllCatalogProducts(): Product[] {
  return [...storeData.customProducts, ...PRODUCTS].map((product) => {
    const cloudUrl = storeData.cloudinaryOverrides[product.id];
    return cloudUrl ? { ...product, image: cloudUrl } : product;
  });
}

function isSafeImageUrl(url: string): boolean {
  if (url.startsWith('/src/assets/images/')) return true;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '8mb' }));

  app.get('/api/health', (_req, res) => {
    const cloud = getCloudinaryStatus();
    res.json({
      ok: true,
      brand: 'Mahira Select',
      origin: 'Pedana, Andhra Pradesh',
      cloudinaryConfigured: cloud.configured,
      cloudinaryCloud: cloud.cloudName,
    });
  });

  // Admin status & first-run claim / sign-in
  app.get('/api/admin/status', (_req, res) => {
    const envPasscodeSet = Boolean(process.env.ADMIN_PASSCODE?.trim());
    const claimed = envPasscodeSet || Boolean(storeData.adminHash);
    const cloud = getCloudinaryStatus();
    res.json({
      claimed,
      cloudinaryConfigured: cloud.configured,
      cloudinaryCloud: cloud.cloudName,
    });
  });

  app.post('/api/admin/setup', (req, res) => {
    const envPasscodeSet = Boolean(process.env.ADMIN_PASSCODE?.trim());
    if (envPasscodeSet || storeData.adminHash) {
      res.status(409).json({ error: 'Atelier Studio passcode is already configured.' });
      return;
    }
    const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode.trim() : '';
    if (passcode.length < 6) {
      res.status(400).json({ error: 'Choose a passcode of at least 6 characters.' });
      return;
    }
    storeData.adminHash = hashPasscode(passcode);
    saveStore(storeData);
    res.status(201).json({ token: createAdminToken() });
  });

  app.post('/api/admin/login', (req, res) => {
    const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode.trim() : '';
    const envPass = process.env.ADMIN_PASSCODE?.trim();
    if (envPass) {
      const a = Buffer.from(passcode);
      const b = Buffer.from(envPass);
      if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
        res.status(401).json({ error: 'Invalid Atelier passcode.' });
        return;
      }
      res.json({ token: createAdminToken() });
      return;
    }
    if (!storeData.adminHash || !verifyPasscodeHash(passcode, storeData.adminHash)) {
      res.status(401).json({ error: 'Invalid Atelier passcode.' });
      return;
    }
    res.json({ token: createAdminToken() });
  });

  // Cloudinary signed image upload endpoint (Admin protected)
  app.post('/api/cloudinary/upload', requireAdmin, async (req, res) => {
    const cloud = getCloudinaryStatus();
    if (!cloud.configured) {
      res.status(503).json({
        error:
          'Set CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET in AI Studio Settings -> Secrets to upload directly to Cloudinary.',
      });
      return;
    }

    const dataUri = typeof req.body?.dataUri === 'string' ? req.body.dataUri.trim() : '';
    if (!/^data:image\/(jpeg|jpg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(dataUri)) {
      res.status(400).json({ error: 'Please select a valid JPEG, PNG, or WebP image file.' });
      return;
    }

    try {
      const result = await cloudinary.uploader.upload(dataUri, {
        folder: 'mahira-select/dresses',
        resource_type: 'image',
        transformation: [{ quality: 'auto', fetch_format: 'auto' }],
      });
      res.status(201).json({
        url: result.secure_url,
        publicId: result.public_id,
      });
    } catch (err) {
      console.error('Cloudinary upload failed:', err);
      res.status(502).json({ error: 'Cloudinary upload failed. Check your Cloudinary credentials.' });
    }
  });

  // Cloudinary asset gallery listing (Server-side secret protected)
  app.get('/api/cloudinary/images', async (_req, res) => {
    const cloud = getCloudinaryStatus();
    if (!cloud.configured) {
      res.json({
        configured: false,
        cloudName: cloud.cloudName,
        images: [] as CloudinaryImageAsset[],
        message:
          'Add CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET in AI Studio Settings → Secrets to browse & sync Cloudinary assets.',
      });
      return;
    }

    try {
      const result = await cloudinary.api.resources({
        type: 'upload',
        max_results: 40,
      });
      const resources = Array.isArray(result?.resources) ? result.resources : [];
      const images: CloudinaryImageAsset[] = resources.map(
        (r: {
          public_id: string;
          secure_url: string;
          created_at?: string;
          width?: number;
          height?: number;
          format?: string;
        }) => ({
          publicId: r.public_id,
          url: r.secure_url,
          createdAt: r.created_at || new Date().toISOString(),
          width: r.width,
          height: r.height,
          format: r.format,
        }),
      );
      res.json({
        configured: true,
        cloudName: cloud.cloudName,
        images,
      });
    } catch (err) {
      console.error('Cloudinary resources lookup failed:', err);
      res.status(502).json({
        configured: true,
        cloudName: cloud.cloudName,
        images: [] as CloudinaryImageAsset[],
        error: 'Unable to fetch resources from Cloudinary. Verify your Cloudinary API key & secret.',
      });
    }
  });

  // Sync built-in dress images into Cloudinary folder mahira-select/dresses
  app.post('/api/cloudinary/sync-catalog', requireAdmin, async (_req, res) => {
    const cloud = getCloudinaryStatus();
    if (!cloud.configured) {
      res.status(503).json({
        error:
          'Set CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET in AI Studio Settings → Secrets before syncing catalog images.',
      });
      return;
    }

    let syncedCount = 0;
    try {
      for (const product of PRODUCTS) {
        if (storeData.cloudinaryOverrides[product.id]) continue;
        if (!product.image.startsWith('/src/assets/images/')) continue;
        const localFile = path.resolve(__dirname, product.image.slice(1));
        if (!fs.existsSync(localFile)) continue;

        const uploaded = await cloudinary.uploader.upload(localFile, {
          folder: 'mahira-select/dresses',
          public_id: product.slug,
          overwrite: false,
          resource_type: 'image',
          transformation: [{ quality: 'auto', fetch_format: 'auto' }],
        });
        storeData.cloudinaryOverrides[product.id] = uploaded.secure_url;
        syncedCount += 1;
      }
      saveStore(storeData);
      res.json({
        syncedCount,
        products: getAllCatalogProducts(),
      });
    } catch (err) {
      console.error('Cloudinary catalog sync failed:', err);
      res.status(502).json({ error: 'Cloudinary catalog sync failed. Check credentials and try again.' });
    }
  });

  // Catalog endpoint
  app.get('/api/products', (req, res) => {
    const category = typeof req.query.category === 'string' ? req.query.category.trim() : '';
    const subCategory =
      typeof req.query.subCategory === 'string' ? req.query.subCategory.trim().toLowerCase() : '';
    const collection = typeof req.query.collection === 'string' ? req.query.collection.trim() : '';
    const occasion = typeof req.query.occasion === 'string' ? req.query.occasion.trim() : '';
    const priceBand = typeof req.query.priceBand === 'string' ? req.query.priceBand.trim() : 'all';
    const saleOnly = req.query.sale === 'true';
    const q = typeof req.query.q === 'string' ? req.query.q.trim().toLowerCase() : '';
    const sort = typeof req.query.sort === 'string' ? req.query.sort.trim() : 'featured';

    const allProducts = getAllCatalogProducts();
    let list = [...allProducts];

    if (category && category !== 'all') {
      list = list.filter((p) => p.category === category);
    }
    if (subCategory) {
      list = list.filter(
        (p) =>
          p.subCategory.toLowerCase().includes(subCategory) ||
          p.name.toLowerCase().includes(subCategory) ||
          p.categoryLabel.toLowerCase().includes(subCategory),
      );
    }
    if (
      collection &&
      (collection === 'new-arrivals' || collection === 'best-sellers' || collection === 'trending')
    ) {
      list = list.filter((p) => p.collections.includes(collection));
    }
    if (
      occasion &&
      (occasion === 'everyday' ||
        occasion === 'office' ||
        occasion === 'festive' ||
        occasion === 'wedding')
    ) {
      list = list.filter((p) => p.occasions.includes(occasion));
    }
    if (saleOnly) {
      list = list.filter((p) => Boolean(p.compareAtPrice && p.compareAtPrice > p.price));
    }
    if (priceBand === 'under-499') {
      list = list.filter((p) => p.price < 500);
    } else if (priceBand === 'under-999') {
      list = list.filter((p) => p.price < 1000);
    } else if (priceBand === 'under-1999') {
      list = list.filter((p) => p.price < 2000);
    } else if (priceBand === '2000-plus') {
      list = list.filter((p) => p.price >= 2000);
    }

    if (q) {
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.categoryLabel.toLowerCase().includes(q) ||
          p.subCategory.toLowerCase().includes(q) ||
          p.craftOrigin.toLowerCase().includes(q) ||
          p.fabric.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q),
      );
    }

    if (sort === 'price-asc') {
      list.sort((a, b) => a.price - b.price);
    } else if (sort === 'price-desc') {
      list.sort((a, b) => b.price - a.price);
    }

    res.json({
      products: list,
      total: list.length,
      counts: {
        all: allProducts.length,
        'anarkali-dresses': allProducts.filter((p) => p.category === 'anarkali-dresses').length,
        'kalamkari-suits': allProducts.filter((p) => p.category === 'kalamkari-suits').length,
        'kurta-sets': allProducts.filter((p) => p.category === 'kurta-sets').length,
        'midi-maxi': allProducts.filter((p) => p.category === 'midi-maxi').length,
        'lehenga-dresses': allProducts.filter((p) => p.category === 'lehenga-dresses').length,
        'dress-materials': allProducts.filter((p) => p.category === 'dress-materials').length,
      },
    });
  });

  // Add new dress product (Admin protected)
  app.post('/api/products', requireAdmin, (req, res) => {
    const body = req.body as Partial<Product>;
    if (!body?.name?.trim() || !body?.category || !body?.price || !body?.image?.trim()) {
      res.status(400).json({ error: 'Dress name, category, price, and image URL are required.' });
      return;
    }
    if (!isSafeImageUrl(body.image.trim())) {
      res.status(400).json({ error: 'Please provide a valid HTTPS Cloudinary image URL.' });
      return;
    }
    const price = Math.max(100, Math.round(Number(body.price)));
    const id = `ms-c-${Date.now()}`;
    const slug = `${body.name
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')}-${Date.now().toString().slice(-4)}`;

    const categoryLabels: Record<string, string> = {
      'anarkali-dresses': 'Anarkali Dresses',
      'kalamkari-suits': 'Kalamkari Suits',
      'kurta-sets': 'Kurta Sets',
      'midi-maxi': 'Midi & Maxi Dresses',
      'lehenga-dresses': 'Lehenga & Sharara',
      'dress-materials': 'Dress Materials',
    };

    const newProduct: Product = {
      id,
      slug,
      name: body.name.trim().slice(0, 140),
      category: body.category,
      categoryLabel: categoryLabels[body.category] || 'Dresses',
      subCategory: (body.subCategory || 'Signature Dress').trim().slice(0, 60),
      craftOrigin: (body.craftOrigin || 'Pedana Atelier').trim().slice(0, 60),
      price,
      compareAtPrice:
        body.compareAtPrice && Number(body.compareAtPrice) > price
          ? Math.round(Number(body.compareAtPrice))
          : undefined,
      freeShipping: true,
      isNew: true,
      collections: ['new-arrivals', 'trending'],
      occasions: Array.isArray(body.occasions) && body.occasions.length > 0 ? body.occasions : ['festive'],
      image: body.image.trim(),
      fabric: (body.fabric || 'Pure Handloom Cotton').trim().slice(0, 120),
      lengthOrFit: (body.lengthOrFit || 'Tailored Regular Fit').trim().slice(0, 120),
      care: (body.care || 'Gentle cold hand wash; dry in shade.').trim().slice(0, 160),
      description: (
        body.description || 'Crafted in our Pedana atelier with breathable natural textiles.'
      )
        .trim()
        .slice(0, 500),
      sizes:
        Array.isArray(body.sizes) && body.sizes.length > 0
          ? body.sizes
          : ['XS', 'S', 'M', 'L', 'XL'],
      rating: 5.0,
      reviewCount: 1,
      inStock: true,
    };

    storeData.customProducts.unshift(newProduct);
    saveStore(storeData);
    res.status(201).json({ product: newProduct });
  });

  app.get('/api/products/:slug', (req, res) => {
    const allProducts = getAllCatalogProducts();
    const product = allProducts.find((p) => p.slug === req.params.slug || p.id === req.params.slug);
    if (!product) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }
    const related = allProducts
      .filter((p) => p.id !== product.id && p.category === product.category)
      .slice(0, 4);
    res.json({ product, related });
  });

  app.get('/api/reviews', (_req, res) => {
    const allReviews = [...storeData.reviews, ...REVIEWS];
    const avg = allReviews.reduce((s, r) => s + r.rating, 0) / Math.max(1, allReviews.length);
    res.json({
      reviews: allReviews,
      averageRating: Number(avg.toFixed(1)),
      totalReviews: 245 + allReviews.length,
    });
  });

  app.post('/api/reviews', (req, res) => {
    const body = req.body as Partial<ReviewItem>;
    if (!body?.author?.trim() || !body?.comment?.trim()) {
      res.status(400).json({ error: 'Please include your name and review comment.' });
      return;
    }
    const rating = Math.max(1, Math.min(5, Math.round(Number(body.rating) || 5)));
    const newReview: ReviewItem = {
      id: `rev-u-${Date.now()}`,
      author: body.author.trim().slice(0, 80),
      city: (body.city || 'India').trim().slice(0, 60),
      rating,
      purchasedItem: (body.purchasedItem || 'Mahira Select Collection').trim().slice(0, 120),
      comment: body.comment.trim().slice(0, 400),
      date: new Date().toLocaleDateString('en-IN', { month: 'long', year: 'numeric' }),
    };
    storeData.reviews.unshift(newReview);
    saveStore(storeData);
    res.status(201).json({ review: newReview });
  });

  app.post('/api/orders', (req, res) => {
    const body = req.body as Partial<OrderInput>;
    if (
      !body ||
      !body.customerName?.trim() ||
      !body.phone?.trim() ||
      !body.email?.trim() ||
      !body.address?.trim() ||
      !body.city?.trim() ||
      !body.state?.trim() ||
      !body.pincode?.trim() ||
      !Array.isArray(body.items) ||
      body.items.length === 0
    ) {
      res.status(400).json({ error: 'Please complete all shipping fields and add at least one item.' });
      return;
    }

    const allProducts = getAllCatalogProducts();
    const lineItems: OrderReceipt['items'] = [];
    let subtotal = 0;

    for (const reqItem of body.items) {
      const product = allProducts.find((p) => p.id === reqItem.productId);
      if (!product) {
        res.status(400).json({ error: `Unknown product ID: ${reqItem.productId}` });
        return;
      }
      const qty = Math.max(1, Math.min(20, Math.floor(Number(reqItem.quantity) || 1)));
      const lineTotal = product.price * qty;
      subtotal += lineTotal;
      lineItems.push({
        productId: product.id,
        name: product.name,
        size: (reqItem.size || product.sizes[0] || 'Free Size').slice(0, 40),
        quantity: qty,
        unitPrice: product.price,
        lineTotal,
      });
    }

    const rawMethod = body.paymentMethod;
    const paymentMethod =
      rawMethod === 'cod'
        ? 'cod'
        : rawMethod === 'card'
        ? 'card'
        : rawMethod === 'upi'
        ? 'upi'
        : 'prepaid';
    const isCod = paymentMethod === 'cod';
    const discount = isCod ? 0 : Math.round(subtotal * 0.05);
    const netAmount = subtotal - discount;
    const shippingFee = netAmount >= 499 ? 0 : 49;
    const total = netAmount + shippingFee;

    const orderNum = 1042 + storeData.orders.length;
    const orderId = `MS-${orderNum}`;
    const transactionId = `TXN-${Date.now().toString(36).toUpperCase()}-${orderNum}`;
    const paymentStatus: 'Captured' | 'COD Scheduled' = isCod ? 'COD Scheduled' : 'Captured';
    const refPrefix = isCod ? 'COD' : paymentMethod === 'card' ? 'CARD' : 'UPI';
    const paymentChannelLabel = isCod
      ? 'Cash on Delivery'
      : paymentMethod === 'card'
      ? 'Card / NetBanking'
      : 'UPI Instant Pay';
    const paymentReference = `${refPrefix}-${crypto
      .randomBytes(3)
      .toString('hex')
      .toUpperCase()}`;

    const deliveryDate = new Date(Date.now() + 4 * 24 * 60 * 60 * 1000).toLocaleDateString('en-IN', {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
    });

    const createdAt = new Date().toISOString();
    const receipt: OrderReceipt = {
      orderId,
      transactionId,
      paymentStatus,
      paymentReference,
      paymentChannelLabel,
      status: isCod
        ? 'Confirmed (COD) — Dispatch Scheduled'
        : 'Confirmed — Preparing Shipment from Pedana',
      createdAt,
      estimatedDelivery: deliveryDate,
      customerName: body.customerName.trim().slice(0, 100),
      phone: body.phone.trim().slice(0, 20),
      email: body.email.trim().slice(0, 120),
      shippingAddress: `${body.address.trim()}, ${body.city.trim()}, ${body.state.trim()} - ${body.pincode.trim()}`,
      paymentMethod,
      subtotal,
      discount,
      shippingFee,
      total,
      items: lineItems,
    };

    const transaction: TransactionRecord = {
      transactionId,
      orderId,
      customerName: receipt.customerName,
      paymentMethod,
      paymentChannelLabel,
      amount: total,
      status: paymentStatus,
      referenceCode: paymentReference,
      createdAt,
    };

    storeData.orders.unshift(receipt);
    storeData.transactions.unshift(transaction);
    saveStore(storeData);

    res.status(201).json({ order: receipt, transaction });
  });

  app.get('/api/transactions', (_req, res) => {
    res.json({ transactions: storeData.transactions });
  });

  app.get('/api/orders/:orderId', (req, res) => {
    const cleanId = req.params.orderId.replace(/^#/, '').trim().toUpperCase();
    const order = storeData.orders.find(
      (o) => o.orderId.toUpperCase() === cleanId || o.transactionId?.toUpperCase() === cleanId,
    );
    if (!order) {
      res.status(404).json({ error: `No order or transaction found for reference #${cleanId}.` });
      return;
    }
    res.json({ order });
  });

  app.post('/api/quotes', (req, res) => {
    const body = req.body as Partial<QuoteInput>;
    if (!body?.name?.trim() || !body?.phone?.trim() || !body?.email?.trim()) {
      res.status(400).json({ error: 'Name, phone number, and email are required for a quote request.' });
      return;
    }
    const entry = {
      quoteId: `MSQ-${201 + storeData.quotes.length}`,
      name: body.name.trim().slice(0, 100),
      businessOrEvent: (body.businessOrEvent || 'Personal / Boutique').trim().slice(0, 120),
      phone: body.phone.trim().slice(0, 20),
      email: body.email.trim().slice(0, 120),
      categoryInterest: (body.categoryInterest || 'Anarkali Dresses & Kalamkari Suits')
        .trim()
        .slice(0, 80),
      quantityEstimate: (body.quantityEstimate || '10–25 pieces').trim().slice(0, 40),
      gstRequired: Boolean(body.gstRequired),
      notes: (body.notes || '').trim().slice(0, 500),
      createdAt: new Date().toISOString(),
    };
    storeData.quotes.unshift(entry);
    saveStore(storeData);
    res.status(201).json({ quote: entry });
  });

  app.post('/api/newsletter', (req, res) => {
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    if (!email || !email.includes('@')) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }
    const exists = storeData.newsletter.some((n) => n.email === email);
    if (!exists) {
      storeData.newsletter.push({ email, subscribedAt: new Date().toISOString() });
      saveStore(storeData);
    }
    res.status(201).json({ ok: true, message: 'You are on the list for our next Pedana edit.' });
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: false,
        ws: false,
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Mahira Select full-stack server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
