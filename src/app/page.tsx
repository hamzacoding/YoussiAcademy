export default function Home() {
  return (
    <div className="min-h-screen section-gradient">
      {/* Hero Section */}
      <div className="container mx-auto px-4 py-20">
        <div className="max-w-4xl mx-auto text-center animate-fade-in">
          <h1 className="text-6xl md:text-7xl font-serif font-bold text-pearl-900 mb-6">
            Aesthetic Academy
          </h1>
          <p className="text-xl md:text-2xl text-pearl-700 mb-8 font-light">
            Votre plateforme de formation en ligne dédiée à l'excellence en esthétique
          </p>
          <p className="text-lg text-pearl-600 mb-12 max-w-2xl mx-auto">
            Maquillage • Coiffure • Onglerie • Extensions de Cils • Soins du Visage
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button className="btn-primary text-lg">
              Explorer les Formations
            </button>
            <button className="btn-secondary text-lg">
              Devenir Formateur
            </button>
          </div>
        </div>

        {/* Feature Cards */}
        <div className="grid md:grid-cols-3 gap-8 mt-20 max-w-6xl mx-auto">
          <div className="card-elegant text-center">
            <div className="w-16 h-16 bg-rose-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-rose-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
              </svg>
            </div>
            <h3 className="text-xl font-serif font-semibold mb-3">Formations Certifiantes</h3>
            <p className="text-pearl-600">
              Apprenez auprès de professionnels reconnus et obtenez des certifications reconnues dans le domaine.
            </p>
          </div>

          <div className="card-elegant text-center">
            <div className="w-16 h-16 bg-champagne-200 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
              </svg>
            </div>
            <h3 className="text-xl font-serif font-semibold mb-3">Contenu Vidéo HD</h3>
            <p className="text-pearl-600">
              Des tutoriels vidéo en haute définition avec protection anti-piratage pour une expérience premium.
            </p>
          </div>

          <div className="card-elegant text-center">
            <div className="w-16 h-16 bg-rosegold-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-rosegold-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h3 className="text-xl font-serif font-semibold mb-3">Accessible Partout</h3>
            <p className="text-pearl-600">
              Multilingue (FR, EN, AR, RU) avec des méthodes de paiement adaptées à votre pays.
            </p>
          </div>
        </div>

        {/* Status Message */}
        <div className="mt-20 text-center">
          <div className="inline-block bg-white rounded-lg shadow-md px-8 py-4 border-l-4 border-primary-500">
            <p className="text-pearl-700">
              🚀 <strong>Phase MVP en cours de développement</strong> - Lancement prévu prochainement
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
