import { ButtonHTMLAttributes, ReactNode } from 'react'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'ghost' | 'danger' | 'outline'
  size?: 'sm' | 'md' | 'lg'
  children: ReactNode
  loading?: boolean
}

const VARIANTS = {
  primary: {
    background: 'var(--accent)',
    color: '#fff',
    border: 'none',
    hoverBg: 'var(--accent-hover)',
  },
  ghost: {
    background: 'transparent',
    color: 'var(--text-secondary)',
    border: 'none',
    hoverBg: 'var(--bg-hover)',
  },
  outline: {
    background: 'transparent',
    color: 'var(--text-primary)',
    border: '1px solid var(--border-strong)',
    hoverBg: 'var(--bg-hover)',
  },
  danger: {
    background: 'rgba(248,113,113,0.12)',
    color: 'var(--danger)',
    border: '1px solid rgba(248,113,113,0.3)',
    hoverBg: 'rgba(248,113,113,0.2)',
  },
}

const SIZES = {
  sm: { padding: '6px 12px', fontSize: '13px' },
  md: { padding: '9px 18px', fontSize: '14px' },
  lg: { padding: '12px 24px', fontSize: '15px' },
}

export default function Button({
  variant = 'primary',
  size = 'md',
  children,
  loading,
  style,
  disabled,
  ...props
}: ButtonProps) {
  const v = VARIANTS[variant]
  const s = SIZES[size]

  return (
    <button
      {...props}
      disabled={disabled || loading}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '7px',
        padding: s.padding,
        fontSize: s.fontSize,
        fontWeight: 700,
        fontFamily: 'var(--font-body)',
        background: v.background,
        color: v.color,
        border: v.border,
        borderRadius: '14px',
        cursor: disabled || loading ? 'not-allowed' : 'pointer',
        opacity: disabled || loading ? 0.6 : 1,
        transition: 'background 0.15s, opacity 0.15s, transform 0.1s, box-shadow 0.15s',
        whiteSpace: 'nowrap',
        minHeight: size === 'sm' ? '36px' : size === 'lg' ? '50px' : '44px',
        boxShadow: variant === 'primary' ? '0 12px 24px rgba(21, 82, 90, 0.18)' : 'none',
        ...style,
      }}
      onMouseEnter={e => {
        if (!disabled && !loading) {
          ;(e.currentTarget as HTMLButtonElement).style.background = v.hoverBg
          ;(e.currentTarget as HTMLButtonElement).style.transform = 'translateY(-1px)'
        }
      }}
      onMouseLeave={e => {
        ;(e.currentTarget as HTMLButtonElement).style.background = v.background
        ;(e.currentTarget as HTMLButtonElement).style.transform = 'translateY(0)'
      }}
    >
      {loading && (
        <span style={{
          width: '14px', height: '14px', border: '2px solid currentColor',
          borderTopColor: 'transparent', borderRadius: '50%',
          animation: 'spin 0.7s linear infinite', display: 'inline-block',
        }} />
      )}
      {children}
    </button>
  )
}
