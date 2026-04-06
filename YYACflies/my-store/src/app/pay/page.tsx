'use client'

import { Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import Link from 'next/link'

function PayContent() {
  const params = useSearchParams()
  const orderId = params.get('orderId') || '—'

  return (
    <div style={{ minHeight: '100vh', background: '#fafafa', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '40px 24px' }}>
      <div style={{ background: '#fff', border: '1px solid #eee', borderRadius: '16px', padding: '48px 40px', maxWidth: '440px', width: '100%', textAlign: 'center' }}>
        <div style={{ fontSize: '3rem', marginBottom: '16px' }}>✅</div>
        <h1 style={{ fontSize: '1.3rem', fontWeight: 700, marginBottom: '8px' }}>下单成功</h1>
        <p style={{ fontSize: '0.875rem', color: '#888', marginBottom: '8px' }}>
          订单号：<span style={{ color: '#555', fontFamily: 'monospace' }}>{orderId}</span>
        </p>
        <p style={{ fontSize: '0.875rem', color: '#888', marginBottom: '32px', lineHeight: 1.6 }}>
          商家会在确认订单后联系您，请保持手机畅通。
        </p>

        {/* Payment placeholder */}
        <div style={{
          background: '#f8f8f8',
          border: '1px dashed #ccc',
          borderRadius: '10px',
          padding: '24px',
          marginBottom: '28px',
        }}>
          <p style={{ fontSize: '0.8rem', color: '#999', marginBottom: '8px' }}>支付方式接入中</p>
          <p style={{ fontSize: '0.75rem', color: '#bbb' }}>第一阶段原型 — 支付功能即将上线</p>
          <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', marginTop: '16px' }}>
            {['微信支付', '支付宝'].map(method => (
              <div key={method} style={{
                padding: '8px 16px',
                border: '1px solid #e5e5e5',
                borderRadius: '6px',
                fontSize: '0.8rem',
                color: '#999',
                background: '#fff',
              }}>
                {method}
              </div>
            ))}
          </div>
        </div>

        <Link href="/" style={{
          display: 'block',
          padding: '12px',
          background: '#111',
          color: '#fff',
          borderRadius: '8px',
          fontSize: '0.9rem',
          fontWeight: 500,
          textDecoration: 'none',
        }}>
          继续浏览商品
        </Link>
      </div>
    </div>
  )
}

export default function PayPage() {
  return (
    <Suspense fallback={<div style={{ padding: '80px', textAlign: 'center', color: '#999' }}>加载中...</div>}>
      <PayContent />
    </Suspense>
  )
}
