'use client'

import { useState, useRef, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

interface DraftImage {
  id: string
  file: File
  preview: string
  name: string
  status: 'pending' | 'uploading' | 'done' | 'error'
  productId?: string
}

export default function UploadPage() {
  const router = useRouter()
  const [drafts, setDrafts] = useState<DraftImage[]>([])
  const [dragging, setDragging] = useState(false)
  const [creating, setCreating] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const addFiles = useCallback((files: File[]) => {
    const imageFiles = files.filter(f => f.type.startsWith('image/'))
    const newDrafts: DraftImage[] = imageFiles.map(file => ({
      id: Date.now().toString() + Math.random().toString(36).slice(2),
      file,
      preview: URL.createObjectURL(file),
      name: file.name.replace(/\.[^.]+$/, ''),
      status: 'pending',
    }))
    setDrafts(prev => [...prev, ...newDrafts])
  }, [])

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setDragging(false)
    addFiles(Array.from(e.dataTransfer.files))
  }, [addFiles])

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) addFiles(Array.from(e.target.files))
  }

  const removeDraft = (id: string) => {
    setDrafts(prev => prev.filter(d => d.id !== id))
  }

  const createDrafts = async () => {
    if (drafts.length === 0) return
    setCreating(true)

    for (const draft of drafts) {
      setDrafts(prev => prev.map(d => d.id === draft.id ? { ...d, status: 'uploading' } : d))

      try {
        // Upload image first
        const formData = new FormData()
        formData.append('file', draft.file)
        const uploadRes = await fetch('/api/upload', { method: 'POST', body: formData })
        const uploadData = await uploadRes.json()

        // Create draft product
        const productRes = await fetch('/api/products', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: '',
            price: 0,
            description: '',
            images: [uploadData.url],
            category1: '',
            category2: '',
            hotLevel: 3,
            sortOrder: 99,
            status: 'draft',
            supply: { type: 'instock', stock: 0, shippingTime: '24–48 小时内发货' },
          }),
        })
        const productData = await productRes.json()

        setDrafts(prev => prev.map(d => d.id === draft.id ? { ...d, status: 'done', productId: productData.id } : d))
      } catch {
        setDrafts(prev => prev.map(d => d.id === draft.id ? { ...d, status: 'error' } : d))
      }
    }

    setCreating(false)
  }

  const allDone = drafts.length > 0 && drafts.every(d => d.status === 'done')

  return (
    <div style={{ minHeight: '100vh', background: '#f8f8f8' }}>
      {/* Nav */}
      <nav style={{ background: '#fff', borderBottom: '1px solid #eee', display: 'flex', alignItems: 'center', padding: '0 32px', height: '56px', gap: '16px', position: 'sticky', top: 0, zIndex: 100 }}>
        <Link href="/admin" style={{ fontWeight: 700, fontSize: '0.95rem', textDecoration: 'none', color: '#111' }}>商家后台</Link>
        <span style={{ color: '#ccc' }}>/</span>
        <Link href="/admin/products" style={{ fontSize: '0.875rem', color: '#555', textDecoration: 'none' }}>商品管理</Link>
        <span style={{ color: '#ccc' }}>/</span>
        <span style={{ fontSize: '0.875rem', color: '#111' }}>批量上传图片</span>
      </nav>

      <div style={{ maxWidth: '900px', margin: '0 auto', padding: '40px 32px' }}>
        <h1 style={{ fontSize: '1.3rem', fontWeight: 700, marginBottom: '8px' }}>批量上传商品图片</h1>
        <p style={{ fontSize: '0.875rem', color: '#888', marginBottom: '32px' }}>上传图片后，每张图自动生成草稿商品，再逐个完善信息。</p>

        {/* Upload zone */}
        <div
          onDragOver={e => { e.preventDefault(); setDragging(true) }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          style={{
            border: `2px dashed ${dragging ? '#111' : '#d0d0d0'}`,
            borderRadius: '12px',
            background: dragging ? '#f0f0f0' : '#fff',
            padding: '60px 40px',
            textAlign: 'center',
            cursor: 'pointer',
            transition: 'all 0.2s',
            marginBottom: '32px',
          }}
        >
          <div style={{ fontSize: '2.5rem', marginBottom: '12px' }}>📸</div>
          <p style={{ fontSize: '1rem', fontWeight: 500, marginBottom: '6px', color: '#111' }}>
            拖拽图片到此处，或点击选择
          </p>
          <p style={{ fontSize: '0.8rem', color: '#999' }}>支持 JPG、PNG、WEBP，可一次选择多张</p>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            multiple
            onChange={handleFileInput}
            style={{ display: 'none' }}
          />
        </div>

        {/* Draft list */}
        {drafts.length > 0 && (
          <>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
              <p style={{ fontSize: '0.875rem', color: '#555', fontWeight: 500 }}>
                已选 {drafts.length} 张图片
              </p>
              <div style={{ display: 'flex', gap: '12px' }}>
                {!allDone && (
                  <button
                    onClick={createDrafts}
                    disabled={creating}
                    style={{
                      padding: '8px 20px',
                      background: creating ? '#888' : '#111',
                      color: '#fff',
                      border: 'none',
                      borderRadius: '7px',
                      fontSize: '0.875rem',
                      fontWeight: 600,
                      cursor: creating ? 'not-allowed' : 'pointer',
                    }}
                  >
                    {creating ? '正在生成草稿...' : '生成草稿商品'}
                  </button>
                )}
                {allDone && (
                  <Link href="/admin/products?status=draft" style={{
                    padding: '8px 20px',
                    background: '#27ae60',
                    color: '#fff',
                    borderRadius: '7px',
                    fontSize: '0.875rem',
                    fontWeight: 600,
                    textDecoration: 'none',
                  }}>
                    去完善商品信息 →
                  </Link>
                )}
              </div>
            </div>

            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))',
              gap: '14px',
            }}>
              {drafts.map(draft => (
                <div key={draft.id} style={{ position: 'relative' }}>
                  <div style={{
                    borderRadius: '8px',
                    overflow: 'hidden',
                    border: '1px solid #eee',
                    background: '#fff',
                  }}>
                    <img
                      src={draft.preview}
                      alt={draft.name}
                      style={{ width: '100%', aspectRatio: '1', objectFit: 'cover', display: 'block' }}
                    />
                    <div style={{ padding: '8px 10px' }}>
                      <p style={{ fontSize: '0.72rem', color: '#888', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {draft.name}
                      </p>
                      <div style={{ marginTop: '4px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                        {draft.status === 'pending' && <span style={{ fontSize: '0.68rem', color: '#bbb' }}>待处理</span>}
                        {draft.status === 'uploading' && <span style={{ fontSize: '0.68rem', color: '#e67e22' }}>上传中...</span>}
                        {draft.status === 'done' && (
                          <Link href={`/admin/products/${draft.productId}/edit`} style={{ fontSize: '0.68rem', color: '#27ae60', fontWeight: 600, textDecoration: 'none' }}>
                            ✓ 去完善信息
                          </Link>
                        )}
                        {draft.status === 'error' && <span style={{ fontSize: '0.68rem', color: '#c0392b' }}>上传失败</span>}
                      </div>
                    </div>
                  </div>

                  {draft.status === 'pending' && (
                    <button
                      onClick={() => removeDraft(draft.id)}
                      style={{
                        position: 'absolute',
                        top: '6px',
                        right: '6px',
                        width: '22px',
                        height: '22px',
                        background: 'rgba(0,0,0,0.5)',
                        color: '#fff',
                        border: 'none',
                        borderRadius: '50%',
                        fontSize: '0.7rem',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      ✕
                    </button>
                  )}
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  )
}
