import fs from 'fs'
import path from 'path'
import { Product } from './types'

const DATA_FILE = path.join(process.cwd(), 'data', 'products.json')

function ensureDataDir() {
  const dir = path.dirname(DATA_FILE)
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true })
  }
}

function readProducts(): Product[] {
  ensureDataDir()
  if (!fs.existsSync(DATA_FILE)) {
    fs.writeFileSync(DATA_FILE, JSON.stringify(SEED_PRODUCTS, null, 2))
    return SEED_PRODUCTS
  }
  try {
    const raw = fs.readFileSync(DATA_FILE, 'utf-8')
    return JSON.parse(raw)
  } catch {
    return []
  }
}

function writeProducts(products: Product[]) {
  ensureDataDir()
  fs.writeFileSync(DATA_FILE, JSON.stringify(products, null, 2))
}

export function getAllProducts(): Product[] {
  return readProducts()
}

export function getPublishedProducts(): Product[] {
  return readProducts().filter(p => p.status === 'published')
}

export function getProductById(id: string): Product | undefined {
  return readProducts().find(p => p.id === id)
}

export function createProduct(product: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>): Product {
  const products = readProducts()
  const newProduct: Product = {
    ...product,
    id: Date.now().toString(),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  }
  products.push(newProduct)
  writeProducts(products)
  return newProduct
}

export function updateProduct(id: string, updates: Partial<Product>): Product | null {
  const products = readProducts()
  const idx = products.findIndex(p => p.id === id)
  if (idx === -1) return null
  products[idx] = { ...products[idx], ...updates, updatedAt: new Date().toISOString() }
  writeProducts(products)
  return products[idx]
}

export function deleteProduct(id: string): boolean {
  const products = readProducts()
  const idx = products.findIndex(p => p.id === id)
  if (idx === -1) return false
  products.splice(idx, 1)
  writeProducts(products)
  return true
}

// Seed data for prototype
const SEED_PRODUCTS: Product[] = [
  {
    id: '1',
    name: 'La Mer 修护精华面霜',
    price: 1580,
    description: '经典海蓝之谜修护面霜，深层滋养，持久保湿，适合干性及敏感肌肤使用。',
    images: ['https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=600&q=80'],
    category1: '护肤',
    category2: '面霜',
    hotLevel: 5,
    sortOrder: 1,
    status: 'published',
    supply: {
      type: 'instock',
      stock: 12,
      shippingTime: '24–48 小时内发货',
    },
    createdAt: '2026-04-01T10:00:00Z',
    updatedAt: '2026-04-01T10:00:00Z',
  },
  {
    id: '2',
    name: 'Dior 迪奥真我香水 100ml',
    price: 960,
    description: '标志性的 J\'adore 真我香水，花香调，气质优雅，持久留香。',
    images: ['https://images.unsplash.com/photo-1541643600914-78b084683702?w=600&q=80'],
    category1: '香水',
    category2: '女香',
    hotLevel: 4,
    sortOrder: 2,
    status: 'published',
    supply: {
      type: 'online_proxy',
      estimatedArrival: '预计 5–8 天到货',
    },
    createdAt: '2026-04-01T11:00:00Z',
    updatedAt: '2026-04-01T11:00:00Z',
  },
  {
    id: '3',
    name: 'YSL 圣洛兰黑管口红 N25',
    price: 380,
    description: '经典黑管系列，丝绒质地，显色度极高，持妆效果出众。',
    images: ['https://images.unsplash.com/photo-1586495777744-4e6232bf2919?w=600&q=80'],
    category1: '彩妆',
    category2: '口红',
    hotLevel: 5,
    sortOrder: 3,
    status: 'published',
    supply: {
      type: 'offline_proxy',
      riskNotice: '产品可能没货，请注意 48 小时之内是否退款；如果退款，说明当前无货，请勿重复下单。',
      refundPolicy: '如 48 小时内未确认发货，将自动退款，无需额外操作。',
    },
    createdAt: '2026-04-02T09:00:00Z',
    updatedAt: '2026-04-02T09:00:00Z',
  },
  {
    id: '4',
    name: 'SK-II 神仙水 230ml',
    price: 1050,
    description: 'Pitera™精华成分，改善肌肤纹理，提亮肤色，素颜美肌必备。',
    images: ['https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=600&q=80'],
    category1: '护肤',
    category2: '精华',
    hotLevel: 5,
    sortOrder: 4,
    status: 'published',
    supply: {
      type: 'instock',
      stock: 8,
      shippingTime: '48 小时内发货',
    },
    createdAt: '2026-04-02T10:00:00Z',
    updatedAt: '2026-04-02T10:00:00Z',
  },
  {
    id: '5',
    name: 'Chanel N°5 香水 50ml',
    price: 1200,
    description: '百年经典，馥郁花香调，是每位女性衣橱中不可或缺的优雅之选。',
    images: ['https://images.unsplash.com/photo-1588776814546-1ffcf47267a5?w=600&q=80'],
    category1: '香水',
    category2: '女香',
    hotLevel: 5,
    sortOrder: 5,
    status: 'published',
    supply: {
      type: 'offline_proxy',
      riskNotice: '产品可能没货，请注意 48 小时之内是否退款；如果退款，说明当前无货，请勿重复下单。',
      refundPolicy: '如 48 小时内未确认发货，将自动退款，无需额外操作。',
    },
    createdAt: '2026-04-03T08:00:00Z',
    updatedAt: '2026-04-03T08:00:00Z',
  },
  {
    id: '6',
    name: 'Sulwhasoo 雪花秀人参眼霜',
    price: 780,
    description: '韩方草本精华，淡化细纹，改善眼周暗沉，持续滋润眼部肌肤。',
    images: ['https://images.unsplash.com/photo-1611080626919-7cf5a9dbab12?w=600&q=80'],
    category1: '护肤',
    category2: '面霜',
    hotLevel: 3,
    sortOrder: 6,
    status: 'published',
    supply: {
      type: 'online_proxy',
      estimatedArrival: '预计 7–10 天到货',
    },
    createdAt: '2026-04-03T09:00:00Z',
    updatedAt: '2026-04-03T09:00:00Z',
  },
]
