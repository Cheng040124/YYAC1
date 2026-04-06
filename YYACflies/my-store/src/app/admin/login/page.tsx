'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

export default function AdminLoginPage() {
  const router = useRouter()
  const [form, setForm] = useState({ username: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const res = await fetch('/api/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      const data = await res.json()
      if (data.success) {
        router.push('/admin')
      } else {
        setError('用户名或密码错误')
      }
    } catch {
      setError('网络错误，请重试')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{
      minHeight: '100vh',
      background: '#f5f5f5',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '24px',
    }}>
      <div style={{
        background: '#fff',
        borderRadius: '12px',
        padding: '48px 40px',
        width: '100%',
        maxWidth: '360px',
        boxShadow: '0 2px 20px rgba(0,0,0,0.06)',
      }}>
        <div style={{ textAlign: 'center', marginBottom: '36px' }}>
          <h1 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '6px', letterSpacing: '0.02em' }}>商家后台</h1>
          <p style={{ fontSize: '0.8rem', color: '#999' }}>请使用管理员账号登录</p>
        </div>

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: '14px' }}>
            <label style={{ display: 'block', fontSize: '0.8rem', color: '#555', fontWeight: 500, marginBottom: '6px' }}>
              账号
            </label>
            <input
              type="text"
              required
              placeholder="输入用户名"
              value={form.username}
              onChange={e => setForm(prev => ({ ...prev, username: e.target.value }))}
              style={{
                width: '100%',
                padding: '10px 14px',
                border: '1px solid #e5e5e5',
                borderRadius: '6px',
                fontSize: '0.9rem',
                outline: 'none',
              }}
              onFocus={e => (e.target.style.borderColor = '#111')}
              onBlur={e => (e.target.style.borderColor = '#e5e5e5')}
            />
          </div>

          <div style={{ marginBottom: '24px' }}>
            <label style={{ display: 'block', fontSize: '0.8rem', color: '#555', fontWeight: 500, marginBottom: '6px' }}>
              密码
            </label>
            <input
              type="password"
              required
              placeholder="输入密码"
              value={form.password}
              onChange={e => setForm(prev => ({ ...prev, password: e.target.value }))}
              style={{
                width: '100%',
                padding: '10px 14px',
                border: '1px solid #e5e5e5',
                borderRadius: '6px',
                fontSize: '0.9rem',
                outline: 'none',
              }}
              onFocus={e => (e.target.style.borderColor = '#111')}
              onBlur={e => (e.target.style.borderColor = '#e5e5e5')}
            />
          </div>

          {error && (
            <div style={{
              background: '#fff5f5',
              border: '1px solid #ffcdd2',
              borderRadius: '6px',
              padding: '10px 14px',
              marginBottom: '16px',
              fontSize: '0.8rem',
              color: '#c62828',
            }}>
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            style={{
              width: '100%',
              padding: '12px',
              background: loading ? '#888' : '#111',
              color: '#fff',
              border: 'none',
              borderRadius: '8px',
              fontSize: '0.9rem',
              fontWeight: 600,
              cursor: loading ? 'not-allowed' : 'pointer',
              transition: 'background 0.2s',
            }}
          >
            {loading ? '登录中...' : '登录'}
          </button>
        </form>

        <p style={{ fontSize: '0.72rem', color: '#bbb', textAlign: 'center', marginTop: '20px' }}>
          原型演示账号：admin / admin123
        </p>
      </div>
    </div>
  )
}
