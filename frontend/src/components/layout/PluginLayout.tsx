import React from 'react'
import Sidebar from './Sidebar'
import styles from '../../App.module.css'

interface PluginLayoutProps {
  children: React.ReactNode
}

export default function PluginLayout({ children }: PluginLayoutProps) {
  return (
    <div className={`${styles.layout} socialhub-scope`}>
      <Sidebar />
      <main className={styles.main}>
        <div className={styles.content}>
          <React.Suspense fallback={<div className="loading-dots" style={{ padding: '40px', textAlign: 'center' }}>Loading...</div>}>
            {children}
          </React.Suspense>
        </div>
      </main>
    </div>
  )
}
