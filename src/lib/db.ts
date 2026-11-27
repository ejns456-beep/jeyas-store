import { createClient, Client } from '@libsql/client';
import bcrypt from 'bcryptjs';

export interface PreparedStatement {
  get: (...params: any[]) => Promise<any>;
  all: (...params: any[]) => Promise<any[]>;
  run: (...params: any[]) => Promise<{ changes: number }>;
}

export interface DbAdapter {
  prepare: (sql: string) => PreparedStatement;
  exec: (sql: string) => Promise<void>;
}

let client: Client | null = null;
let initPromise: Promise<void> | null = null;

function cleanEnvUrl(raw?: string): string {
  if (!raw) return 'file:./prisma/dev.db';
  let cleaned = raw.trim().replace(/^["']|["']$/g, '').trim();
  if (cleaned.startsWith('TURSO_DATABASE_URL=')) {
    cleaned = cleaned.slice('TURSO_DATABASE_URL='.length).trim().replace(/^["']|["']$/g, '').trim();
  }
  if (!cleaned) return 'file:./prisma/dev.db';
  if (!/^(libsql|https?|wss?|file):/.test(cleaned) && cleaned.includes('.')) {
    cleaned = 'libsql://' + cleaned;
  }
  return cleaned;
}

function cleanEnvToken(raw?: string): string | undefined {
  if (!raw) return undefined;
  let cleaned = raw.trim().replace(/^["']|["']$/g, '').trim();
  if (cleaned.startsWith('TURSO_AUTH_TOKEN=')) {
    cleaned = cleaned.slice('TURSO_AUTH_TOKEN='.length).trim().replace(/^["']|["']$/g, '').trim();
  }
  return cleaned || undefined;
}

function getClient(): Client {
  if (!client) {
    const url = cleanEnvUrl(process.env.TURSO_DATABASE_URL);
    const authToken = cleanEnvToken(process.env.TURSO_AUTH_TOKEN);
    client = createClient({
      url,
      ...(authToken ? { authToken } : {}),
    });
  }
  return client;
}

export async function getDb(): Promise<DbAdapter> {
  const c = getClient();
  if (!initPromise) {
    initPromise = initDb(c).catch((err) => {
      initPromise = null;
      throw err;
    });
  }
  await initPromise;

  return {
    prepare: (sql: string): PreparedStatement => ({
      get: async (...params: any[]) => {
        const res = await c.execute({ sql, args: params });
        return res.rows[0] ? { ...res.rows[0] } : undefined;
      },
      all: async (...params: any[]) => {
        const res = await c.execute({ sql, args: params });
        return res.rows.map((r) => ({ ...r }));
      },
      run: async (...params: any[]) => {
        const res = await c.execute({ sql, args: params });
        return { changes: res.rowsAffected };
      },
    }),
    exec: async (sql: string) => {
      await c.executeMultiple(sql);
    },
  };
}

async function initDb(c: Client) {
  await c.executeMultiple(`
    CREATE TABLE IF NOT EXISTS admins (
      id TEXT PRIMARY KEY,
      username TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      name TEXT NOT NULL,
      createdAt TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS categories (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      nameTa TEXT DEFAULT '',
      image TEXT DEFAULT '',
      description TEXT DEFAULT '',
      sortOrder INTEGER DEFAULT 0,
      isActive INTEGER DEFAULT 1,
      createdAt TEXT DEFAULT (datetime('now')),
      updatedAt TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS products (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      nameTa TEXT DEFAULT '',
      description TEXT DEFAULT '',
      image TEXT DEFAULT '/placeholder.jpg',
      images TEXT DEFAULT '[]',
      categoryId TEXT NOT NULL,
      isActive INTEGER DEFAULT 1,
      isFeatured INTEGER DEFAULT 0,
      rating REAL DEFAULT 0,
      reviewCount INTEGER DEFAULT 0,
      sortOrder INTEGER DEFAULT 0,
      tags TEXT DEFAULT '',
      createdAt TEXT DEFAULT (datetime('now')),
      updatedAt TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (categoryId) REFERENCES categories(id)
    );

    CREATE TABLE IF NOT EXISTS product_variants (
      id TEXT PRIMARY KEY,
      productId TEXT NOT NULL,
      label TEXT NOT NULL,
      weight REAL NOT NULL,
      unit TEXT DEFAULT 'g',
      price REAL NOT NULL,
      offerPrice REAL,
      stock INTEGER DEFAULT 100,
      isActive INTEGER DEFAULT 1,
      sortOrder INTEGER DEFAULT 0,
      createdAt TEXT DEFAULT (datetime('now')),
      updatedAt TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (productId) REFERENCES products(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS customers (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      phone TEXT UNIQUE NOT NULL,
      email TEXT DEFAULT '',
      whatsappNumber TEXT DEFAULT '',
      address TEXT DEFAULT '',
      city TEXT DEFAULT '',
      pincode TEXT DEFAULT '',
      latitude REAL,
      longitude REAL,
      createdAt TEXT DEFAULT (datetime('now')),
      updatedAt TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS cart_items (
      id TEXT PRIMARY KEY,
      customerId TEXT NOT NULL,
      productId TEXT NOT NULL,
      variantId TEXT NOT NULL,
      quantity INTEGER DEFAULT 1,
      createdAt TEXT DEFAULT (datetime('now')),
      updatedAt TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (customerId) REFERENCES customers(id) ON DELETE CASCADE,
      FOREIGN KEY (productId) REFERENCES products(id),
      FOREIGN KEY (variantId) REFERENCES product_variants(id),
      UNIQUE(customerId, variantId)
    );

    CREATE TABLE IF NOT EXISTS favorites (
      id TEXT PRIMARY KEY,
      customerId TEXT NOT NULL,
      productId TEXT NOT NULL,
      createdAt TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (customerId) REFERENCES customers(id) ON DELETE CASCADE,
      FOREIGN KEY (productId) REFERENCES products(id) ON DELETE CASCADE,
      UNIQUE(customerId, productId)
    );

    CREATE TABLE IF NOT EXISTS orders (
      id TEXT PRIMARY KEY,
      orderNumber TEXT UNIQUE NOT NULL,
      customerId TEXT NOT NULL,
      status TEXT DEFAULT 'pending',
      totalAmount REAL NOT NULL,
      deliveryCharge REAL DEFAULT 0,
      discount REAL DEFAULT 0,
      grandTotal REAL NOT NULL,
      paymentMethod TEXT DEFAULT 'cod',
      paymentStatus TEXT DEFAULT 'pending',
      razorpayOrderId TEXT,
      razorpayPaymentId TEXT,
      deliveryAddress TEXT NOT NULL,
      city TEXT DEFAULT '',
      pincode TEXT DEFAULT '',
      customerName TEXT NOT NULL,
      customerPhone TEXT NOT NULL,
      whatsappNumber TEXT DEFAULT '',
      latitude REAL,
      longitude REAL,
      deliveryLatitude REAL,
      deliveryLongitude REAL,
      notes TEXT DEFAULT '',
      createdAt TEXT DEFAULT (datetime('now')),
      updatedAt TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (customerId) REFERENCES customers(id)
    );

    CREATE TABLE IF NOT EXISTS order_items (
      id TEXT PRIMARY KEY,
      orderId TEXT NOT NULL,
      productId TEXT NOT NULL,
      variantId TEXT NOT NULL,
      quantity INTEGER NOT NULL,
      price REAL NOT NULL,
      total REAL NOT NULL,
      productName TEXT NOT NULL,
      variantLabel TEXT NOT NULL,
      createdAt TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (orderId) REFERENCES orders(id) ON DELETE CASCADE,
      FOREIGN KEY (productId) REFERENCES products(id),
      FOREIGN KEY (variantId) REFERENCES product_variants(id)
    );

    CREATE TABLE IF NOT EXISTS order_status_history (
      id TEXT PRIMARY KEY,
      orderId TEXT NOT NULL,
      status TEXT NOT NULL,
      message TEXT DEFAULT '',
      createdAt TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (orderId) REFERENCES orders(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS site_settings (
      id TEXT PRIMARY KEY DEFAULT 'main',
      siteName TEXT DEFAULT 'Jaya''s Homemade Food and Masalas',
      siteNameTa TEXT DEFAULT '',
      tagline TEXT DEFAULT 'Homemade with Love ❤️',
      taglineTa TEXT DEFAULT '',
      logo TEXT DEFAULT '',
      bannerImage TEXT DEFAULT '',
      bannerTitle TEXT DEFAULT 'Fresh Homemade Masalas & Foods',
      bannerSubtitle TEXT DEFAULT 'Made with traditional recipes, delivered to your doorstep',
      aboutText TEXT DEFAULT '',
      phone TEXT DEFAULT '',
      whatsappNumber TEXT DEFAULT '',
      email TEXT DEFAULT '',
      address TEXT DEFAULT '',
      city TEXT DEFAULT '',
      pincode TEXT DEFAULT '',
      instagram TEXT DEFAULT '',
      facebook TEXT DEFAULT '',
      youtube TEXT DEFAULT '',
      deliveryCharge REAL DEFAULT 40,
      freeDeliveryMin REAL DEFAULT 500,
      minOrderAmount REAL DEFAULT 100,
      deliveryPerKm REAL DEFAULT 10,
      storeLatitude REAL,
      storeLongitude REAL,
      razorpayKeyId TEXT DEFAULT '',
      razorpaySecret TEXT DEFAULT '',
      whatsappApiKey TEXT DEFAULT '',
      primaryColor TEXT DEFAULT '#D97706',
      secondaryColor TEXT DEFAULT '#92400E',
      accentColor TEXT DEFAULT '#FEF3C7',
      heroImages TEXT DEFAULT '[]',
      announcement TEXT DEFAULT '',
      isMaintenanceMode INTEGER DEFAULT 0,
      createdAt TEXT DEFAULT (datetime('now')),
      updatedAt TEXT DEFAULT (datetime('now'))
    );

    INSERT OR IGNORE INTO site_settings (id) VALUES ('main');
  `);

  // Safe migrations for existing databases
  const alterColumns = [
    'ALTER TABLE site_settings ADD COLUMN deliveryPerKm REAL DEFAULT 10',
    'ALTER TABLE site_settings ADD COLUMN storeLatitude REAL',
    'ALTER TABLE site_settings ADD COLUMN storeLongitude REAL',
  ];
  for (const stmt of alterColumns) {
    try {
      await c.execute(stmt);
    } catch {
      // Column already exists
    }
  }

  // Seed admin if not exists
  const adminRes = await c.execute('SELECT id FROM admins LIMIT 1');
  if (adminRes.rows.length === 0) {
    const hashedPassword = bcrypt.hashSync('admin123', 10);
    await c.execute({
      sql: 'INSERT INTO admins (id, username, password, name) VALUES (?, ?, ?, ?)',
      args: [generateId(), 'admin', hashedPassword, 'Jaya Admin'],
    });
  }

  // Seed categories & products if not exists
  const catRes = await c.execute('SELECT COUNT(*) as count FROM categories');
  const catCount = Number(catRes.rows[0]?.count || 0);
  if (catCount === 0) {
    const categories = [
      { name: 'Masala Powders', nameTa: 'மசாலா பொடிகள்', sortOrder: 1 },
      { name: 'Pickles', nameTa: 'ஊறுகாய்', sortOrder: 2 },
      { name: 'Ready to Cook', nameTa: 'சமைக்க தயார்', sortOrder: 3 },
      { name: 'Snacks', nameTa: 'சிற்றுண்டிகள்', sortOrder: 4 },
      { name: 'Rice & Grains', nameTa: 'அரிசி & தானியங்கள்', sortOrder: 5 },
      { name: 'Sweets', nameTa: 'இனிப்புகள்', sortOrder: 6 },
    ];
    for (const cat of categories) {
      await c.execute({
        sql: 'INSERT INTO categories (id, name, nameTa, sortOrder) VALUES (?, ?, ?, ?)',
        args: [generateId(), cat.name, cat.nameTa, cat.sortOrder],
      });
    }

    const catsRes = await c.execute('SELECT id, name FROM categories');
    const cats = catsRes.rows as any[];
    const masalaCat = cats.find((c) => c.name === 'Masala Powders');
    const pickleCat = cats.find((c) => c.name === 'Pickles');
    const snacksCat = cats.find((c) => c.name === 'Snacks');

    if (masalaCat) {
      const products = [
        { name: 'Sambar Powder', desc: 'Traditional homemade sambar masala powder made with fresh spices', featured: 1 },
        { name: 'Rasam Powder', desc: 'Aromatic rasam powder with hand-picked spices', featured: 1 },
        { name: 'Chicken Masala', desc: 'Special blend chicken masala for authentic taste', featured: 0 },
        { name: 'Biryani Masala', desc: 'Premium biryani masala powder for restaurant-style biryani', featured: 1 },
        { name: 'Chilli Powder', desc: 'Pure red chilli powder, medium spice', featured: 0 },
        { name: 'Turmeric Powder', desc: 'Organic turmeric powder, freshly ground', featured: 0 },
        { name: 'Coriander Powder', desc: 'Freshly ground coriander powder', featured: 0 },
        { name: 'Garam Masala', desc: 'Premium garam masala blend', featured: 1 },
      ];
      for (const p of products) {
        const pid = generateId();
        await c.execute({
          sql: 'INSERT INTO products (id, name, description, categoryId, isFeatured) VALUES (?, ?, ?, ?, ?)',
          args: [pid, p.name, p.desc, masalaCat.id, p.featured],
        });
        const vars = [
          ['100g Pack', 100, 60, 55, 1],
          ['250g Pack', 250, 140, 125, 2],
          ['500g Pack', 500, 260, 240, 3],
          ['1 Kg Pack', 1000, 499, 449, 4],
        ];
        for (const v of vars) {
          await c.execute({
            sql: 'INSERT INTO product_variants (id, productId, label, weight, unit, price, offerPrice, sortOrder) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
            args: [generateId(), pid, v[0], v[1], 'g', v[2], v[3], v[4]],
          });
        }
      }
    }

    if (pickleCat) {
      const pickles = [
        { name: 'Mango Pickle', desc: 'Traditional homemade mango pickle', featured: 1 },
        { name: 'Lemon Pickle', desc: 'Tangy lemon pickle made with fresh lemons', featured: 0 },
        { name: 'Mixed Vegetable Pickle', desc: 'Assorted vegetable pickle blend', featured: 1 },
      ];
      for (const p of pickles) {
        const pid = generateId();
        await c.execute({
          sql: 'INSERT INTO products (id, name, description, categoryId, isFeatured) VALUES (?, ?, ?, ?, ?)',
          args: [pid, p.name, p.desc, pickleCat.id, p.featured],
        });
        const vars = [
          ['250g Jar', 250, 150, 135, 1],
          ['500g Jar', 500, 280, 250, 2],
          ['1 Kg Jar', 1000, 520, 475, 3],
        ];
        for (const v of vars) {
          await c.execute({
            sql: 'INSERT INTO product_variants (id, productId, label, weight, unit, price, offerPrice, sortOrder) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
            args: [generateId(), pid, v[0], v[1], 'g', v[2], v[3], v[4]],
          });
        }
      }
    }

    if (snacksCat) {
      const snacks = [
        { name: 'Murukku', desc: 'Crispy homemade murukku', featured: 1 },
        { name: 'Mixture', desc: 'South Indian mixture, crunchy and spicy', featured: 0 },
      ];
      for (const p of snacks) {
        const pid = generateId();
        await c.execute({
          sql: 'INSERT INTO products (id, name, description, categoryId, isFeatured) VALUES (?, ?, ?, ?, ?)',
          args: [pid, p.name, p.desc, snacksCat.id, p.featured],
        });
        const vars = [
          ['200g Pack', 200, 120, 110, 1],
          ['500g Pack', 500, 280, 250, 2],
        ];
        for (const v of vars) {
          await c.execute({
            sql: 'INSERT INTO product_variants (id, productId, label, weight, unit, price, offerPrice, sortOrder) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
            args: [generateId(), pid, v[0], v[1], 'g', v[2], v[3], v[4]],
          });
        }
      }
    }
  }
}

export function generateId(): string {
  return 'id_' + Date.now().toString(36) + '_' + Math.random().toString(36).substring(2, 9);
}
