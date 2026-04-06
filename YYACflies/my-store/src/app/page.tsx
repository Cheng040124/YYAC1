'use client'

import { useState, useEffect, useCallback } from 'react'
import Link from 'next/link'
import { Product, CATEGORIES, SUPPLY_TYPE_LABELS, SupplyType } from '@/lib/types'

function HotLevel({ level }: { level: number }) {
  return (
    <span style={{ fontSize: '0.75rem', letterSpacing: '0.02em' }}>
      {'🔥'.repeat(level)}
    </span>
  )
}

function SupplyBadge({ type }: { type: SupplyType }) {
  const styles: Record<SupplyType, React.CSSProperties> = {
    instock: { background: '#e8f5e9', color: '#2e7d32' },
    online_proxy: { background: '#e3f2fd', color: '#1565c0' },
    offline_proxy: { background: '#fff3e0', color: '#e65100' },
  }
  return (
    <span style={{
      ...styles[type],
      fontSize: '0.7rem',
      padding: '2px 6px',
      borderRadius: '3px',
      fontWeight: 500,
      whiteSpace: 'nowrap',
    }}>
      {SUPPLY_TYPE_LABELS[type]}
    </span>
  )
}

function ProductCard({ product }: { product: Product }) {
  return (
    <Link href={`/product/${product.id}`} style={{ display: 'block', textDecoration: 'none' }}>
      <div style={{
        background: '#fff',
        borderRadius: '8px',
        overflow: 'hidden',
        border: '1px solid #eee',
        transition: 'box-shadow 0.2s',
        cursor: 'pointer',
      }}
        onMouseEnter={e => (e.currentTarget.style.boxShadow = '0 4px 20px rgba(0,0,0,0.1)')}
        onMouseLeave={e => (e.currentTarget.style.boxShadow = 'none')}
      >
        {/* Product Image */}
        <div style={{ overflow: 'hidden', background: '#f8f8f8' }}>
          <img
            src={product.images[0]}
            alt={product.name}
            style={{
              width: '100%',
              height: 'auto',
              display: 'block',
              objectFit: 'cover',
              transition: 'transform 0.3s',
            }}
            onMouseEnter={e => (e.currentTarget.style.transform = 'scale(1.03)')}
            onMouseLeave={e => (e.currentTarget.style.transform = 'scale(1)')}
          />
        </div>

        {/* Product Info */}
        <div style={{ padding: '12px 14px 14px' }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '8px', marginBottom: '6px' }}>
            <h3 style={{
              fontSize: '0.875rem',
              fontWeight: 500,
              color: '#111',
              lineHeight: 1.4,
              flex: 1,
            }}>
              {product.name}
            </h3>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ fontSize: '1rem', fontWeight: 600, color: '#111' }}>
              ¥{product.price.toLocaleString()}
            </span>
            <HotLevel level={product.hotLevel} />
          </div>

          <div style={{ marginTop: '8px', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <SupplyBadge type={product.supply.type} />
            {product.supply.type === 'instock' && product.supply.stock !== undefined && (
              <span style={{ fontSize: '0.7rem', color: '#999' }}>剩余 {product.supply.stock} 件</span>
            )}
          </div>
        </div>
      </div>
    </Link>
  )
}

function FilterSidebar({
  selected1,
  selected2,
  onSelect1,
  onSelect2,
  onClear,
}: {
  selected1: string
  selected2: string
  onSelect1: (v: string) => void
  onSelect2: (v: string) => void
  onClear: () => void
}) {
  const [expanded, setExpanded] = useState<Record<string, boolean>>({})
  const currentCat = CATEGORIES.find(c => c.name === selected1)

  const toggle = (name: string) => {
    setExpanded(prev => ({ ...prev, [name]: !prev[name] }))
  }

  return (
    <div style={{ width: '200px', flexShrink: 0 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
        <span style={{ fontSize: '0.8rem', fontWeight: 600, color: '#111', letterSpacing: '0.05em', textTransform: 'uppercase' }}>分类筛选</span>
        {(selected1 || selected2) && (
          <button onClick={onClear} style={{ fontSize: '0.75rem', color: '#999', cursor: 'pointer' }}>清除</button>
        )}
      </div>

      {CATEGORIES.map(cat => (
        <div key={cat.name} style={{ marginBottom: '4px' }}>
          <button
            onClick={() => {
              toggle(cat.name)
              onSelect1(selected1 === cat.name ? '' : cat.name)
              onSelect2('')
            }}
            style={{
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '8px 10px',
              background: selected1 === cat.name ? '#111' : 'transparent',
              color: selected1 === cat.name ? '#fff' : '#333',
              borderRadius: '6px',
              fontSize: '0.875rem',
              cursor: 'pointer',
              transition: 'all 0.15s',
            }}
          >
            <span>{cat.name}</span>
            <span style={{ fontSize: '0.7rem', opacity: 0.6 }}>
              {(selected1 === cat.name || expanded[cat.name]) ? '▲' : '▼'}
            </span>
          </button>

          {(selected1 === cat.name || expanded[cat.name]) && (
            <div style={{ paddingLeft: '10px', paddingTop: '4px', paddingBottom: '4px' }}>
              {cat.children.map(sub => (
                <button
                  key={sub}
                  onClick={() => onSelect2(selected2 === sub ? '' : sub)}
                  style={{
                    display: 'block',
                    width: '100%',
                    padding: '6px 10px',
                    background: selected2 === sub ? '#f0f0f0' : 'transparent',
                    color: selected2 === sub ? '#111' : '#666',
                    borderRadius: '4px',
                    fontSize: '0.8rem',
                    cursor: 'pointer',
                    textAlign: 'left',
                    fontWeight: selected2 === sub ? 600 : 400,
                    transition: 'all 0.15s',
                  }}
                >
                  {sub}
                </button>
              ))}
            </div>
          )}
        </div>
      ))}
    </div>
  )
}

export default function HomePage() {
  const [products, setProducts] = useState<Product[]>([])
  const [search, setSearch] = useState('')
  const [cat1, setCat1] = useState('')
  const [cat2, setCat2] = useState('')
  const [sort, setSort] = useState<'default' | 'hot' | 'price_asc' | 'price_desc'>('default')
  const [showFilter, setShowFilter] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/products?status=published')
      .then(r => r.json())
      .then(data => { setProducts(data); setLoading(false) })
      .catch(() => setLoading(false))
  }, [])

  const filtered = products
    .filter(p => !search || p.name.toLowerCase().includes(search.toLowerCase()))
    .filter(p => !cat1 || p.category1 === cat1)
    .filter(p => !cat2 || p.category2 === cat2)
    .sort((a, b) => {
      if (sort === 'hot') return b.hotLevel - a.hotLevel
      if (sort === 'price_asc') return a.price - b.price
      if (sort === 'price_desc') return b.price - a.price
      return a.sortOrder - b.sortOrder
    })

  return (
    <div style={{ minHeight: '100vh', background: '#fafafa' }}>
      {/* Header */}
      <header style={{
        background: '#fff',
        borderBottom: '1px solid #eee',
        position: 'sticky',
        top: 0,
        zIndex: 100,
      }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 24px', display: 'flex', alignItems: 'center', height: '56px', gap: '16px' }}>
          <h1 style={{ fontSize: '1rem', fontWeight: 700, letterSpacing: '0.05em', whiteSpace: 'nowrap' }}>精选商店</h1>

          {/* Search */}
          <div style={{ flex: 1, maxWidth: '440px', position: 'relative' }}>
            <input
              type="text"
              placeholder="搜索商品..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              style={{
                width: '100%',
                padding: '8px 16px 8px 36px',
                border: '1px solid #e5e5e5',
                borderRadius: '20px',
                fontSize: '0.875rem',
                outline: 'none',
                background: '#f8f8f8',
                transition: 'border-color 0.2s',
              }}
              onFocus={e => (e.target.style.borderColor = '#111')}
              onBlur={e => (e.target.style.borderColor = '#e5e5e5')}
            />
            <span style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#999', fontSize: '0.875rem' }}>🔍</span>
          </div>

          {/* Sort */}
          <select
            value={sort}
            onChange={e => setSort(e.target.value as typeof sort)}
            style={{
              padding: '6px 12px',
              border: '1px solid #e5e5e5',
              borderRadius: '6px',
              fontSize: '0.8rem',
              color: '#555',
              background: '#fff',
              outline: 'none',
              cursor: 'pointer',
            }}
          >
            <option value="default">默认排序</option>
            <option value="hot">🔥 热度优先</option>
            <option value="price_asc">价格从低到高</option>
            <option value="price_desc">价格从高到低</option>
          </select>

          {/* Mobile filter toggle */}
          <button
            onClick={() => setShowFilter(true)}
            style={{
              display: 'none',
              padding: '6px 12px',
              border: '1px solid #e5e5e5',
              borderRadius: '6px',
              fontSize: '0.8rem',
              background: '#fff',
            }}
            className="mobile-filter-btn"
          >
            筛选
          </button>
        </div>
      </header>

      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '32px 24px', display: 'flex', gap: '40px', alignItems: 'flex-start' }}>
        {/* Sidebar */}
        <aside style={{ position: 'sticky', top: '80px' }}>
          <FilterSidebar
            selected1={cat1}
            selected2={cat2}
            onSelect1={setCat1}
            onSelect2={setCat2}
            onClear={() => { setCat1(''); setCat2('') }}
          />
        </aside>

        {/* Main content */}
        <main style={{ flex: 1, minWidth: 0 }}>
          {/* Result count */}
          <div style={{ marginBottom: '20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <p style={{ fontSize: '0.8rem', color: '#999' }}>
              {loading ? '加载中...' : `共 ${filtered.length} 件商品`}
              {cat1 && <span style={{ marginLeft: '8px', color: '#555' }}>· {cat1}{cat2 ? ` · ${cat2}` : ''}</span>}
            </p>
          </div>

          {/* Masonry grid */}
          {!loading && filtered.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '80px 0', color: '#999' }}>
              <div style={{ fontSize: '2rem', marginBottom: '12px' }}>🔍</div>
              <p>没有找到相关商品</p>
            </div>
          ) : (
            <div style={{
              columns: '3 240px',
              columnGap: '16px',
            }}>
              {filtered.map(product => (
                <div key={product.id} style={{ breakInside: 'avoid', marginBottom: '16px' }}>
                  <ProductCard product={product} />
                </div>
              ))}
            </div>
          )}
        </main>
      </div>

      <style>{`
        @media (max-width: 768px) {
          .mobile-filter-btn { display: block !important; }
          aside { display: none; }
        }
      `}</style>
    </div>
  )
}
