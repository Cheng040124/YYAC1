import { redirect } from 'next/navigation'
import { isAdminAuthenticated } from '@/lib/auth'
import { getAllProducts } from '@/lib/store'
import Link from 'next/link'
import { SUPPLY_TYPE_LABELS, STATUS_LABELS, ProductStatus, CATEGORIES } from '@/lib/types'

export default async function AdminProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; cat1?: string; q?: string }>
}) {
  const authed = await isAdminAuthenticated()
  if (!authed) redirect('/admin/login')

  const sp = await searchParams
  const statusFilter = sp.status as ProductStatus | undefined
  const cat1Filter = sp.cat1
  const searchQ = sp.q?.toLowerCase()

  let products = getAllProducts()
  if (statusFilter) products = products.filter(p => p.status === statusFilter)
  if (cat1Filter) products = products.filter(p => p.category1 === cat1Filter)
  if (searchQ) products = products.filter(p => p.name.toLowerCase().includes(searchQ))

  const sortedProducts = products.sort((a, b) => a.sortOrder - b.sortOrder)

  return (
    <div style={{ minHeight: '100vh', background: '#f8f8f8' }}>
      {/* Nav */}
      <nav style={{ background: '#fff', borderBottom: '1px solid #eee', display: 'flex', alignItems: 'center', padding: '0 32px', height: '56px', gap: '16px', position: 'sticky', top: 0, zIndex: 100 }}>
        <Link href="/admin" style={{ fontWeight: 700, fontSize: '0.95rem', letterSpacing: '0.03em', textDecoration: 'none', color: '#111' }}>商家后台</Link>
        <span style={{ color: '#ccc' }}>/</span>
        <span style={{ fontSize: '0.875rem', color: '#555' }}>商品管理</span>
        <div style={{ flex: 1 }} />
        <Link href="/admin/products/upload" style={{ padding: '7px 16px', background: '#111', color: '#fff', borderRadius: '6px', fontSize: '0.8rem', fontWeight: 600, textDecoration: 'none' }}>
          + 上传新商品
        </Link>
      </nav>

      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '32px' }}>
        {/* Filters & search bar */}
        <form method="GET" style={{ display: 'flex', gap: '12px', marginBottom: '24px', alignItems: 'center', flexWrap: 'wrap' }}>
          <input
            name="q"
            defaultValue={sp.q}
            placeholder="搜索商品名称..."
            style={{ padding: '8px 14px', border: '1px solid #e5e5e5', borderRadius: '6px', fontSize: '0.875rem', outline: 'none', flex: 1, minWidth: '160px' }}
          />

          <select name="status" defaultValue={sp.status || ''} style={{ padding: '8px 12px', border: '1px solid #e5e5e5', borderRadius: '6px', fontSize: '0.8rem', background: '#fff', outline: 'none', color: '#555' }}>
            <option value="">全部状态</option>
            <option value="draft">草稿</option>
            <option value="published">已上架</option>
            <option value="unpublished">已下架</option>
          </select>

          <select name="cat1" defaultValue={sp.cat1 || ''} style={{ padding: '8px 12px', border: '1px solid #e5e5e5', borderRadius: '6px', fontSize: '0.8rem', background: '#fff', outline: 'none', color: '#555' }}>
            <option value="">全部分类</option>
            {CATEGORIES.map(c => <option key={c.name} value={c.name}>{c.name}</option>)}
          </select>

          <button type="submit" style={{ padding: '8px 20px', background: '#111', color: '#fff', border: 'none', borderRadius: '6px', fontSize: '0.8rem', cursor: 'pointer', fontWeight: 500 }}>
            筛选
          </button>

          {(sp.status || sp.cat1 || sp.q) && (
            <Link href="/admin/products" style={{ fontSize: '0.8rem', color: '#999', textDecoration: 'none' }}>清除</Link>
          )}
        </form>

        <p style={{ fontSize: '0.8rem', color: '#999', marginBottom: '16px' }}>共 {sortedProducts.length} 件商品</p>

        {/* Product table */}
        <div style={{ background: '#fff', borderRadius: '10px', border: '1px solid #eee', overflow: 'hidden' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: '#f8f8f8', borderBottom: '1px solid #eee' }}>
                {['图片', '商品名称', '分类', '价格', '火爆', '供应类型', '状态', '排序', '操作'].map(h => (
                  <th key={h} style={{ padding: '10px 14px', textAlign: 'left', fontSize: '0.72rem', fontWeight: 600, color: '#888', whiteSpace: 'nowrap', textTransform: 'uppercase', letterSpacing: '0.04em' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {sortedProducts.length === 0 ? (
                <tr>
                  <td colSpan={9} style={{ padding: '60px', textAlign: 'center', color: '#bbb', fontSize: '0.875rem' }}>
                    没有找到商品
                  </td>
                </tr>
              ) : sortedProducts.map((p, i) => (
                <tr key={p.id} style={{ borderBottom: i < sortedProducts.length - 1 ? '1px solid #f5f5f5' : 'none', transition: 'background 0.1s' }}
                  onMouseEnter={e => (e.currentTarget.style.background = '#fafafa')}
                  onMouseLeave={e => (e.currentTarget.style.background = '#fff')}
                >
                  <td style={{ padding: '10px 14px' }}>
                    {p.images[0] ? (
                      <img src={p.images[0]} alt={p.name} style={{ width: '44px', height: '44px', objectFit: 'cover', borderRadius: '6px' }} />
                    ) : (
                      <div style={{ width: '44px', height: '44px', background: '#f0f0f0', borderRadius: '6px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem' }}>📷</div>
                    )}
                  </td>
                  <td style={{ padding: '10px 14px', maxWidth: '180px' }}>
                    <p style={{ fontSize: '0.875rem', fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {p.name || <span style={{ color: '#ccc', fontStyle: 'italic' }}>未命名草稿</span>}
                    </p>
                  </td>
                  <td style={{ padding: '10px 14px', fontSize: '0.8rem', color: '#666', whiteSpace: 'nowrap' }}>{p.category1}{p.category2 ? ` · ${p.category2}` : ''}</td>
                  <td style={{ padding: '10px 14px', fontSize: '0.875rem', fontWeight: 600, whiteSpace: 'nowrap' }}>
                    {p.price > 0 ? `¥${p.price.toLocaleString()}` : <span style={{ color: '#ccc' }}>—</span>}
                  </td>
                  <td style={{ padding: '10px 14px', fontSize: '0.875rem', whiteSpace: 'nowrap' }}>{'🔥'.repeat(p.hotLevel) || '—'}</td>
                  <td style={{ padding: '10px 14px', whiteSpace: 'nowrap' }}>
                    <span style={{
                      padding: '2px 8px',
                      borderRadius: '4px',
                      fontSize: '0.72rem',
                      fontWeight: 500,
                      ...(p.supply.type === 'instock' ? { background: '#e8f5e9', color: '#2e7d32' }
                        : p.supply.type === 'online_proxy' ? { background: '#e3f2fd', color: '#1565c0' }
                        : { background: '#fff3e0', color: '#e65100' }),
                    }}>
                      {SUPPLY_TYPE_LABELS[p.supply.type]}
                    </span>
                  </td>
                  <td style={{ padding: '10px 14px', whiteSpace: 'nowrap' }}>
                    <span style={{
                      padding: '2px 8px',
                      borderRadius: '4px',
                      fontSize: '0.72rem',
                      fontWeight: 500,
                      ...(p.status === 'published' ? { background: '#e8f5e9', color: '#2e7d32' }
                        : p.status === 'draft' ? { background: '#fff3e0', color: '#e65100' }
                        : { background: '#f5f5f5', color: '#777' }),
                    }}>
                      {STATUS_LABELS[p.status]}
                    </span>
                  </td>
                  <td style={{ padding: '10px 14px', fontSize: '0.8rem', color: '#888' }}>{p.sortOrder}</td>
                  <td style={{ padding: '10px 14px', whiteSpace: 'nowrap' }}>
                    <Link href={`/admin/products/${p.id}/edit`} style={{ fontSize: '0.8rem', color: '#111', fontWeight: 600, textDecoration: 'none', marginRight: '12px' }}>
                      编辑
                    </Link>
                    <Link href={`/product/${p.id}`} target="_blank" style={{ fontSize: '0.8rem', color: '#999', textDecoration: 'none' }}>
                      预览 ↗
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
