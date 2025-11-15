export default function Dashboard() {
  return (
    <div>
      <h1 className="text-3xl font-bold mb-8">Dashboard</h1>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-semibold mb-2">Réservations</h3>
          <p className="text-3xl font-bold text-primary-600">24</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-semibold mb-2">Revenus</h3>
          <p className="text-3xl font-bold text-primary-600">12,450€</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-semibold mb-2">Taux d'occupation</h3>
          <p className="text-3xl font-bold text-primary-600">78%</p>
        </div>
      </div>
    </div>
  )
}
