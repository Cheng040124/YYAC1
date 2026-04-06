'use client'

import { useState, useEffect, Suspense } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { Product } from '@/lib/types'

function CheckoutContent() {
  const params = useSearchParams()
  const router = useRouter()
  const productId = params.get('id')
  const [product, setProduct] = useState<Product | null>(null)
  const [form, setForm] = useState({ name: '', phone: '', address: '', note: '' })
  const [qty, setQty] = useState(1)

  useEffect(() => {
    if (productId) {
      fetch(`/api/products/${productId}`)
        .then(r => r.json())
        .then(setProduct)
    }
  }, [productId])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    router.push('/pay?orderId=preview-' + Date.now())
  }

  if (!product) return <div style={{ padding: '80px', textAlign: 'center', color: '#999' }}>加载中...</div>

  return (
    <div style={{ minHeight: '100vh', background: '#fafafa' }}>
      <header style={{ background: '#fff', borderBottom: '1px solid #eee', position: 'sticky', top: 0, zIndex: 100 }}>
        <div style={{ maxWidth: '800px', margin: '0 auto', padding: '0 24px', display: 'flex', alignItems: 'center', height: '56px', gap: '12px' }}>
          <Link href={`/product/${product.id}`} style={{ fontSize: '0.875rem', color: '#666' }}>← 返回</Link>
          <span style={{ color: '#ccc' }}>/</span>
          <span style={{ fontSize: '0.875rem', color: '#111' }}>确认下单</span>
        </div>
      </header>

      <div style={{ maxWidth: '800px', margin: '0 auto', padding: '40px 24px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: '40px', alignItems: 'flex-start' }}>

          {/* Form */}
          <form onSubmit={handleSubmit}>
            <h2 style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: '24px' }}>收货信息</h2>

            {[
              { label: '姓名', key: 'name', placeholder: '请输入收货人姓名', type: 'text' },
              { label: '手机号', key: 'phone', placeholder: '请输入手机号', type: 'tel' },
              { label: '收货地址', key: 'address', placeholder: '省市区 + 详细地址', type: 'text' },
            ].map(field => (
              <div key={field.key} style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', fontSize: '0.8rem', color: '#666', marginBottom: '6px', fontWeight: 500 }}>
                  {field.label} <span style={{ color: '#c0392b' }}>*</span>
                </label>
                <input
                  type={field.type}
                  required
                  placeholder={field.placeholder}
                  value={form[field.key as keyof typeof form]}
                  onChange={e => setForm(prev => ({ ...prev, [field.key]: e.target.value }))}
                  style={{
                    width: '100%',
                    padding: '10px 14px',
                    border: '1px solid #e5e5e5',
                    borderRadius: '6px',
                    fontSize: '0.9rem',
                    outline: 'none',
                    transition: 'border-color 0.2s',
                  }}
                  onFocus={e => (e.target.style.borderColor = '#111')}
                  onBlur={e => (e.target.style.borderColor = '#e5e5e5')}
                />
              </div>
            ))}

            <div style={{ marginBottom: '24px' }}>
              <label style={{ display: 'block', fontSize: '0.8rem', color: '#666', marginBottom: '6px', fontWeight: 500 }}>备注（选填）</label>
              <textarea
                placeholder="如有特殊需求，请在此说明"
                value={form.note}
                onChange={e => setForm(prev => ({ ...prev, note: e.target.value }))}
                rows={3}
                style={{
                  width: '100%',
                  padding: '10px 14px',
                  border: '1px solid #e5e5e5',
                  borderRadius: '6px',
                  fontSize: '0.9rem',
                  outline: 'none',
                  resize: 'vertical',
                }}
                onFocus={e => (e.target.style.borderColor = '#111')}
                onBlur={e => (e.target.style.borderColor = '#e5e5e5')}
              />
            </div>

            <button
              type="submit"
              style={{
                width: '100%',
                padding: '14px',
                background: '#111',
                color: '#fff',
                border: 'none',
                borderRadius: '8px',
                fontSize: '0.95rem',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              确认下单 · 去支付
            </button>
          </form>

          {/* Order summary */}
          <div style={{ background: '#fff', border: '1px solid #eee', borderRadius: '10px', padding: '20px', position: 'sticky', top: '80px' }}>
            <h3 style={{ fontSize: '0.85rem', fontWeight: 600, marginBottom: '16px', color: '#666', textTransform: 'uppercase', letterSpacing: '0.05em' }}>订单摘要</h3>

            <div style={{ display: 'flex', gap: '12px', marginBottom: '16px' }}>
              <img src={product.images[0]} alt={product.name} style={{ width: '60px', height: '60px', objectFit: 'cover', borderRadius: '6px' }} />
              <div style={{ flex: 1 }}>
                <p style={{ fontSize: '0.875rem', fontWeight: 500, marginBottom: '4px', lineHeight: 1.4 }}>{product.name}</p>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <button onClick={() => setQty(Math.max(1, qty - 1))} style={{ width: '24px', height: '24px', border: '1px solid #e5e5e5', borderRadius: '4px', fontSize: '0.875rem', cursor: 'pointer', background: '#fff' }}>−</button>
                  <span style={{ fontSize: '0.875rem', minWidth: '20px', textAlign: 'center' }}>{qty}</span>
                  <button onClick={() => setQty(qty + 1)} style={{ width: '24px', height: '24px', border: '1px solid #e5e5e5', borderRadius: '4px', fontSize: '0.875rem', cursor: 'pointer', background: '#fff' }}>+</button>
                </div>
              </div>
            </div>

            <div style={{ borderTop: '1px solid #eee', paddingTop: '14px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px', fontSize: '0.875rem' }}>
                <span style={{ color: '#666' }}>商品金额</span>
                <span>¥{(product.price * qty).toLocaleString()}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '14px', fontSize: '0.875rem' }}>
                <span style={{ color: '#666' }}>运费</span>
                <span style={{ color: '#27ae60' }}>包邮</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1rem', fontWeight: 700 }}>
                <span>合计</span>
                <span>¥{(product.price * qty).toLocaleString()}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function CheckoutPage() {
  return (
    <Suspense fallback={<div style={{ padding: '80px', textAlign: 'center', color: '#999' }}>加载中...</div>}>
      <CheckoutContent />
    </Suspense>
  )
}
