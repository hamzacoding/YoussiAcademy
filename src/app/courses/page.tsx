export default function CoursesPage() {
  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="container mx-auto px-4">
        <div className="mb-8">
          <h1 className="text-4xl font-serif font-bold text-pearl-900 mb-2">
            Catalogue de Formations
          </h1>
          <p className="text-pearl-600">
            Découvrez nos formations en esthétique dispensées par des professionnels
          </p>
        </div>

        {/* Filters */}
        <div className="card-elegant mb-8">
          <div className="grid md:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-pearl-700 mb-2">
                Catégorie
              </label>
              <select className="input-elegant">
                <option>Toutes les catégories</option>
                <option>Maquillage</option>
                <option>Coiffure</option>
                <option>Onglerie</option>
                <option>Extensions de Cils</option>
                <option>Soins du Visage</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-pearl-700 mb-2">
                Niveau
              </label>
              <select className="input-elegant">
                <option>Tous niveaux</option>
                <option>Débutant</option>
                <option>Intermédiaire</option>
                <option>Avancé</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-pearl-700 mb-2">
                Prix
              </label>
              <select className="input-elegant">
                <option>Tous les prix</option>
                <option>Gratuit</option>
                <option>Payant</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-pearl-700 mb-2">
                Trier par
              </label>
              <select className="input-elegant">
                <option>Plus récents</option>
                <option>Plus populaires</option>
                <option>Mieux notés</option>
                <option>Prix croissant</option>
                <option>Prix décroissant</option>
              </select>
            </div>
          </div>
        </div>

        {/* Courses Grid */}
        <div className="text-center py-20">
          <svg className="w-20 h-20 text-pearl-300 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
          </svg>
          <h3 className="text-2xl font-serif font-bold text-pearl-900 mb-2">
            Aucune formation disponible pour le moment
          </h3>
          <p className="text-pearl-600 mb-6">
            Les formateurs préparent du contenu incroyable. Revenez bientôt !
          </p>
        </div>
      </div>
    </div>
  );
}
