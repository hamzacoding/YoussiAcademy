import { requireAuth } from "@/lib/auth-utils";
import { isInstructor, isAdmin } from "@/lib/auth-utils";
import Link from "next/link";
import { UserRole } from "@prisma/client";

export default async function DashboardPage() {
  const user = await requireAuth();

  return (
    <div className="min-h-screen section-gradient py-12">
      <div className="container mx-auto px-4">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-4xl font-serif font-bold text-pearl-900 mb-2">
            Bienvenue, {user.name || user.email}
          </h1>
          <p className="text-pearl-600 mb-8">
            Sélectionnez l'espace que vous souhaitez utiliser
          </p>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Espace Étudiant - Toujours disponible */}
            <Link href="/dashboard/student" className="card-elegant hover:border-primary-400 transition-all">
              <div className="text-center">
                <div className="w-16 h-16 bg-rose-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg className="w-8 h-8 text-rose-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                  </svg>
                </div>
                <h3 className="text-xl font-serif font-semibold mb-2">Espace Étudiant</h3>
                <p className="text-sm text-pearl-600">
                  Accédez à vos formations, suivez votre progression et consultez vos certificats
                </p>
              </div>
            </Link>

            {/* Espace Formateur - Si l'utilisateur a le rôle INSTRUCTOR */}
            {isInstructor(user) && (
              <Link href="/dashboard/instructor" className="card-elegant hover:border-primary-400 transition-all">
                <div className="text-center">
                  <div className="w-16 h-16 bg-champagne-200 rounded-full flex items-center justify-center mx-auto mb-4">
                    <svg className="w-8 h-8 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                    </svg>
                  </div>
                  <h3 className="text-xl font-serif font-semibold mb-2">Espace Formateur</h3>
                  <p className="text-sm text-pearl-600">
                    Créez et gérez vos formations, suivez vos revenus et interagissez avec vos étudiants
                  </p>
                </div>
              </Link>
            )}

            {/* Espace Admin - Si l'utilisateur a le rôle ADMIN */}
            {isAdmin(user) && (
              <Link href="/dashboard/admin" className="card-elegant hover:border-bordeaux-400 transition-all">
                <div className="text-center">
                  <div className="w-16 h-16 bg-bordeaux-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <svg className="w-8 h-8 text-bordeaux-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                  </div>
                  <h3 className="text-xl font-serif font-semibold mb-2">Administration</h3>
                  <p className="text-sm text-pearl-600">
                    Gérez les utilisateurs, validez les formations et les paiements
                  </p>
                </div>
              </Link>
            )}
          </div>

          {/* Devenir Formateur - Si l'utilisateur n'est pas encore formateur */}
          {!isInstructor(user) && (
            <div className="mt-12 card-elegant bg-gradient-rose text-center">
              <h3 className="text-2xl font-serif font-semibold mb-3">Devenez Formateur</h3>
              <p className="text-pearl-700 mb-6">
                Partagez votre expertise et générez des revenus en créant vos propres formations
              </p>
              <Link href="/become-instructor" className="btn-bordeaux inline-block">
                En savoir plus
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
