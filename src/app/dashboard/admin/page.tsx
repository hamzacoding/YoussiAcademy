import { requireAdmin } from "@/lib/auth-utils";
import Link from "next/link";

export default async function AdminDashboardPage() {
  const user = await requireAdmin();

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4">
        <div className="mb-8">
          <h1 className="text-3xl font-serif font-bold text-pearl-900 mb-2">
            Panneau d'Administration
          </h1>
          <p className="text-pearl-600">
            Vue d'ensemble de la plateforme
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid md:grid-cols-4 gap-6 mb-8">
          <div className="card-elegant">
            <p className="text-sm text-pearl-600 mb-1">Total Utilisateurs</p>
            <p className="text-3xl font-bold text-primary-600">0</p>
          </div>
          <div className="card-elegant">
            <p className="text-sm text-pearl-600 mb-1">Total Formations</p>
            <p className="text-3xl font-bold text-primary-600">0</p>
          </div>
          <div className="card-elegant">
            <p className="text-sm text-pearl-600 mb-1">Revenu Total</p>
            <p className="text-3xl font-bold text-primary-600">0€</p>
          </div>
          <div className="card-elegant border-l-4 border-bordeaux-500">
            <p className="text-sm text-pearl-600 mb-1">En attente de validation</p>
            <p className="text-3xl font-bold text-bordeaux-600">0</p>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          <Link href="/dashboard/admin/users" className="card-elegant hover:border-primary-400 transition-all">
            <div className="flex items-center">
              <div className="w-12 h-12 bg-primary-100 rounded-lg flex items-center justify-center mr-4">
                <svg className="w-6 h-6 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                </svg>
              </div>
              <div>
                <h3 className="font-semibold mb-1">Utilisateurs</h3>
                <p className="text-sm text-pearl-600">Gérer les utilisateurs</p>
              </div>
            </div>
          </Link>

          <Link href="/dashboard/admin/courses" className="card-elegant hover:border-primary-400 transition-all">
            <div className="flex items-center">
              <div className="w-12 h-12 bg-champagne-200 rounded-lg flex items-center justify-center mr-4">
                <svg className="w-6 h-6 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                </svg>
              </div>
              <div>
                <h3 className="font-semibold mb-1">Formations</h3>
                <p className="text-sm text-pearl-600">Valider les formations</p>
              </div>
            </div>
          </Link>

          <Link href="/dashboard/admin/payments" className="card-elegant hover:border-bordeaux-400 transition-all">
            <div className="flex items-center">
              <div className="w-12 h-12 bg-bordeaux-100 rounded-lg flex items-center justify-center mr-4">
                <svg className="w-6 h-6 text-bordeaux-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
              </div>
              <div>
                <h3 className="font-semibold mb-1">Paiements</h3>
                <p className="text-sm text-pearl-600">Valider les paiements</p>
              </div>
            </div>
          </Link>

          <Link href="/dashboard/admin/payouts" className="card-elegant hover:border-primary-400 transition-all">
            <div className="flex items-center">
              <div className="w-12 h-12 bg-rosegold-100 rounded-lg flex items-center justify-center mr-4">
                <svg className="w-6 h-6 text-rosegold-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div>
                <h3 className="font-semibold mb-1">Retraits Formateurs</h3>
                <p className="text-sm text-pearl-600">Gérer les payouts</p>
              </div>
            </div>
          </Link>

          <Link href="/dashboard/admin/categories" className="card-elegant hover:border-primary-400 transition-all">
            <div className="flex items-center">
              <div className="w-12 h-12 bg-rose-100 rounded-lg flex items-center justify-center mr-4">
                <svg className="w-6 h-6 text-rose-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                </svg>
              </div>
              <div>
                <h3 className="font-semibold mb-1">Catégories</h3>
                <p className="text-sm text-pearl-600">Gérer les catégories</p>
              </div>
            </div>
          </Link>

          <Link href="/dashboard/admin/settings" className="card-elegant hover:border-primary-400 transition-all">
            <div className="flex items-center">
              <div className="w-12 h-12 bg-pearl-200 rounded-lg flex items-center justify-center mr-4">
                <svg className="w-6 h-6 text-pearl-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              </div>
              <div>
                <h3 className="font-semibold mb-1">Paramètres</h3>
                <p className="text-sm text-pearl-600">Configuration plateforme</p>
              </div>
            </div>
          </Link>
        </div>

        {/* Pending Validations */}
        <div className="card-elegant">
          <h2 className="text-2xl font-serif font-bold mb-4">En attente de validation</h2>
          <div className="text-center py-8 text-pearl-600">
            Aucune validation en attente
          </div>
        </div>
      </div>
    </div>
  );
}
