import { Link, useLocation } from 'react-router-dom'
import {
  LayoutDashboard,
  Calendar,
  FileText,
  DollarSign,
  MessageSquare,
  CalendarClock,
} from 'lucide-react'

const menuItems = [
  { path: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/admin/reservations', label: 'Réservations', icon: Calendar },
  { path: '/admin/devis', label: 'Devis', icon: FileText },
  { path: '/admin/tarifs', label: 'Tarifs', icon: DollarSign },
  { path: '/admin/calendrier', label: 'Calendrier', icon: CalendarClock },
  { path: '/admin/messages', label: 'Messages', icon: MessageSquare },
]

export default function Sidebar() {
  const location = useLocation()

  return (
    <aside className="w-64 bg-gray-900 text-white min-h-screen">
      <div className="p-4">
        <h2 className="text-xl font-bold text-primary-400">Administration</h2>
      </div>

      <nav className="mt-8">
        {menuItems.map((item) => {
          const Icon = item.icon
          const isActive = location.pathname === item.path

          return (
            <Link
              key={item.path}
              to={item.path}
              className={`flex items-center px-6 py-3 transition-colors ${
                isActive
                  ? 'bg-primary-600 text-white'
                  : 'text-gray-300 hover:bg-gray-800'
              }`}
            >
              <Icon className="w-5 h-5 mr-3" />
              {item.label}
            </Link>
          )
        })}
      </nav>
    </aside>
  )
}
