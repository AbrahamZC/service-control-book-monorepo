import { useEffect, useRef } from 'react'
import { BrowserRouter, Route, Routes, useLocation } from 'react-router'
import { Home } from '../features/home/Home'
import { Login } from '../features/auth/Login'
import { ServicePage } from '../features/services/ServicePage'
import { AppLayout, PublicLayout } from './Layout'
import { NotFound } from './NotFound'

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
      <Route element={<AppLayout />}>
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
  return <BrowserRouter><AppRoutes /></BrowserRouter>
}
