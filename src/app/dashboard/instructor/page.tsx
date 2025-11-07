import { requireInstructor } from "@/lib/auth-utils";
import Link from "next/link";

export default async function InstructorDashboardPage() {
  const user = await requireInstructor();

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4">
        <div className="mb-8 flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-serif font-bold text-pearl-900 mb-2">
              Espace Formateur
            </h1>
            <p className="text-pearl-600">
              Gérez vos formations et suivez vos performances
            </p>
          </div>
          <Link href="/dashboard/instructor/courses/create" className="btn-primary">
            + Créer une Formation
          </Link>
        </div>

        {/* Stats Cards */}
        <div className="grid md:grid-cols-4 gap-6 mb-8">
          <div className="card-elegant">
            <p className="text-sm text-pearl-600 mb-1">Total Étudiants</p>
            <p className="text-3xl font-bold text-primary-600">0</p>
          </div>
          <div className="card-elegant">
            <p className="text-sm text-pearl-600 mb-1">Revenu Total</p>
            <p className="text-3xl font-bold text-primary-600">0€</p>
          </div>
          <div className="card-elegant">
            <p className="text-sm text-pearl-600 mb-1">Formations Actives</p>
            <p className="text-3xl font-bold text-primary-600">0</p>
          </div>
          <div className="card-elegant">
            <p className="text-sm text-pearl-600 mb-1">Note Moyenne</p>
            <p className="text-3xl font-bold text-primary-600">-</p>
          </div>
        </div>

        {/* My Courses */}
        <div className="card-elegant mb-8">
          <h2 className="text-2xl font-serif font-bold mb-4">Mes Formations</h2>
          <div className="text-center py-12">
            <svg className="w-16 h-16 text-pearl-300 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
            </svg>
            <p className="text-pearl-600 mb-4">Vous n'avez pas encore créé de formation</p>
            <Link href="/dashboard/instructor/courses/create" className="btn-primary inline-block">
              Créer votre première formation
            </Link>
          </div>
        </div>

        {/* Quick Links */}
        <div className="grid md:grid-cols-3 gap-6">
          <Link href="/dashboard/instructor/students" className="card-elegant hover:border-primary-400 transition-all text-center">
            <h3 className="font-semibold mb-2">Étudiants</h3>
            <p className="text-sm text-pearl-600">Voir tous vos étudiants</p>
          </Link>
          <Link href="/dashboard/instructor/earnings" className="card-elegant hover:border-primary-400 transition-all text-center">
            <h3 className="font-semibold mb-2">Revenus</h3>
            <p className="text-sm text-pearl-600">Suivre vos gains</p>
          </Link>
          <Link href="/dashboard/instructor/reviews" className="card-elegant hover:border-primary-400 transition-all text-center">
            <h3 className="font-semibold mb-2">Avis</h3>
            <p className="text-sm text-pearl-600">Voir les avis étudiants</p>
          </Link>
        </div>
      </div>
    </div>
  );
}
