import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth-utils";
import { formatPrice } from "@/lib/utils";
import CourseEnrollButton from "@/components/CourseEnrollButton";
import Link from "next/link";

export default async function CourseDetailPage({ params }: { params: { slug: string } }) {
  const user = await getCurrentUser();

  const course = await prisma.course.findUnique({
    where: { slug: params.slug },
    include: {
      instructor: {
        select: {
          id: true,
          name: true,
          image: true,
          bio: true,
        },
      },
      modules: {
        orderBy: { order: "asc" },
        include: {
          lessons: {
            orderBy: { order: "asc" },
            select: {
              id: true,
              title: true,
              type: true,
              order: true,
              duration: true,
              isFree: true,
            },
          },
        },
      },
      reviews: {
        include: {
          user: {
            select: {
              name: true,
              image: true,
            },
          },
        },
        orderBy: { createdAt: "desc" },
        take: 5,
      },
      _count: {
        select: {
          enrollments: true,
          reviews: true,
        },
      },
    },
  });

  if (!course) {
    notFound();
  }

  // Check if user is enrolled
  let isEnrolled = false;
  if (user) {
    const enrollment = await prisma.enrollment.findUnique({
      where: {
        userId_courseId: {
          userId: user.id,
          courseId: course.id,
        },
      },
    });
    isEnrolled = !!enrollment;
  }

  const totalLessons = course.modules.reduce(
    (acc, module) => acc + module.lessons.length,
    0
  );

  const totalDuration = course.modules.reduce(
    (acc, module) =>
      acc +
      module.lessons.reduce((sum, lesson) => sum + (lesson.duration || 0), 0),
    0
  );

  const hours = Math.floor(totalDuration / 3600);
  const minutes = Math.floor((totalDuration % 3600) / 60);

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
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <div className="bg-gradient-elegant py-12">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <Link
              href="/courses"
              className="text-primary-600 hover:text-primary-700 mb-4 inline-flex items-center"
            >
              ← Retour au catalogue
            </Link>

            <div className="grid md:grid-cols-3 gap-8 mt-6">
              <div className="md:col-span-2">
                <h1 className="text-4xl font-serif font-bold text-pearl-900 mb-4">
                  {course.title}
                </h1>
                <p className="text-lg text-pearl-700 mb-6">{course.shortDesc}</p>

                <div className="flex flex-wrap gap-4 mb-6">
                  <span className="px-3 py-1 bg-primary-100 text-primary-700 rounded-full text-sm">
                    {categoryLabels[course.category]}
                  </span>
                  <span className="px-3 py-1 bg-champagne-200 text-pearl-700 rounded-full text-sm">
                    {levelLabels[course.level]}
                  </span>
                  {course.isFree && (
                    <span className="px-3 py-1 bg-rose-100 text-rose-700 rounded-full text-sm font-semibold">
                      Gratuit
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-6 text-sm text-pearl-600">
                  <div className="flex items-center gap-2">
                    <svg
                      className="w-5 h-5"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"
                      />
                    </svg>
                    {course._count.enrollments} étudiants
                  </div>
                  <div className="flex items-center gap-2">
                    <svg
                      className="w-5 h-5"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                      />
                    </svg>
                    {hours}h {minutes}min
                  </div>
                  <div className="flex items-center gap-2">
                    <svg
                      className="w-5 h-5"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"
                      />
                    </svg>
                    {totalLessons} leçons
                  </div>
                </div>
              </div>

              <div className="md:col-span-1">
                <div className="card-elegant sticky top-4">
                  {course.thumbnail && (
                    <img
                      src={course.thumbnail}
                      alt={course.title}
                      className="w-full h-48 object-cover rounded-lg mb-4"
                    />
                  )}

                  {!course.isFree && (
                    <div className="mb-4">
                      <div className="text-3xl font-bold text-pearl-900">
                        {formatPrice(Number(course.basePrice), course.currency)}
                      </div>
                    </div>
                  )}

                  <CourseEnrollButton
                    courseId={course.id}
                    courseSlug={course.slug}
                    isFree={course.isFree}
                    isEnrolled={isEnrolled}
                    isAuthenticated={!!user}
                  />

                  <div className="mt-4 pt-4 border-t border-champagne-200">
                    <h4 className="font-semibold mb-2">Ce cours inclut :</h4>
                    <ul className="space-y-2 text-sm text-pearl-600">
                      <li className="flex items-center gap-2">
                        ✓ {totalLessons} leçons vidéo
                      </li>
                      <li className="flex items-center gap-2">
                        ✓ Accès illimité à vie
                      </li>
                      <li className="flex items-center gap-2">
                        ✓ Certificat de completion
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Course Content */}
      <div className="container mx-auto px-4 py-12">
        <div className="max-w-4xl mx-auto">
          {/* Description */}
          <div className="card-elegant mb-8">
            <h2 className="text-2xl font-serif font-bold mb-4">Description</h2>
            <div className="prose prose-pearl max-w-none">
              <p className="text-pearl-700 whitespace-pre-line">{course.description}</p>
            </div>
          </div>

          {/* Curriculum */}
          <div className="card-elegant mb-8">
            <h2 className="text-2xl font-serif font-bold mb-4">Contenu du cours</h2>
            <div className="space-y-4">
              {course.modules.map((module, index) => (
                <div key={module.id} className="border border-champagne-200 rounded-lg">
                  <div className="p-4 bg-champagne-50">
                    <h3 className="font-semibold text-pearl-900">
                      Module {index + 1}: {module.title}
                    </h3>
                    {module.description && (
                      <p className="text-sm text-pearl-600 mt-1">{module.description}</p>
                    )}
                  </div>
                  <div className="divide-y divide-champagne-200">
                    {module.lessons.map((lesson) => (
                      <div key={lesson.id} className="p-4 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-primary-100 rounded flex items-center justify-center">
                            {lesson.type === "VIDEO" && (
                              <svg
                                className="w-4 h-4 text-primary-600"
                                fill="currentColor"
                                viewBox="0 0 20 20"
                              >
                                <path d="M6.3 2.841A1.5 1.5 0 004 4.11V15.89a1.5 1.5 0 002.3 1.269l9.344-5.89a1.5 1.5 0 000-2.538L6.3 2.84z" />
                              </svg>
                            )}
                          </div>
                          <div>
                            <p className="text-sm font-medium text-pearl-900">
                              {lesson.title}
                            </p>
                            {lesson.isFree && (
                              <span className="text-xs text-rose-600">Aperçu gratuit</span>
                            )}
                          </div>
                        </div>
                        {lesson.duration && (
                          <span className="text-sm text-pearl-500">
                            {Math.floor(lesson.duration / 60)}:
                            {(lesson.duration % 60).toString().padStart(2, "0")}
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Instructor */}
          <div className="card-elegant mb-8">
            <h2 className="text-2xl font-serif font-bold mb-4">Votre formateur</h2>
            <div className="flex items-start gap-4">
              <div className="w-16 h-16 bg-primary-200 rounded-full flex items-center justify-center flex-shrink-0">
                {course.instructor.image ? (
                  <img
                    src={course.instructor.image}
                    alt={course.instructor.name || "Instructor"}
                    className="w-16 h-16 rounded-full object-cover"
                  />
                ) : (
                  <span className="text-2xl font-semibold text-primary-700">
                    {course.instructor.name?.charAt(0) || "I"}
                  </span>
                )}
              </div>
              <div>
                <h3 className="font-semibold text-lg text-pearl-900">
                  {course.instructor.name}
                </h3>
                {course.instructor.bio && (
                  <p className="text-pearl-600 mt-2">{course.instructor.bio}</p>
                )}
              </div>
            </div>
          </div>

          {/* Reviews */}
          {course.reviews.length > 0 && (
            <div className="card-elegant">
              <h2 className="text-2xl font-serif font-bold mb-4">
                Avis des étudiants ({course._count.reviews})
              </h2>
              <div className="space-y-4">
                {course.reviews.map((review) => (
                  <div key={review.id} className="border-b border-champagne-200 pb-4 last:border-0">
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 bg-primary-200 rounded-full flex items-center justify-center flex-shrink-0">
                        {review.user.image ? (
                          <img
                            src={review.user.image}
                            alt={review.user.name || "User"}
                            className="w-10 h-10 rounded-full object-cover"
                          />
                        ) : (
                          <span className="text-sm font-semibold text-primary-700">
                            {review.user.name?.charAt(0) || "U"}
                          </span>
                        )}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-semibold text-pearl-900">
                            {review.user.name}
                          </span>
                          <div className="flex gap-1">
                            {Array.from({ length: 5 }).map((_, i) => (
                              <svg
                                key={i}
                                className={`w-4 h-4 ${
                                  i < review.rating ? "text-yellow-400" : "text-gray-300"
                                }`}
                                fill="currentColor"
                                viewBox="0 0 20 20"
                              >
                                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                              </svg>
                            ))}
                          </div>
                        </div>
                        {review.comment && (
                          <p className="text-pearl-600 text-sm">{review.comment}</p>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
