import { useEffect, useRef } from 'react'
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router'
import { SessionProvider, useSession } from './Session'
import { Home } from '../features/home/Home'
import { Login } from '../features/auth/Login'
import { ServicePage } from '../features/services/ServicePage'
import { AppLayout, PublicLayout } from './Layout'
import { NotFound } from './NotFound'

function PrivateArea() {
  const { state } = useSession()
  const location = useLocation()
  if (state.kind === 'active') return <AppLayout userName={state.session.user.name} />
  if (state.kind === 'guest') {
    const from = location.pathname + location.search + location.hash
    return <Navigate replace to="/login" state={{ from }} />
  }
  return <PublicLayout><Login /></PublicLayout>
}

function AppRoutes() {
  const { pathname } = useLocation()
  const previousPath = useRef(pathname)

  useEffect(() => {
    if (previousPath.current === pathname) return
    previousPath.current = pathname
    document.getElementById('contenido')?.focus({ preventScroll: true })
    window.scrollTo(0, 0)
  }, [pathname])

  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route path="login" element={<Login />} />
        <Route path="*" element={<NotFound />} />
      </Route>
      <Route element={<PrivateArea />}>
        <Route index element={<Home />} />
        <Route path="services">
          <Route index element={<ServicePage mode="list" />} />
          <Route path="new" element={<ServicePage mode="new" />} />
          <Route path=":id" element={<ServicePage mode="detail" />} />
          <Route path=":id/edit" element={<ServicePage mode="edit" />} />
        </Route>
      </Route>
    </Routes>
  )
}

export function App() {
  return <BrowserRouter><SessionProvider><AppRoutes /></SessionProvider></BrowserRouter>
}
