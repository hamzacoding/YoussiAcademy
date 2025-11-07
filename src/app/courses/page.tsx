import { prisma } from "@/lib/prisma";
import { formatPrice } from "@/lib/utils";
import Link from "next/link";
import { CourseCategory, CourseLevel, CourseStatus } from "@prisma/client";

export default async function CoursesPage({
  searchParams,
}: {
  searchParams: { category?: string; level?: string; isFree?: string };
}) {
  // Build where clause based on filters
  const where: any = {
    status: CourseStatus.PUBLISHED,
  };

  if (searchParams.category && searchParams.category !== "all") {
    where.category = searchParams.category as CourseCategory;
  }

  if (searchParams.level && searchParams.level !== "all") {
    where.level = searchParams.level as CourseLevel;
  }

  if (searchParams.isFree === "true") {
    where.isFree = true;
  } else if (searchParams.isFree === "false") {
    where.isFree = false;
  }

  const courses = await prisma.course.findMany({
    where,
    include: {
      instructor: {
        select: {
          name: true,
          image: true,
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

  const categoryLabels: Record<string, string> = {
    MAKEUP: "Maquillage",
    HAIR: "Coiffure",
    NAILS: "Onglerie",
    LASHES: "Extensions de Cils",
    SKINCARE: "Soins du Visage",
    TATTOO: "Maquillage Permanent",
    OTHER: "Autre",
  };

  const levelLabels: Record<string, string> = {
    BEGINNER: "Débutant",
    INTERMEDIATE: "Intermédiaire",
    ADVANCED: "Avancé",
    ALL_LEVELS: "Tous niveaux",
  };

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
        <form className="card-elegant mb-8">
          <div className="grid md:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-pearl-700 mb-2">
                Catégorie
              </label>
              <select name="category" className="input-elegant" defaultValue={searchParams.category || "all"}>
                <option value="all">Toutes les catégories</option>
                <option value="MAKEUP">Maquillage</option>
                <option value="HAIR">Coiffure</option>
                <option value="NAILS">Onglerie</option>
                <option value="LASHES">Extensions de Cils</option>
                <option value="SKINCARE">Soins du Visage</option>
                <option value="TATTOO">Maquillage Permanent</option>
                <option value="OTHER">Autre</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-pearl-700 mb-2">
                Niveau
              </label>
              <select name="level" className="input-elegant" defaultValue={searchParams.level || "all"}>
                <option value="all">Tous niveaux</option>
                <option value="BEGINNER">Débutant</option>
                <option value="INTERMEDIATE">Intermédiaire</option>
                <option value="ADVANCED">Avancé</option>
                <option value="ALL_LEVELS">Tous niveaux</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-pearl-700 mb-2">
                Prix
              </label>
              <select name="isFree" className="input-elegant" defaultValue={searchParams.isFree || "all"}>
                <option value="all">Tous les prix</option>
                <option value="true">Gratuit</option>
                <option value="false">Payant</option>
              </select>
            </div>
            <div className="flex items-end">
              <button type="submit" className="btn-primary w-full">
                Filtrer
              </button>
            </div>
          </div>
        </form>

        {/* Courses Grid */}
        {courses.length > 0 ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {courses.map((course) => (
              <Link
                key={course.id}
                href={`/courses/${course.slug}`}
                className="card-elegant hover:shadow-xl transition-all group"
              >
                {course.thumbnail ? (
                  <img
                    src={course.thumbnail}
                    alt={course.title}
                    className="w-full h-48 object-cover rounded-lg mb-4"
                  />
                ) : (
                  <div className="w-full h-48 bg-gradient-elegant rounded-lg mb-4 flex items-center justify-center">
                    <span className="text-4xl font-serif text-primary-400">
                      {course.title.charAt(0)}
                    </span>
                  </div>
                )}

                <div className="flex items-center gap-2 mb-2">
                  <span className="text-xs px-2 py-1 bg-primary-100 text-primary-700 rounded-full">
                    {categoryLabels[course.category]}
                  </span>
                  <span className="text-xs px-2 py-1 bg-champagne-200 text-pearl-700 rounded-full">
                    {levelLabels[course.level]}
                  </span>
                  {course.isFree && (
                    <span className="text-xs px-2 py-1 bg-rose-100 text-rose-700 rounded-full font-semibold">
                      Gratuit
                    </span>
                  )}
                </div>

                <h3 className="text-xl font-serif font-bold text-pearl-900 mb-2 group-hover:text-primary-600 transition-colors line-clamp-2">
                  {course.title}
                </h3>

                {course.shortDesc && (
                  <p className="text-sm text-pearl-600 mb-4 line-clamp-2">
                    {course.shortDesc}
                  </p>
                )}

                <div className="flex items-center justify-between pt-4 border-t border-champagne-200">
                  <div className="flex items-center gap-2 text-sm text-pearl-600">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                      />
                    </svg>
                    {course._count.enrollments}
                  </div>

                  <div className="font-bold text-lg text-pearl-900">
                    {course.isFree ? (
                      <span className="text-rose-600">Gratuit</span>
                    ) : (
                      formatPrice(Number(course.basePrice), course.currency)
                    )}
                  </div>
                </div>

                <div className="mt-3 text-sm text-pearl-500">
                  Par {course.instructor.name}
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="text-center py-20">
            <svg className="w-20 h-20 text-pearl-300 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
            </svg>
            <h3 className="text-2xl font-serif font-bold text-pearl-900 mb-2">
              Aucune formation disponible
            </h3>
            <p className="text-pearl-600 mb-6">
              Essayez de modifier vos filtres ou revenez plus tard.
            </p>
            <Link href="/courses" className="btn-primary inline-block">
              Réinitialiser les filtres
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
