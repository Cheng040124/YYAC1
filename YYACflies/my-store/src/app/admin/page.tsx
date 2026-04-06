import { redirect } from 'next/navigation'
import { isAdminAuthenticated } from '@/lib/auth'
import { getAllProducts } from '@/lib/store'
import Link from 'next/link'
import { SUPPLY_TYPE_LABELS, STATUS_LABELS } from '@/lib/types'

export default async function AdminDashboard() {
  const authed = await isAdminAuthenticated()
  if (!authed) redirect('/admin/login')

  const products = getAllProducts()
  const drafts = products.filter(p => p.status === 'draft')
  const published = products.filter(p => p.status === 'published')
  const unpublished = products.filter(p => p.status === 'unpublished')

  return (
    <div style={{ minHeight: '100vh', background: '#f8f8f8' }}>
      {/* Top nav */}
      <nav style={{
        background: '#fff',
        borderBottom: '1px solid #eee',
        display: 'flex',
        alignItems: 'center',
        padding: '0 32px',
        height: '56px',
        gap: '24px',
        position: 'sticky',
        top: 0,
        zIndex: 100,
      }}>
        <span style={{ fontWeight: 700, fontSize: '0.95rem', letterSpacing: '0.03em' }}>商家后台</span>
        <div style={{ flex: 1 }} />
        <Link href="/admin/products/upload" style={{
          padding: '7px 16px',
          background: '#111',
          color: '#fff',
          borderRadius: '6px',
          fontSize: '0.8rem',
          fontWeight: 600,
          textDecoration: 'none',
        }}>
          + 上传新商品
        </Link>
        <Link href="/admin/products" style={{ fontSize: '0.85rem', color: '#555', textDecoration: 'none' }}>
          商品管理
        </Link>
        <form action="/api/auth" method="POST">
          <input type="hidden" name="_action" value="logout" />
          <Link href="/api/auth?action=logout" style={{ fontSize: '0.8rem', color: '#999', textDecoration: 'none' }}>退出</Link>
        </form>
        <Link href="/" target="_blank" style={{ fontSize: '0.8rem', color: '#999', textDecoration: 'none' }}>查看前台 ↗</Link>
      </nav>

      <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '40px 32px' }}>
        {/* Stats */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px', marginBottom: '40px' }}>
          {[
            { label: '全部商品', value: products.length, color: '#111' },
            { label: '已上架', value: published.length, color: '#27ae60' },
            { label: '草稿', value: drafts.length, color: '#e67e22' },
            { label: '已下架', value: unpublished.length, color: '#999' },
          ].map(stat => (
            <div key={stat.label} style={{
              background: '#fff',
              borderRadius: '10px',
              padding: '20px 24px',
              border: '1px solid #eee',
            }}>
              <p style={{ fontSize: '0.75rem', color: '#999', marginBottom: '8px', fontWeight: 500 }}>{stat.label}</p>
              <p style={{ fontSize: '2rem', fontWeight: 700, color: stat.color }}>{stat.value}</p>
            </div>
          ))}
        </div>

        {/* Quick actions */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '40px' }}>
          {/* Upload CTA */}
          <Link href="/admin/products/upload" style={{ textDecoration: 'none' }}>
            <div style={{
              background: '#111',
              borderRadius: '12px',
              padding: '28px 32px',
              color: '#fff',
              cursor: 'pointer',
              transition: 'opacity 0.2s',
            }}>
              <div style={{ fontSize: '2rem', marginBottom: '12px' }}>📸</div>
              <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '6px' }}>批量上传图片</h3>
              <p style={{ fontSize: '0.8rem', opacity: 0.7, lineHeight: 1.5 }}>拖拽或选择多张商品图，快速生成草稿商品</p>
            </div>
          </Link>

          {/* Draft products */}
          <Link href="/admin/products?status=draft" style={{ textDecoration: 'none' }}>
            <div style={{
              background: '#fff',
              border: '1px solid #eee',
              borderRadius: '12px',
              padding: '28px 32px',
              cursor: 'pointer',
            }}>
              <div style={{ fontSize: '2rem', marginBottom: '12px' }}>📋</div>
              <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '6px', color: '#111' }}>待完善草稿</h3>
              <p style={{ fontSize: '0.8rem', color: '#999', lineHeight: 1.5 }}>
                {drafts.length > 0 ? `${drafts.length} 件草稿待完善信息后上架` : '暂无草稿'}
              </p>
            </div>
          </Link>
        </div>

        {/* Recent products */}
        <div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
            <h2 style={{ fontSize: '0.95rem', fontWeight: 600 }}>最近商品</h2>
            <Link href="/admin/products" style={{ fontSize: '0.8rem', color: '#999', textDecoration: 'none' }}>全部 →</Link>
          </div>

          <div style={{ background: '#fff', borderRadius: '10px', border: '1px solid #eee', overflow: 'hidden' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: '#f8f8f8', borderBottom: '1px solid #eee' }}>
                  {['图片', '名称', '分类', '价格', '火爆', '供应', '状态', '操作'].map(h => (
                    <th key={h} style={{ padding: '10px 14px', textAlign: 'left', fontSize: '0.75rem', fontWeight: 600, color: '#888', whiteSpace: 'nowrap' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {products.slice(0, 8).map((p, i) => (
                  <tr key={p.id} style={{ borderBottom: i < products.length - 1 ? '1px solid #f0f0f0' : 'none' }}>
                    <td style={{ padding: '10px 14px' }}>
                      <img src={p.images[0]} alt={p.name} style={{ width: '40px', height: '40px', objectFit: 'cover', borderRadius: '5px' }} />
                    </td>
                    <td style={{ padding: '10px 14px', fontSize: '0.85rem', maxWidth: '160px' }}>
                      <p style={{ fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{p.name || <span style={{ color: '#ccc' }}>未命名</span>}</p>
                    </td>
                    <td style={{ padding: '10px 14px', fontSize: '0.8rem', color: '#666', whiteSpace: 'nowrap' }}>{p.category1}{p.category2 ? ` · ${p.category2}` : ''}</td>
                    <td style={{ padding: '10px 14px', fontSize: '0.875rem', fontWeight: 600, whiteSpace: 'nowrap' }}>¥{p.price}</td>
                    <td style={{ padding: '10px 14px', fontSize: '0.875rem' }}>{'🔥'.repeat(p.hotLevel)}</td>
                    <td style={{ padding: '10px 14px', fontSize: '0.75rem', whiteSpace: 'nowrap' }}>
                      <span style={{
                        padding: '2px 7px',
                        borderRadius: '4px',
                        ...(p.supply.type === 'instock' ? { background: '#e8f5e9', color: '#2e7d32' }
                          : p.supply.type === 'online_proxy' ? { background: '#e3f2fd', color: '#1565c0' }
                          : { background: '#fff3e0', color: '#e65100' }),
                      }}>
                        {SUPPLY_TYPE_LABELS[p.supply.type]}
                      </span>
                    </td>
                    <td style={{ padding: '10px 14px', fontSize: '0.75rem', whiteSpace: 'nowrap' }}>
                      <span style={{
                        padding: '2px 7px',
                        borderRadius: '4px',
                        ...(p.status === 'published' ? { background: '#e8f5e9', color: '#2e7d32' }
                          : p.status === 'draft' ? { background: '#fff3e0', color: '#e65100' }
                          : { background: '#f5f5f5', color: '#999' }),
                      }}>
                        {STATUS_LABELS[p.status]}
                      </span>
                    </td>
                    <td style={{ padding: '10px 14px' }}>
                      <Link href={`/admin/products/${p.id}/edit`} style={{ fontSize: '0.8rem', color: '#111', textDecoration: 'none', fontWeight: 500 }}>
                        编辑
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}
