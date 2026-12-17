import { useSyncExternalStore } from 'react'
import { DesignSystem } from './ui/DesignSystem'
import { DataInspector } from './app/DataInspector'
import { Management } from './features/management/Management'
import { CustomerSite } from './features/customer/CustomerSite'
import { DemoGuide } from './app/DemoGuide'

function subscribe(callback: () => void) {
  window.addEventListener('hashchange', callback)
  window.addEventListener('popstate', callback)
  return () => {
    window.removeEventListener('hashchange', callback)
    window.removeEventListener('popstate', callback)
  }
}

const route = () => location.hash.startsWith('#/') ? location.hash.slice(1) : location.pathname.replace(/\/$/, '')

export default function App() {
  const path = useSyncExternalStore(subscribe, route)
  if (path === '/design-system') return <DesignSystem />
  if (path === '/dev/data') return <DataInspector />
  if (path === '/management' || path.startsWith('/management/')) return <Management path={path} />
  if (path === '/customer' || path.startsWith('/customer/')) return <CustomerSite path={path} />
  return <DemoGuide />
}
