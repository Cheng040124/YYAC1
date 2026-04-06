import { notFound } from 'next/navigation'
import Link from 'next/link'
import { getProductById } from '@/lib/store'
import { SUPPLY_TYPE_LABELS } from '@/lib/types'

export default async function ProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const product = getProductById(id)
  if (!product) notFound()

  const supply = product.supply

  return (
    <div style={{ minHeight: '100vh', background: '#fafafa' }}>
      {/* Header */}
      <header style={{ background: '#fff', borderBottom: '1px solid #eee', position: 'sticky', top: 0, zIndex: 100 }}>
        <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '0 24px', display: 'flex', alignItems: 'center', height: '56px', gap: '16px' }}>
          <Link href="/" style={{ fontSize: '0.875rem', color: '#666', display: 'flex', alignItems: 'center', gap: '4px' }}>
            ← 返回
          </Link>
          <span style={{ color: '#ccc' }}>/</span>
          <span style={{ fontSize: '0.875rem', color: '#111' }}>{product.name}</span>
        </div>
      </header>

      <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '40px 24px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '60px', alignItems: 'flex-start' }}>

          {/* Images */}
          <div>
            <div style={{ borderRadius: '12px', overflow: 'hidden', background: '#f0f0f0' }}>
              <img
                src={product.images[0]}
                alt={product.name}
                style={{ width: '100%', height: 'auto', display: 'block' }}
              />
            </div>
          </div>

          {/* Info */}
          <div style={{ paddingTop: '8px' }}>
            {/* Category */}
            <div style={{ marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span style={{ fontSize: '0.75rem', color: '#999' }}>{product.category1}</span>
              {product.category2 && (
                <>
                  <span style={{ color: '#ccc', fontSize: '0.75rem' }}>/</span>
                  <span style={{ fontSize: '0.75rem', color: '#999' }}>{product.category2}</span>
                </>
              )}
            </div>

            {/* Name */}
            <h1 style={{ fontSize: '1.5rem', fontWeight: 600, lineHeight: 1.4, marginBottom: '16px', color: '#111' }}>
              {product.name}
            </h1>

            {/* Hot level */}
            <div style={{ marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontSize: '1.1rem' }}>{'🔥'.repeat(product.hotLevel)}</span>
              <span style={{ fontSize: '0.8rem', color: '#888' }}>{product.hotLevel} 火热销</span>
            </div>

            {/* Price */}
            <div style={{ marginBottom: '28px' }}>
              <span style={{ fontSize: '2rem', fontWeight: 700, color: '#111' }}>
                ¥{product.price.toLocaleString()}
              </span>
            </div>

            {/* Supply info */}
            <div style={{
              background: '#f8f8f8',
              borderRadius: '10px',
              padding: '16px 18px',
              marginBottom: '24px',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
                <span style={{
                  fontSize: '0.75rem',
                  fontWeight: 600,
                  padding: '3px 8px',
                  borderRadius: '4px',
                  ...(supply.type === 'instock'
                    ? { background: '#e8f5e9', color: '#2e7d32' }
                    : supply.type === 'online_proxy'
                    ? { background: '#e3f2fd', color: '#1565c0' }
                    : { background: '#fff3e0', color: '#e65100' }),
                }}>
                  {SUPPLY_TYPE_LABELS[supply.type]}
                </span>
              </div>

              {supply.type === 'instock' && (
                <div style={{ fontSize: '0.875rem', color: '#555', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  <p>📦 库存充足，现货 {supply.stock} 件</p>
                  <p>🚀 {supply.shippingTime}</p>
                </div>
              )}

              {supply.type === 'online_proxy' && (
                <div style={{ fontSize: '0.875rem', color: '#555', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  <p>🛒 下单后商家采购</p>
                  <p>📅 {supply.estimatedArrival}</p>
                </div>
              )}

              {supply.type === 'offline_proxy' && (
                <div>
                  <div style={{
                    background: '#fff3cd',
                    border: '1px solid #ffc107',
                    borderRadius: '6px',
                    padding: '12px 14px',
                    fontSize: '0.8rem',
                    color: '#856404',
                    lineHeight: 1.6,
                    marginBottom: '8px',
                  }}>
                    ⚠️ <strong>重要提示：</strong>{supply.riskNotice}
                  </div>
                  {supply.refundPolicy && (
                    <p style={{ fontSize: '0.75rem', color: '#888' }}>退款说明：{supply.refundPolicy}</p>
                  )}
                </div>
              )}
            </div>

            {/* Description */}
            {product.description && (
              <div style={{ marginBottom: '32px' }}>
                <h3 style={{ fontSize: '0.8rem', fontWeight: 600, color: '#999', letterSpacing: '0.05em', marginBottom: '10px', textTransform: 'uppercase' }}>商品说明</h3>
                <p style={{ fontSize: '0.9rem', color: '#555', lineHeight: 1.8 }}>{product.description}</p>
              </div>
            )}

            {/* CTA */}
            <Link
              href={`/checkout?id=${product.id}`}
              style={{
                display: 'block',
                width: '100%',
                padding: '16px',
                background: '#111',
                color: '#fff',
                borderRadius: '8px',
                textAlign: 'center',
                fontSize: '0.95rem',
                fontWeight: 600,
                letterSpacing: '0.03em',
                textDecoration: 'none',
                transition: 'background 0.2s',
              }}
            >
              立即下单
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
