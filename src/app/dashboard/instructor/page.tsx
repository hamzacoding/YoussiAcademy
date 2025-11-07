import { requireInstructor } from "@/lib/auth-utils";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { formatPrice } from "@/lib/utils";

export default async function InstructorDashboardPage() {
  const user = await requireInstructor();

  // Get instructor's courses
  const courses = await prisma.course.findMany({
    where: {
      instructorId: user.id,
    },
    include: {
      _count: {
        select: {
          enrollments: true,
          reviews: true,
        },
      },
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  // Calculate statistics
  const totalStudents = courses.reduce((acc, course) => acc + course._count.enrollments, 0);

  const publishedCourses = courses.filter((c) => c.status === "PUBLISHED").length;

  // Calculate total revenue (from completed payments)
  const payments = await prisma.payment.findMany({
    where: {
      courseId: {
        in: courses.map((c) => c.id),
      },
      status: "COMPLETED",
    },
  });

  const totalRevenue = payments.reduce((acc, payment) => acc + Number(payment.amount), 0);

  // Calculate average rating
  const allReviews = await prisma.review.findMany({
    where: {
      courseId: {
        in: courses.map((c) => c.id),
      },
    },
  });

  const averageRating = allReviews.length > 0
    ? (allReviews.reduce((acc, review) => acc + review.rating, 0) / allReviews.length).toFixed(1)
    : null;

  const statusLabels: Record<string, string> = {
    DRAFT: "Brouillon",
    PENDING_REVIEW: "En révision",
    PUBLISHED: "Publié",
    ARCHIVED: "Archivé",
  };

  const statusColors: Record<string, string> = {
    DRAFT: "bg-gray-100 text-gray-700",
    PENDING_REVIEW: "bg-yellow-100 text-yellow-700",
    PUBLISHED: "bg-green-100 text-green-700",
    ARCHIVED: "bg-red-100 text-red-700",
  };

  const categoryLabels: Record<string, string> = {
    MAKEUP: "Maquillage",
    HAIR: "Coiffure",
    NAILS: "Onglerie",
    LASHES: "Extensions de Cils",
    SKINCARE: "Soins du Visage",
    TATTOO: "Maquillage Permanent",
    OTHER: "Autre",
  };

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
            <p className="text-3xl font-bold text-primary-600">{totalStudents}</p>
          </div>
          <div className="card-elegant">
            <p className="text-sm text-pearl-600 mb-1">Revenu Total</p>
            <p className="text-3xl font-bold text-primary-600">
              {formatPrice(totalRevenue, "EUR")}
            </p>
          </div>
          <div className="card-elegant">
            <p className="text-sm text-pearl-600 mb-1">Formations Actives</p>
            <p className="text-3xl font-bold text-primary-600">{publishedCourses}</p>
          </div>
          <div className="card-elegant">
            <p className="text-sm text-pearl-600 mb-1">Note Moyenne</p>
            <p className="text-3xl font-bold text-primary-600">
              {averageRating ? `${averageRating}⭐` : "-"}
            </p>
          </div>
        </div>

        {/* My Courses */}
        <div className="card-elegant mb-8">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-2xl font-serif font-bold">Mes Formations</h2>
            <span className="text-sm text-pearl-600">{courses.length} formation(s)</span>
          </div>

          {courses.length > 0 ? (
            <div className="space-y-4">
              {courses.map((course) => (
                <div
                  key={course.id}
                  className="p-4 border border-champagne-200 rounded-lg hover:border-primary-400 transition-all"
                >
                  <div className="flex items-start gap-4">
                    {course.thumbnail ? (
                      <img
                        src={course.thumbnail}
                        alt={course.title}
                        className="w-32 h-20 object-cover rounded-lg"
                      />
                    ) : (
                      <div className="w-32 h-20 bg-gradient-elegant rounded-lg flex items-center justify-center">
                        <span className="text-2xl font-serif text-primary-400">
                          {course.title.charAt(0)}
                        </span>
                      </div>
                    )}

                    <div className="flex-1">
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <h3 className="font-serif font-bold text-lg text-pearl-900">
                            {course.title}
                          </h3>
                          <div className="flex items-center gap-2 mt-1">
                            <span className="text-xs px-2 py-1 bg-primary-100 text-primary-700 rounded-full">
                              {categoryLabels[course.category]}
                            </span>
                            <span
                              className={`text-xs px-2 py-1 rounded-full ${
                                statusColors[course.status]
                              }`}
                            >
                              {statusLabels[course.status]}
                            </span>
                            {course.isFree && (
                              <span className="text-xs px-2 py-1 bg-rose-100 text-rose-700 rounded-full font-semibold">
                                Gratuit
                              </span>
                            )}
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="font-bold text-lg text-pearl-900">
                            {course.isFree ? (
                              <span className="text-rose-600">Gratuit</span>
                            ) : (
                              formatPrice(Number(course.basePrice), course.currency)
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-4 text-sm text-pearl-600 mb-3">
                        <span className="flex items-center gap-1">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"
                            />
                          </svg>
                          {course._count.enrollments} étudiants
                        </span>
                        <span className="flex items-center gap-1">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z"
                            />
                          </svg>
                          {course._count.reviews} avis
                        </span>
                        {course.averageRating && (
                          <span className="text-yellow-600 font-medium">
                            {Number(course.averageRating).toFixed(1)}⭐
                          </span>
                        )}
                      </div>

                      <div className="flex gap-2">
                        <Link
                          href={`/dashboard/instructor/courses/${course.id}/edit`}
                          className="btn-secondary text-sm px-4 py-2"
                        >
                          Modifier
                        </Link>
                        {course.status === "PUBLISHED" && (
                          <Link
                            href={`/courses/${course.slug}`}
                            className="btn-primary text-sm px-4 py-2"
                          >
                            Voir la page
                          </Link>
                        )}
                        {course.status === "DRAFT" && (
                          <button className="text-sm px-4 py-2 text-primary-600 hover:text-primary-700">
                            Soumettre pour révision
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <svg className="w-16 h-16 text-pearl-300 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
              </svg>
              <p className="text-pearl-600 mb-4">Vous n'avez pas encore créé de formation</p>
              <Link href="/dashboard/instructor/courses/create" className="btn-primary inline-block">
                Créer votre première formation
              </Link>
            </div>
          )}
        </div>

        {/* Quick Links */}
        <div className="grid md:grid-cols-4 gap-6">
          <Link href="/dashboard/instructor/students" className="card-elegant hover:border-primary-400 transition-all text-center">
            <h3 className="font-semibold mb-2">Étudiants</h3>
            <p className="text-sm text-pearl-600">Voir tous vos étudiants</p>
          </Link>
          <Link href="/dashboard/instructor/payouts" className="card-elegant hover:border-primary-400 transition-all text-center">
            <h3 className="font-semibold mb-2">Retraits</h3>
            <p className="text-sm text-pearl-600">Gérer vos retraits</p>
          </Link>
          <Link href="/dashboard/messages" className="card-elegant hover:border-primary-400 transition-all text-center">
            <h3 className="font-semibold mb-2">Messages</h3>
            <p className="text-sm text-pearl-600">Messagerie</p>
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
