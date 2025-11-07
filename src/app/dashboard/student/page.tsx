import { requireAuth } from "@/lib/auth-utils";
import { prisma } from "@/lib/prisma";
import Link from "next/link";

export default async function StudentDashboardPage() {
  const user = await requireAuth();

  // Get enrollments
  const enrollments = await prisma.enrollment.findMany({
    where: {
      userId: user.id,
    },
    include: {
      course: {
        include: {
          instructor: {
            select: {
              name: true,
            },
          },
          modules: {
            include: {
              lessons: true,
            },
          },
        },
      },
    },
    orderBy: {
      enrolledAt: "desc",
    },
  });

  const totalHours = enrollments.reduce((acc, enrollment) => {
    const courseDuration = enrollment.course.modules.reduce((modAcc, module) => {
      return (
        modAcc +
        module.lessons.reduce((lessonAcc, lesson) => {
          return lessonAcc + (lesson.duration || 0);
        }, 0)
      );
    }, 0);
    return acc + courseDuration;
  }, 0);

  const completedCourses = enrollments.filter((e) => e.completedAt !== null).length;

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4">
        <div className="mb-8 flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-serif font-bold text-pearl-900 mb-2">
              Espace Étudiant
            </h1>
            <p className="text-pearl-600">
              Bienvenue dans votre espace d'apprentissage
            </p>
          </div>
          <Link href="/dashboard/messages" className="btn-secondary">
            📩 Messages
          </Link>
        </div>

        {/* Stats Cards */}
        <div className="grid md:grid-cols-4 gap-6 mb-8">
          <div className="card-elegant">
            <p className="text-sm text-pearl-600 mb-1">Formations suivies</p>
            <p className="text-3xl font-bold text-primary-600">{enrollments.length}</p>
          </div>
          <div className="card-elegant">
            <p className="text-sm text-pearl-600 mb-1">Formations terminées</p>
            <p className="text-3xl font-bold text-primary-600">{completedCourses}</p>
          </div>
          <div className="card-elegant">
            <p className="text-sm text-pearl-600 mb-1">Heures d'apprentissage</p>
            <p className="text-3xl font-bold text-primary-600">
              {Math.round(totalHours / 3600)}h
            </p>
          </div>
          <div className="card-elegant">
            <p className="text-sm text-pearl-600 mb-1">Certificats</p>
            <p className="text-3xl font-bold text-primary-600">{completedCourses}</p>
          </div>
        </div>

        {/* My Courses */}
        <div className="card-elegant mb-8">
          <h2 className="text-2xl font-serif font-bold mb-4">Mes Formations</h2>

          {enrollments.length > 0 ? (
            <div className="space-y-4">
              {enrollments.map((enrollment) => {
                const totalLessons = enrollment.course.modules.reduce(
                  (acc, m) => acc + m.lessons.length,
                  0
                );

                return (
                  <Link
                    key={enrollment.id}
                    href={`/learn/${enrollment.course.slug}`}
                    className="block p-4 border border-champagne-200 rounded-lg hover:border-primary-400 hover:shadow-md transition-all"
                  >
                    <div className="flex items-start gap-4">
                      {enrollment.course.thumbnail ? (
                        <img
                          src={enrollment.course.thumbnail}
                          alt={enrollment.course.title}
                          className="w-32 h-20 object-cover rounded-lg"
                        />
                      ) : (
                        <div className="w-32 h-20 bg-gradient-elegant rounded-lg flex items-center justify-center">
                          <span className="text-2xl font-serif text-primary-400">
                            {enrollment.course.title.charAt(0)}
                          </span>
                        </div>
                      )}

                      <div className="flex-1">
                        <h3 className="font-serif font-bold text-lg text-pearl-900 mb-1">
                          {enrollment.course.title}
                        </h3>
                        <p className="text-sm text-pearl-600 mb-2">
                          Par {enrollment.course.instructor.name}
                        </p>

                        {/* Progress Bar */}
                        <div className="flex items-center gap-3 mb-2">
                          <div className="flex-1 h-2 bg-champagne-200 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-primary-500 transition-all"
                              style={{ width: `${enrollment.progressPercent}%` }}
                            />
                          </div>
                          <span className="text-sm font-medium text-pearl-700">
                            {enrollment.progressPercent}%
                          </span>
                        </div>

                        <div className="flex items-center gap-4 text-sm text-pearl-500">
                          <span>{totalLessons} leçons</span>
                          {enrollment.completedAt && (
                            <span className="flex items-center gap-1 text-green-600">
                              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                                <path
                                  fillRule="evenodd"
                                  d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                                  clipRule="evenodd"
                                />
                              </svg>
                              Terminé
                            </span>
                          )}
                        </div>
                      </div>

                      <button className="btn-primary text-sm px-4 py-2">
                        {enrollment.progressPercent > 0 ? "Continuer" : "Commencer"}
                      </button>
                    </div>
                  </Link>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-12">
              <svg className="w-16 h-16 text-pearl-300 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
              </svg>
              <p className="text-pearl-600 mb-4">Vous n'êtes inscrit à aucune formation pour le moment</p>
              <Link href="/courses" className="btn-primary inline-block">
                Explorer les Formations
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
