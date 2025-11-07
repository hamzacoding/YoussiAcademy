"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

interface Lesson {
  id: string;
  title: string;
  description: string | null;
  type: string;
  videoUrl: string | null;
  content: string | null;
  pdfUrl: string | null;
  duration: number | null;
  order: number;
}

interface Module {
  id: string;
  title: string;
  description: string | null;
  order: number;
  lessons: Lesson[];
}

interface Course {
  id: string;
  title: string;
  slug: string;
  modules: Module[];
  instructor: {
    name: string | null;
    image: string | null;
  };
}

interface CoursePlayerProps {
  course: Course;
  progressMap: Record<string, any>;
  enrollmentId: string;
}

export default function CoursePlayer({
  course,
  progressMap,
  enrollmentId,
}: CoursePlayerProps) {
  const router = useRouter();

  // Find first lesson
  const firstLesson = course.modules[0]?.lessons[0];
  const [currentLessonId, setCurrentLessonId] = useState(firstLesson?.id || "");
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  // Find current lesson
  const currentLesson = course.modules
    .flatMap((m) => m.lessons)
    .find((l) => l.id === currentLessonId);

  const currentModule = course.modules.find((m) =>
    m.lessons.some((l) => l.id === currentLessonId)
  );

  const handleLessonComplete = async () => {
    if (!currentLesson) return;

    try {
      const response = await fetch("/api/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lessonId: currentLessonId,
          isCompleted: true,
        }),
      });

      if (response.ok) {
        // Move to next lesson
        const allLessons = course.modules.flatMap((m) => m.lessons);
        const currentIndex = allLessons.findIndex((l) => l.id === currentLessonId);
        if (currentIndex < allLessons.length - 1) {
          setCurrentLessonId(allLessons[currentIndex + 1].id);
        }
        router.refresh();
      }
    } catch (error) {
      console.error("Error marking lesson complete:", error);
    }
  };

  const getTotalProgress = () => {
    const totalLessons = course.modules.reduce(
      (acc, m) => acc + m.lessons.length,
      0
    );
    const completedLessons = Object.values(progressMap).filter(
      (p) => p.isCompleted
    ).length;
    return totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0;
  };

  return (
    <div className="h-screen flex flex-col">
      {/* Header */}
      <div className="bg-white border-b border-champagne-200 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            onClick={() => router.push("/dashboard/student")}
            className="text-pearl-600 hover:text-pearl-900"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M10 19l-7-7m0 0l7-7m-7 7h18"
              />
            </svg>
          </button>
          <div>
            <h1 className="font-serif font-bold text-lg text-pearl-900">
              {course.title}
            </h1>
            <p className="text-sm text-pearl-600">
              {currentModule?.title} - {currentLesson?.title}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="text-sm text-pearl-600">
            Progression : {getTotalProgress()}%
          </div>
          <div className="w-48 h-2 bg-champagne-200 rounded-full overflow-hidden">
            <div
              className="h-full bg-primary-500 transition-all duration-300"
              style={{ width: `${getTotalProgress()}%` }}
            />
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Video/Content Area */}
        <div className="flex-1 overflow-auto bg-black">
          {currentLesson?.type === "VIDEO" && currentLesson.videoUrl ? (
            <div className="aspect-video w-full bg-black flex items-center justify-center">
              <video
                key={currentLesson.id}
                controls
                className="w-full h-full"
                src={currentLesson.videoUrl}
                controlsList="nodownload"
                onContextMenu={(e) => e.preventDefault()}
              >
                Votre navigateur ne supporte pas la lecture de vidéos.
              </video>
            </div>
          ) : currentLesson?.type === "TEXT" ? (
            <div className="bg-white p-8 max-w-4xl mx-auto">
              <h2 className="text-3xl font-serif font-bold mb-6">
                {currentLesson.title}
              </h2>
              <div className="prose prose-lg max-w-none">
                <p className="whitespace-pre-line">{currentLesson.content}</p>
              </div>
            </div>
          ) : currentLesson?.type === "PDF" && currentLesson.pdfUrl ? (
            <div className="h-full">
              <iframe
                src={currentLesson.pdfUrl}
                className="w-full h-full"
                title={currentLesson.title}
              />
            </div>
          ) : (
            <div className="flex items-center justify-center h-full">
              <div className="text-center text-white">
                <p>Contenu non disponible</p>
              </div>
            </div>
          )}

          {/* Lesson Controls */}
          {currentLesson && (
            <div className="bg-white p-6 border-t border-champagne-200">
              <div className="max-w-4xl mx-auto">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-xl font-serif font-bold">{currentLesson.title}</h3>
                  {!progressMap[currentLesson.id]?.isCompleted && (
                    <button onClick={handleLessonComplete} className="btn-primary">
                      Marquer comme terminé
                    </button>
                  )}
                  {progressMap[currentLesson.id]?.isCompleted && (
                    <div className="flex items-center gap-2 text-green-600">
                      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                        <path
                          fillRule="evenodd"
                          d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                          clipRule="evenodd"
                        />
                      </svg>
                      <span className="font-medium">Terminé</span>
                    </div>
                  )}
                </div>
                {currentLesson.description && (
                  <p className="text-pearl-600">{currentLesson.description}</p>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Sidebar - Curriculum */}
        {isSidebarOpen && (
          <div className="w-96 bg-white border-l border-champagne-200 overflow-auto">
            <div className="p-4 border-b border-champagne-200 flex items-center justify-between">
              <h3 className="font-semibold">Contenu du cours</h3>
              <button
                onClick={() => setIsSidebarOpen(false)}
                className="text-pearl-600 hover:text-pearl-900"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>

            <div className="divide-y divide-champagne-200">
              {course.modules.map((module, moduleIndex) => (
                <div key={module.id}>
                  <div className="p-4 bg-champagne-50">
                    <h4 className="font-semibold text-sm text-pearl-900">
                      Module {moduleIndex + 1}: {module.title}
                    </h4>
                  </div>
                  <div>
                    {module.lessons.map((lesson) => {
                      const isCompleted = progressMap[lesson.id]?.isCompleted;
                      const isCurrent = lesson.id === currentLessonId;

                      return (
                        <button
                          key={lesson.id}
                          onClick={() => setCurrentLessonId(lesson.id)}
                          className={`w-full p-3 text-left hover:bg-champagne-50 transition-colors ${
                            isCurrent ? "bg-primary-50 border-l-4 border-primary-500" : ""
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <div
                              className={`w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 ${
                                isCompleted
                                  ? "bg-green-100"
                                  : isCurrent
                                  ? "bg-primary-100"
                                  : "bg-champagne-200"
                              }`}
                            >
                              {isCompleted ? (
                                <svg
                                  className="w-4 h-4 text-green-600"
                                  fill="currentColor"
                                  viewBox="0 0 20 20"
                                >
                                  <path
                                    fillRule="evenodd"
                                    d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                                    clipRule="evenodd"
                                  />
                                </svg>
                              ) : (
                                <span
                                  className={`text-xs ${
                                    isCurrent ? "text-primary-600" : "text-pearl-600"
                                  }`}
                                >
                                  {lesson.order}
                                </span>
                              )}
                            </div>
                            <div className="flex-1 min-w-0">
                              <p
                                className={`text-sm font-medium truncate ${
                                  isCurrent ? "text-primary-700" : "text-pearl-900"
                                }`}
                              >
                                {lesson.title}
                              </p>
                              {lesson.duration && (
                                <p className="text-xs text-pearl-500">
                                  {Math.floor(lesson.duration / 60)}:
                                  {(lesson.duration % 60).toString().padStart(2, "0")}
                                </p>
                              )}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Toggle Sidebar Button */}
        {!isSidebarOpen && (
          <button
            onClick={() => setIsSidebarOpen(true)}
            className="absolute right-4 top-20 bg-white border border-champagne-200 rounded-lg p-2 shadow-lg hover:shadow-xl transition-shadow"
          >
            <svg className="w-5 h-5 text-pearl-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 6h16M4 12h16M4 18h16"
              />
            </svg>
          </button>
        )}
      </div>
    </div>
  );
}
