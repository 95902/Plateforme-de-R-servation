import { Link } from 'react-router-dom'
import { useAuthStore } from '@/stores/authStore'

export default function Header() {
  const { isAuthenticated, user, logout } = useAuthStore()

  return (
    <header className="bg-white shadow-sm">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <Link to="/" className="text-2xl font-bold text-primary-600">
            Ferme d'Enfer
          </Link>

          <nav className="flex items-center space-x-6">
            <Link to="/" className="text-gray-700 hover:text-primary-600">
              Accueil
            </Link>

            {isAuthenticated ? (
              <>
                <span className="text-gray-700">
                  {user?.prenom} {user?.nom}
                </span>
                {user?.role === 'admin' && (
                  <Link
                    to="/admin/dashboard"
                    className="text-gray-700 hover:text-primary-600"
                  >
                    Admin
                  </Link>
                )}
                <button
                  onClick={() => logout()}
                  className="text-gray-700 hover:text-primary-600"
                >
                  Déconnexion
                </button>
              </>
            ) : (
              <Link
                to="/login"
                className="bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700"
              >
                Connexion
              </Link>
            )}
          </nav>
        </div>
      </div>
    </header>
  )
}
