import { createRoot } from 'react-dom/client'
import { App } from './app/App'
import './design-system/tokens/theme.css'

const root = createRoot(document.getElementById('root')!)
if (import.meta.env.DEV && location.pathname.replace(/\/$/, '') === '/dev/design-system') {
  import('./design-system/catalog/Catalog').then(({ Catalog }) => root.render(<Catalog />))
} else {
  root.render(<App />)
}
