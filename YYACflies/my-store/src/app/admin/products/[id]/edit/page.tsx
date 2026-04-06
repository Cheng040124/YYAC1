'use client'

import { useState, useEffect } from 'react'
import { useRouter, useParams } from 'next/navigation'
import Link from 'next/link'
import { Product, SupplyType, ProductStatus, CATEGORIES } from '@/lib/types'

const DEFAULT_RISK_NOTICE = '产品可能没货，请注意 48 小时之内是否退款；如果退款，说明当前无货，请勿重复下单。'
const DEFAULT_REFUND_POLICY = '如 48 小时内未确认发货，将自动退款，无需额外操作。'

export default function EditProductPage() {
  const params = useParams()
  const router = useRouter()
  const id = params.id as string

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [product, setProduct] = useState<Partial<Product>>({
    name: '',
    price: 0,
    description: '',
    images: [],
    category1: '',
    category2: '',
    hotLevel: 3,
    sortOrder: 99,
    status: 'draft',
    supply: { type: 'instock', stock: 0, shippingTime: '24–48 小时内发货' },
  })

  useEffect(() => {
    fetch(`/api/products/${id}`)
      .then(r => r.json())
      .then(data => { setProduct(data); setLoading(false) })
      .catch(() => setLoading(false))
  }, [id])

  const update = (field: string, value: unknown) => {
    setProduct(prev => ({ ...prev, [field]: value }))
    setSaved(false)
  }

  const updateSupply = (field: string, value: unknown) => {
    setProduct(prev => ({
      ...prev,
      supply: { ...prev.supply, [field]: value } as Product['supply'],
    }))
    setSaved(false)
  }

  const handleSupplyTypeChange = (type: SupplyType) => {
    const defaultSupply: Record<SupplyType, Product['supply']> = {
      instock: { type: 'instock', stock: 0, shippingTime: '24–48 小时内发货' },
      online_proxy: { type: 'online_proxy', estimatedArrival: '预计 5–8 天到货' },
      offline_proxy: { type: 'offline_proxy', riskNotice: DEFAULT_RISK_NOTICE, refundPolicy: DEFAULT_REFUND_POLICY },
    }
    setProduct(prev => ({ ...prev, supply: defaultSupply[type] }))
    setSaved(false)
  }

  const handleSave = async () => {
    setSaving(true)
    try {
      const res = await fetch(`/api/products/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(product),
      })
      if (res.ok) {
        setSaved(true)
        setTimeout(() => setSaved(false), 2000)
      }
    } finally {
      setSaving(false)
    }
  }

  const handlePublish = async () => {
    const updated = { ...product, status: 'published' as ProductStatus }
    setProduct(updated)
    setSaving(true)
    try {
      await fetch(`/api/products/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updated),
      })
      router.push('/admin/products')
    } finally {
      setSaving(false)
    }
  }

  const currentCat = CATEGORIES.find(c => c.name === product.category1)
  const supplyType = product.supply?.type || 'instock'

  if (loading) return <div style={{ padding: '80px', textAlign: 'center', color: '#999' }}>加载中...</div>

  const inputStyle: React.CSSProperties = {
    width: '100%',
    padding: '10px 14px',
    border: '1px solid #e5e5e5',
    borderRadius: '7px',
    fontSize: '0.9rem',
    outline: 'none',
    background: '#fff',
    transition: 'border-color 0.2s',
  }

  const labelStyle: React.CSSProperties = {
    display: 'block',
    fontSize: '0.78rem',
    fontWeight: 600,
    color: '#666',
    marginBottom: '6px',
    textTransform: 'uppercase',
    letterSpacing: '0.04em',
  }

  const sectionStyle: React.CSSProperties = {
    background: '#fff',
    borderRadius: '10px',
    border: '1px solid #eee',
    padding: '24px',
    marginBottom: '16px',
  }

  return (
    <div style={{ minHeight: '100vh', background: '#f8f8f8' }}>
      {/* Nav */}
      <nav style={{ background: '#fff', borderBottom: '1px solid #eee', display: 'flex', alignItems: 'center', padding: '0 32px', height: '56px', gap: '12px', position: 'sticky', top: 0, zIndex: 100 }}>
        <Link href="/admin" style={{ fontWeight: 700, fontSize: '0.95rem', textDecoration: 'none', color: '#111' }}>商家后台</Link>
        <span style={{ color: '#ccc' }}>/</span>
        <Link href="/admin/products" style={{ fontSize: '0.875rem', color: '#555', textDecoration: 'none' }}>商品管理</Link>
        <span style={{ color: '#ccc' }}>/</span>
        <span style={{ fontSize: '0.875rem', color: '#111' }}>编辑商品</span>
        <div style={{ flex: 1 }} />

        {saved && <span style={{ fontSize: '0.8rem', color: '#27ae60' }}>✓ 已保存</span>}

        <button
          onClick={handleSave}
          disabled={saving}
          style={{ padding: '7px 16px', border: '1px solid #e5e5e5', background: '#fff', borderRadius: '6px', fontSize: '0.8rem', cursor: 'pointer', color: '#555' }}
        >
          保存草稿
        </button>
        <button
          onClick={handlePublish}
          disabled={saving}
          style={{ padding: '7px 16px', background: '#111', color: '#fff', border: 'none', borderRadius: '6px', fontSize: '0.8rem', fontWeight: 600, cursor: 'pointer' }}
        >
          上架商品
        </button>
      </nav>

      <div style={{ maxWidth: '900px', margin: '0 auto', padding: '32px', display: 'grid', gridTemplateColumns: '1fr 300px', gap: '20px', alignItems: 'flex-start' }}>

        {/* Left: form */}
        <div>
          {/* Product image */}
          <div style={sectionStyle}>
            <h3 style={{ fontSize: '0.875rem', fontWeight: 600, marginBottom: '16px' }}>商品图片</h3>
            {product.images?.[0] ? (
              <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
                <img src={product.images[0]} alt="" style={{ width: '100px', height: '100px', objectFit: 'cover', borderRadius: '8px' }} />
                <div>
                  <p style={{ fontSize: '0.8rem', color: '#888', marginBottom: '8px' }}>当前主图</p>
                  <button style={{ fontSize: '0.8rem', color: '#555', border: '1px solid #e5e5e5', padding: '5px 12px', borderRadius: '5px', cursor: 'pointer', background: '#fff' }}>
                    更换图片
                  </button>
                </div>
              </div>
            ) : (
              <div style={{ border: '2px dashed #e5e5e5', borderRadius: '8px', padding: '32px', textAlign: 'center', color: '#bbb', cursor: 'pointer', fontSize: '0.875rem' }}>
                点击上传图片
              </div>
            )}
          </div>

          {/* Basic info */}
          <div style={sectionStyle}>
            <h3 style={{ fontSize: '0.875rem', fontWeight: 600, marginBottom: '20px' }}>基本信息</h3>

            <div style={{ marginBottom: '16px' }}>
              <label style={labelStyle}>商品名称</label>
              <input
                style={inputStyle}
                placeholder="输入商品名称"
                value={product.name || ''}
                onChange={e => update('name', e.target.value)}
                onFocus={e => (e.target.style.borderColor = '#111')}
                onBlur={e => (e.target.style.borderColor = '#e5e5e5')}
              />
            </div>

            <div style={{ marginBottom: '16px' }}>
              <label style={labelStyle}>价格（元）</label>
              <input
                type="number"
                style={inputStyle}
                placeholder="0.00"
                value={product.price || ''}
                onChange={e => update('price', parseFloat(e.target.value) || 0)}
                onFocus={e => (e.target.style.borderColor = '#111')}
                onBlur={e => (e.target.style.borderColor = '#e5e5e5')}
              />
            </div>

            <div style={{ marginBottom: '16px' }}>
              <label style={labelStyle}>商品描述</label>
              <textarea
                style={{ ...inputStyle, minHeight: '90px', resize: 'vertical' }}
                placeholder="简单描述商品特点、规格、用途..."
                value={product.description || ''}
                onChange={e => update('description', e.target.value)}
                onFocus={e => (e.target.style.borderColor = '#111')}
                onBlur={e => (e.target.style.borderColor = '#e5e5e5')}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '16px' }}>
              <div>
                <label style={labelStyle}>一级分类</label>
                <select
                  style={{ ...inputStyle, cursor: 'pointer' }}
                  value={product.category1 || ''}
                  onChange={e => { update('category1', e.target.value); update('category2', '') }}
                >
                  <option value="">请选择</option>
                  {CATEGORIES.map(c => <option key={c.name} value={c.name}>{c.name}</option>)}
                </select>
              </div>
              <div>
                <label style={labelStyle}>二级分类</label>
                <select
                  style={{ ...inputStyle, cursor: 'pointer' }}
                  value={product.category2 || ''}
                  onChange={e => update('category2', e.target.value)}
                  disabled={!currentCat}
                >
                  <option value="">请选择</option>
                  {currentCat?.children.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
            </div>
          </div>

          {/* Supply info */}
          <div style={sectionStyle}>
            <h3 style={{ fontSize: '0.875rem', fontWeight: 600, marginBottom: '20px' }}>供应类型</h3>

            {/* Supply type radio */}
            <div style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
              {([
                { value: 'instock', label: '现货', desc: '商家有货，快速发货' },
                { value: 'online_proxy', label: '线上代购', desc: '下单后采购，周期较长' },
                { value: 'offline_proxy', label: '线下代购', desc: '线下渠道，可能缺货' },
              ] as const).map(opt => (
                <button
                  key={opt.value}
                  onClick={() => handleSupplyTypeChange(opt.value)}
                  style={{
                    flex: 1,
                    padding: '12px 10px',
                    border: `2px solid ${supplyType === opt.value ? '#111' : '#e5e5e5'}`,
                    borderRadius: '8px',
                    background: supplyType === opt.value ? '#111' : '#fff',
                    color: supplyType === opt.value ? '#fff' : '#555',
                    cursor: 'pointer',
                    textAlign: 'center',
                    transition: 'all 0.15s',
                  }}
                >
                  <div style={{ fontSize: '0.875rem', fontWeight: 600, marginBottom: '3px' }}>{opt.label}</div>
                  <div style={{ fontSize: '0.68rem', opacity: 0.75, lineHeight: 1.3 }}>{opt.desc}</div>
                </button>
              ))}
            </div>

            {/* Dynamic fields */}
            {supplyType === 'instock' && (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={labelStyle}>库存数量 <span style={{ color: '#c0392b' }}>*</span></label>
                  <input
                    type="number"
                    style={inputStyle}
                    placeholder="0"
                    value={product.supply?.stock || ''}
                    onChange={e => updateSupply('stock', parseInt(e.target.value) || 0)}
                    onFocus={e => (e.target.style.borderColor = '#111')}
                    onBlur={e => (e.target.style.borderColor = '#e5e5e5')}
                  />
                </div>
                <div>
                  <label style={labelStyle}>预计发货时间 <span style={{ color: '#c0392b' }}>*</span></label>
                  <input
                    style={inputStyle}
                    placeholder="如：24–48 小时内发货"
                    value={product.supply?.shippingTime || ''}
                    onChange={e => updateSupply('shippingTime', e.target.value)}
                    onFocus={e => (e.target.style.borderColor = '#111')}
                    onBlur={e => (e.target.style.borderColor = '#e5e5e5')}
                  />
                </div>
              </div>
            )}

            {supplyType === 'online_proxy' && (
              <div>
                <label style={labelStyle}>预计到货时间 <span style={{ color: '#c0392b' }}>*</span></label>
                <input
                  style={inputStyle}
                  placeholder="如：预计 5–8 天到货"
                  value={product.supply?.estimatedArrival || ''}
                  onChange={e => updateSupply('estimatedArrival', e.target.value)}
                  onFocus={e => (e.target.style.borderColor = '#111')}
                  onBlur={e => (e.target.style.borderColor = '#e5e5e5')}
                />
              </div>
            )}

            {supplyType === 'offline_proxy' && (
              <div style={{ background: '#fff9f0', border: '1px solid #ffe0b2', borderRadius: '8px', padding: '16px' }}>
                <div style={{ marginBottom: '12px' }}>
                  <label style={{ ...labelStyle, color: '#e67e22' }}>风险提示文案 <span style={{ color: '#c0392b' }}>*</span></label>
                  <textarea
                    style={{ ...inputStyle, minHeight: '72px', resize: 'vertical', fontSize: '0.8rem' }}
                    value={product.supply?.riskNotice || ''}
                    onChange={e => updateSupply('riskNotice', e.target.value)}
                    onFocus={e => (e.target.style.borderColor = '#e67e22')}
                    onBlur={e => (e.target.style.borderColor = '#e5e5e5')}
                  />
                </div>
                <div>
                  <label style={{ ...labelStyle, color: '#e67e22' }}>退款说明 <span style={{ color: '#c0392b' }}>*</span></label>
                  <textarea
                    style={{ ...inputStyle, minHeight: '56px', resize: 'vertical', fontSize: '0.8rem' }}
                    value={product.supply?.refundPolicy || ''}
                    onChange={e => updateSupply('refundPolicy', e.target.value)}
                    onFocus={e => (e.target.style.borderColor = '#e67e22')}
                    onBlur={e => (e.target.style.borderColor = '#e5e5e5')}
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right: meta */}
        <div style={{ position: 'sticky', top: '76px' }}>
          <div style={sectionStyle}>
            <h3 style={{ fontSize: '0.875rem', fontWeight: 600, marginBottom: '20px' }}>发布设置</h3>

            {/* Status */}
            <div style={{ marginBottom: '16px' }}>
              <label style={labelStyle}>上架状态</label>
              <select
                style={{ ...inputStyle, cursor: 'pointer' }}
                value={product.status || 'draft'}
                onChange={e => update('status', e.target.value)}
              >
                <option value="draft">草稿</option>
                <option value="published">已上架</option>
                <option value="unpublished">已下架</option>
              </select>
            </div>

            {/* Hot level */}
            <div style={{ marginBottom: '16px' }}>
              <label style={labelStyle}>火爆等级</label>
              <div style={{ display: 'flex', gap: '6px' }}>
                {[1, 2, 3, 4, 5].map(n => (
                  <button
                    key={n}
                    onClick={() => update('hotLevel', n)}
                    style={{
                      flex: 1,
                      padding: '8px 4px',
                      border: `1px solid ${(product.hotLevel || 0) >= n ? '#111' : '#e5e5e5'}`,
                      borderRadius: '5px',
                      background: (product.hotLevel || 0) >= n ? '#111' : '#fff',
                      color: (product.hotLevel || 0) >= n ? '#fff' : '#ccc',
                      cursor: 'pointer',
                      fontSize: '0.9rem',
                      transition: 'all 0.1s',
                    }}
                  >
                    🔥
                  </button>
                ))}
              </div>
              <p style={{ fontSize: '0.72rem', color: '#999', marginTop: '4px' }}>当前：{product.hotLevel || 0} 火</p>
            </div>

            {/* Sort order */}
            <div style={{ marginBottom: '16px' }}>
              <label style={labelStyle}>排序值</label>
              <input
                type="number"
                style={inputStyle}
                placeholder="99"
                value={product.sortOrder || ''}
                onChange={e => update('sortOrder', parseInt(e.target.value) || 99)}
                onFocus={e => (e.target.style.borderColor = '#111')}
                onBlur={e => (e.target.style.borderColor = '#e5e5e5')}
              />
              <p style={{ fontSize: '0.72rem', color: '#999', marginTop: '4px' }}>数字越小越靠前</p>
            </div>
          </div>

          {/* Preview */}
          {product.images?.[0] && (
            <div style={sectionStyle}>
              <h3 style={{ fontSize: '0.875rem', fontWeight: 600, marginBottom: '12px' }}>商品预览</h3>
              <div style={{ borderRadius: '6px', overflow: 'hidden', marginBottom: '10px' }}>
                <img src={product.images[0]} alt="" style={{ width: '100%', height: 'auto', display: 'block' }} />
              </div>
              <p style={{ fontSize: '0.875rem', fontWeight: 500 }}>{product.name || <span style={{ color: '#ccc', fontStyle: 'italic' }}>商品名称</span>}</p>
              <p style={{ fontSize: '0.95rem', fontWeight: 700, marginTop: '4px' }}>
                {product.price ? `¥${product.price}` : <span style={{ color: '#ccc', fontSize: '0.8rem' }}>未设价格</span>}
              </p>
              <div style={{ marginTop: '6px', fontSize: '0.875rem' }}>{'🔥'.repeat(product.hotLevel || 0)}</div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
