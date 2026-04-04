import { Routes, Route } from 'react-router-dom'
import Sidebar from './components/layout/Sidebar'
import Dashboard from './pages/Dashboard'
import PostList from './pages/PostList'
import PostDetail from './pages/PostDetail'
import CreatePost from './pages/CreatePost'
import EditPost from './pages/EditPost'
import ConnectedAccounts from './pages/ConnectedAccounts'
import styles from './App.module.css'

export default function App() {
  return (
    <div className={`${styles.layout} socialhub-scope`}>
      <Sidebar />
      <main className={styles.main}>
        <div className={styles.content}>
          <Routes>
            <Route path="/socialhub" element={<Dashboard />} />
            <Route path="/socialhub/posts" element={<PostList />} />
            <Route path="/socialhub/posts/new" element={<CreatePost />} />
            <Route path="/socialhub/posts/:id" element={<PostDetail />} />
            <Route path="/socialhub/posts/:id/edit" element={<EditPost />} />
            <Route path="/socialhub/accounts" element={<ConnectedAccounts />} />
          </Routes>
        </div>
      </main>
    </div>
  )
}
