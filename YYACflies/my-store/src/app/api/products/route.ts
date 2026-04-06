import { NextRequest, NextResponse } from 'next/server'
import { getAllProducts, getPublishedProducts, createProduct } from '@/lib/store'
import { ProductStatus } from '@/lib/types'

export async function GET(req: NextRequest) {
  const status = req.nextUrl.searchParams.get('status') as ProductStatus | null
  const products = status === 'published' ? getPublishedProducts() : getAllProducts()
  return NextResponse.json(products)
}

export async function POST(req: NextRequest) {
  const body = await req.json()
  const product = createProduct(body)
  return NextResponse.json(product)
}
