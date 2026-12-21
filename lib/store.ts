import { neon } from '@neondatabase/serverless';

type PaymentMethod = string;

type Product = {
  id: string;
  slug: string;
  title: string;
  category: string;
  badge?: string;
  description: string;
  priceCents: number;
  fileName: string;
  fileSize: string;
  features: string[];
};

type OrderItem = {
  productId: string;
  title: string;
  unitPriceCents: number;
  quantity: number;
  fileName: string;
};

type Order = {
  id: string;
  reference: string;
  customerName: string;
  customerEmail: string;
  paymentMethod: PaymentMethod;
  status: 'PAID' | 'FAILED';
  totalCents: number;
  createdAt: string;
  items: OrderItem[];
};

function getSql() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error('DATABASE_URL is not set');
  return neon(url);
}

const SEED_PRODUCTS: Product[] = [
  {
    id: 'prod-ui-kit',
    slug: 'hpc-eze-ui-kit',
    title: 'HPC EZE UI Kit Pro',
    category: 'Templates',
    badge: 'Popular',
    description: 'Clean dark-mode components and landing sections for Next.js and Tailwind CSS.',
    priceCents: 2900,
    fileName: 'hpc-eze-ui-kit-license.txt',
    fileSize: '18 MB',
    features: ['40+ responsive blocks', 'TypeScript ready', 'Commercial license'],
  },
  {
    id: 'prod-playbook',
    slug: 'launch-playbook',
    title: 'Digital Launch Playbook',
    category: 'Guides',
    description: 'Step-by-step checklist for pricing, packaging, and shipping digital goods.',
    priceCents: 1900,
    fileName: 'hpc-eze-playbook-license.txt',
    fileSize: '6 MB',
    features: ['Launch timeline', 'Checkout QA sheet', 'Lifetime updates'],
  },
];

function mapProduct(row: Record<string, unknown>): Product {
  return {
    id: String(row.id),
    slug: String(row.slug),
    title: String(row.title),
    category: String(row.category),
    badge: row.badge ? String(row.badge) : undefined,
    description: String(row.description),
    priceCents: Number(row.price_cents),
    fileName: String(row.file_name),
    fileSize: String(row.file_size),
    features: Array.isArray(row.features) ? (row.features as string[]) : [],
  };
}

function mapOrder(row: Record<string, unknown>): Order {
  return {
    id: String(row.id),
    reference: String(row.reference),
    customerName: String(row.customer_name),
    customerEmail: String(row.customer_email),
    paymentMethod: row.payment_method as PaymentMethod,
    status: row.status as Order['status'],
    totalCents: Number(row.total_cents),
    createdAt: new Date(String(row.created_at)).toISOString(),
    items: Array.isArray(row.items) ? (row.items as OrderItem[]) : [],
  };
}

export async function getProducts(): Promise<Product[]> {
  const sql = getSql();
  const existing = await sql`SELECT * FROM products ORDER BY title ASC`;

  if (existing.length === 0) {
    for (const p of SEED_PRODUCTS) {
      await sql`
        INSERT INTO products (id, slug, title, category, badge, description, price_cents, file_name, file_size, features)
        VALUES (${p.id}, ${p.slug}, ${p.title}, ${p.category}, ${p.badge ?? null}, ${p.description}, ${p.priceCents}, ${p.fileName}, ${p.fileSize}, ${JSON.stringify(p.features)}::jsonb)
        ON CONFLICT (id) DO NOTHING
      `;
    }
    const seeded = await sql`SELECT * FROM products ORDER BY title ASC`;
    return seeded.map((r) => mapProduct(r as Record<string, unknown>));
  }

  return existing.map((r) => mapProduct(r as Record<string, unknown>));
}

export async function getProductById(id: string): Promise<Product | null> {
  const products = await getProducts();
  return products.find((p) => p.id === id) ?? null;
}

export async function createOrder(input: {
  customerName: string;
  customerEmail: string;
  paymentMethod: PaymentMethod;
  simulateFailure?: boolean;
  items: { productId: string; quantity: number }[];
}): Promise<Order> {
  const sql = getSql();
  const catalog = await getProducts();
  const byId = new Map(catalog.map((p) => [p.id, p]));

  const orderItems: OrderItem[] = input.items.map((raw) => {
    const product = byId.get(raw.productId);
    if (!product) throw new Error(`Unknown product: ${raw.productId}`);
    const qty = Math.max(1, Math.min(10, Math.floor(raw.quantity)));
    return {
      productId: product.id,
      title: product.title,
      unitPriceCents: product.priceCents,
      quantity: qty,
      fileName: product.fileName,
    };
  });

  const totalCents = orderItems.reduce((sum, i) => sum + i.unitPriceCents * i.quantity, 0);
  const suffix = Math.random().toString(36).slice(2, 6).toUpperCase();
  const id = `ORD-${Date.now().toString(36).toUpperCase()}-${suffix}`;
  const reference = `HPC-${suffix}`;
  const status: Order['status'] = input.simulateFailure ? 'FAILED' : 'PAID';
  const createdAt = new Date().toISOString();

  await sql`
    INSERT INTO orders (id, reference, customer_name, customer_email, payment_method, status, total_cents, created_at, items)
    VALUES (${id}, ${reference}, ${input.customerName}, ${input.customerEmail}, ${input.paymentMethod}, ${status}, ${totalCents}, ${createdAt}, ${JSON.stringify(orderItems)}::jsonb)
  `;

  return {
    id,
    reference,
    customerName: input.customerName,
    customerEmail: input.customerEmail,
    paymentMethod: input.paymentMethod,
    status,
    totalCents,
    createdAt,
    items: orderItems,
  };
}

export async function getOrderById(id: string): Promise<Order | null> {
  const sql = getSql();
  const rows = await sql`SELECT * FROM orders WHERE id = ${id} LIMIT 1`;
  if (rows.length === 0) return null;
  return mapOrder(rows[0] as Record<string, unknown>);
}