import { requireAdmin } from "@/lib/auth-utils";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { formatPrice } from "@/lib/utils";
import CourseValidationActions from "@/components/CourseValidationActions";

export default async function AdminCoursesPage() {
  await requireAdmin();

  // Get all courses that need validation
  const pendingCourses = await prisma.course.findMany({
    where: {
      status: "PENDING_REVIEW",
    },
    include: {
      instructor: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
      modules: {
        include: {
          lessons: true,
        },
      },
      _count: {
        select: {
          enrollments: true,
        },
      },
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  // Get all courses for overview
  const allCourses = await prisma.course.findMany({
    include: {
      instructor: {
        select: {
          name: true,
        },
      },
      _count: {
        select: {
          enrollments: true,
        },
      },
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  const statusLabels: Record<string, string> = {
    DRAFT: "Brouillon",
    PENDING_REVIEW: "En attente",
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
        <div className="mb-8">
          <h1 className="text-3xl font-serif font-bold text-pearl-900 mb-2">
            Gestion des Formations
          </h1>
          <p className="text-pearl-600">Validez et gérez toutes les formations de la plateforme</p>
        </div>

        {/* Stats */}
        <div className="grid md:grid-cols-4 gap-6 mb-8">
          <div className="card-elegant">
            <p className="text-sm text-pearl-600 mb-1">En attente de validation</p>
            <p className="text-3xl font-bold text-yellow-600">{pendingCourses.length}</p>
          </div>
          <div className="card-elegant">
            <p className="text-sm text-pearl-600 mb-1">Total formations</p>
            <p className="text-3xl font-bold text-primary-600">{allCourses.length}</p>
          </div>
          <div className="card-elegant">
            <p className="text-sm text-pearl-600 mb-1">Publiées</p>
            <p className="text-3xl font-bold text-green-600">
              {allCourses.filter((c) => c.status === "PUBLISHED").length}
            </p>
          </div>
          <div className="card-elegant">
            <p className="text-sm text-pearl-600 mb-1">Brouillons</p>
            <p className="text-3xl font-bold text-gray-600">
              {allCourses.filter((c) => c.status === "DRAFT").length}
            </p>
          </div>
        </div>

        {/* Pending Validation */}
        {pendingCourses.length > 0 && (
          <div className="card-elegant mb-8">
            <h2 className="text-2xl font-serif font-bold mb-4 flex items-center gap-2">
              <span className="w-3 h-3 bg-yellow-500 rounded-full animate-pulse"></span>
              En attente de validation ({pendingCourses.length})
            </h2>

            <div className="space-y-4">
              {pendingCourses.map((course) => {
                const totalLessons = course.modules.reduce(
                  (acc, m) => acc + m.lessons.length,
                  0
                );

                return (
                  <div
                    key={course.id}
                    className="p-4 border-2 border-yellow-200 rounded-lg bg-yellow-50"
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
                            <p className="text-sm text-pearl-600 mb-2">
                              Par{" "}
                              <span className="font-medium">{course.instructor.name}</span> (
                              {course.instructor.email})
                            </p>
                            <div className="flex items-center gap-2">
                              <span className="text-xs px-2 py-1 bg-primary-100 text-primary-700 rounded-full">
                                {categoryLabels[course.category]}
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
                          <span>{course.modules.length} modules</span>
                          <span>{totalLessons} leçons</span>
                          <span>Créé le {new Date(course.createdAt).toLocaleDateString("fr-FR")}</span>
                        </div>

                        {course.shortDesc && (
                          <p className="text-sm text-pearl-600 mb-3">{course.shortDesc}</p>
                        )}

                        <CourseValidationActions courseId={course.id} />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* All Courses */}
        <div className="card-elegant">
          <h2 className="text-2xl font-serif font-bold mb-4">
            Toutes les formations ({allCourses.length})
          </h2>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-champagne-200">
                  <th className="text-left py-3 px-4 font-semibold text-pearl-700">
                    Formation
                  </th>
                  <th className="text-left py-3 px-4 font-semibold text-pearl-700">
                    Formateur
                  </th>
                  <th className="text-left py-3 px-4 font-semibold text-pearl-700">
                    Statut
                  </th>
                  <th className="text-left py-3 px-4 font-semibold text-pearl-700">
                    Étudiants
                  </th>
                  <th className="text-left py-3 px-4 font-semibold text-pearl-700">
                    Prix
                  </th>
                  <th className="text-left py-3 px-4 font-semibold text-pearl-700">
                    Date
                  </th>
                </tr>
              </thead>
              <tbody>
                {allCourses.map((course) => (
                  <tr key={course.id} className="border-b border-champagne-100 hover:bg-champagne-50">
                    <td className="py-3 px-4">
                      <div className="font-medium text-pearl-900">{course.title}</div>
                      <div className="text-sm text-pearl-600">
                        {categoryLabels[course.category]}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-sm text-pearl-700">
                      {course.instructor.name}
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`text-xs px-2 py-1 rounded-full ${
                          statusColors[course.status]
                        }`}
                      >
                        {statusLabels[course.status]}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-sm text-pearl-700">
                      {course._count.enrollments}
                    </td>
                    <td className="py-3 px-4 text-sm font-medium text-pearl-900">
                      {course.isFree ? (
                        <span className="text-rose-600">Gratuit</span>
                      ) : (
                        formatPrice(Number(course.basePrice), course.currency)
                      )}
                    </td>
                    <td className="py-3 px-4 text-sm text-pearl-600">
                      {new Date(course.createdAt).toLocaleDateString("fr-FR")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
