export type SupplyType = 'instock' | 'online_proxy' | 'offline_proxy'
export type ProductStatus = 'draft' | 'published' | 'unpublished'

export interface SupplyInfo {
  type: SupplyType
  // instock fields
  stock?: number
  shippingTime?: string
  // online_proxy fields
  estimatedArrival?: string
  // offline_proxy fields
  riskNotice?: string
  refundPolicy?: string
}

export interface Product {
  id: string
  name: string
  price: number
  description: string
  images: string[]
  category1: string
  category2: string
  hotLevel: number // 1-5
  sortOrder: number
  status: ProductStatus
  supply: SupplyInfo
  createdAt: string
  updatedAt: string
}

export interface Category {
  name: string
  children: string[]
}

export const CATEGORIES: Category[] = [
  { name: '护肤', children: ['面霜', '精华', '面膜', '洁面', '防晒'] },
  { name: '彩妆', children: ['口红', '粉底', '眼影', '腮红'] },
  { name: '香水', children: ['女香', '男香', '中性香'] },
  { name: '美发', children: ['护发', '造型', '染发'] },
  { name: '身体护理', children: ['身体乳', '沐浴', '磨砂'] },
]

export const SUPPLY_TYPE_LABELS: Record<SupplyType, string> = {
  instock: '现货',
  online_proxy: '线上代购',
  offline_proxy: '线下代购',
}

export const STATUS_LABELS: Record<ProductStatus, string> = {
  draft: '草稿',
  published: '已上架',
  unpublished: '已下架',
}
