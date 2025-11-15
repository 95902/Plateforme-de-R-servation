export default function Home() {
  return (
    <div className="container mx-auto px-4 py-12">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">
          Bienvenue à la Ferme d'Enfer
        </h1>
        <p className="text-xl text-gray-600">
          Découvrez nos logements authentiques pour un séjour inoubliable
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {/* Appartements seront listés ici */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="h-48 bg-gray-200 rounded-lg mb-4"></div>
          <h3 className="text-xl font-semibold mb-2">Appartement 1</h3>
          <p className="text-gray-600 mb-4">
            Un logement confortable avec vue sur la campagne
          </p>
          <div className="flex items-center justify-between">
            <span className="text-2xl font-bold text-primary-600">120€/nuit</span>
            <button className="bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700">
              Réserver
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
