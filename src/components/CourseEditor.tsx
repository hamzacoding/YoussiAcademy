"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CourseCategory, CourseLevel, LessonType } from "@prisma/client";
import MuxVideoUploader from "./MuxVideoUploader";

interface Lesson {
  id: string;
  title: string;
  description: string | null;
  type: LessonType;
  order: number;
  videoUrl: string | null;
  content: string | null;
  pdfUrl: string | null;
  duration: number | null;
  isFree: boolean;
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
  description: string;
  shortDesc: string | null;
  category: CourseCategory;
  level: CourseLevel;
  isFree: boolean;
  basePrice: any;
  thumbnail: string | null;
  status: string;
  modules: Module[];
}

export default function CourseEditor({ course: initialCourse }: { course: Course }) {
  const router = useRouter();
  const [course, setCourse] = useState(initialCourse);
  const [isAddingModule, setIsAddingModule] = useState(false);
  const [newModuleTitle, setNewModuleTitle] = useState("");
  const [newModuleDesc, setNewModuleDesc] = useState("");
  const [expandedModules, setExpandedModules] = useState<Set<string>>(new Set());
  const [isAddingLesson, setIsAddingLesson] = useState<string | null>(null);
  const [newLesson, setNewLesson] = useState({
    title: "",
    description: "",
    type: LessonType.VIDEO,
    videoUrl: "",
    content: "",
    pdfUrl: "",
    duration: 0,
    isFree: false,
  });

  const handleAddModule = async () => {
    if (!newModuleTitle.trim()) return;

    try {
      const response = await fetch(`/api/courses/${course.id}/modules`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: newModuleTitle,
          description: newModuleDesc,
        }),
      });

      if (response.ok) {
        const module = await response.json();
        setCourse({
          ...course,
          modules: [...course.modules, module],
        });
        setNewModuleTitle("");
        setNewModuleDesc("");
        setIsAddingModule(false);
        router.refresh();
      }
    } catch (error) {
      console.error("Error adding module:", error);
    }
  };

  const handleAddLesson = async (moduleId: string) => {
    if (!newLesson.title.trim()) return;

    try {
      const response = await fetch(`/api/modules/${moduleId}/lessons`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newLesson),
      });

      if (response.ok) {
        setIsAddingLesson(null);
        setNewLesson({
          title: "",
          description: "",
          type: LessonType.VIDEO,
          videoUrl: "",
          content: "",
          pdfUrl: "",
          duration: 0,
          isFree: false,
        });
        router.refresh();
      }
    } catch (error) {
      console.error("Error adding lesson:", error);
    }
  };

  const toggleModule = (moduleId: string) => {
    const newExpanded = new Set(expandedModules);
    if (newExpanded.has(moduleId)) {
      newExpanded.delete(moduleId);
    } else {
      newExpanded.add(moduleId);
    }
    setExpandedModules(newExpanded);
  };

  const handlePublish = async () => {
    try {
      const response = await fetch(`/api/courses/${course.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "PENDING_REVIEW" }),
      });

      if (response.ok) {
        router.push("/dashboard/instructor");
        router.refresh();
      }
    } catch (error) {
      console.error("Error publishing course:", error);
    }
  };

  return (
    <div className="max-w-5xl mx-auto">
      <div className="mb-8 flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-serif font-bold text-pearl-900 mb-2">
            Éditer : {course.title}
          </h1>
          <p className="text-pearl-600">Gérez les modules et leçons de votre formation</p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={() => router.push("/dashboard/instructor")}
            className="btn-secondary"
          >
            Retour
          </button>
          {course.status === "DRAFT" && course.modules.length > 0 && (
            <button onClick={handlePublish} className="btn-bordeaux">
              Soumettre pour révision
            </button>
          )}
        </div>
      </div>

      {/* Course Info Card */}
      <div className="card-elegant mb-6">
        <div className="flex justify-between items-start mb-4">
          <div>
            <h3 className="text-xl font-serif font-bold mb-2">{course.title}</h3>
            <p className="text-pearl-600">{course.shortDesc || course.description.substring(0, 150)}...</p>
          </div>
          <span className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm">
            {course.status === "DRAFT" ? "Brouillon" : course.status}
          </span>
        </div>
        <div className="flex gap-4 text-sm text-pearl-600">
          <span>{course.modules.length} modules</span>
          <span>
            {course.modules.reduce((acc, m) => acc + m.lessons.length, 0)} leçons
          </span>
          <span>{course.isFree ? "Gratuit" : `${Number(course.basePrice)}€`}</span>
        </div>
      </div>

      {/* Modules List */}
      <div className="space-y-4 mb-6">
        {course.modules.map((module, index) => (
          <div key={module.id} className="card-elegant">
            <div
              className="flex justify-between items-center cursor-pointer"
              onClick={() => toggleModule(module.id)}
            >
              <div className="flex items-center gap-3">
                <span className="font-semibold text-primary-600">Module {index + 1}</span>
                <h3 className="font-semibold text-lg">{module.title}</h3>
                <span className="text-sm text-pearl-500">
                  ({module.lessons.length} leçon{module.lessons.length !== 1 ? "s" : ""})
                </span>
              </div>
              <svg
                className={`w-5 h-5 text-pearl-600 transition-transform ${
                  expandedModules.has(module.id) ? "rotate-180" : ""
                }`}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 9l-7 7-7-7"
                />
              </svg>
            </div>

            {expandedModules.has(module.id) && (
              <div className="mt-4 pt-4 border-t border-champagne-200">
                {module.description && (
                  <p className="text-pearl-600 mb-4">{module.description}</p>
                )}

                {/* Lessons List */}
                <div className="space-y-2 mb-4">
                  {module.lessons.map((lesson, lessonIndex) => (
                    <div
                      key={lesson.id}
                      className="flex items-center gap-3 p-3 bg-champagne-50 rounded-lg"
                    >
                      <span className="text-sm text-pearl-500">
                        {lessonIndex + 1}.
                      </span>
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <span className="font-medium">{lesson.title}</span>
                          <span className="text-xs px-2 py-1 bg-primary-100 text-primary-700 rounded">
                            {lesson.type}
                          </span>
                          {lesson.isFree && (
                            <span className="text-xs px-2 py-1 bg-rose-100 text-rose-700 rounded">
                              Aperçu gratuit
                            </span>
                          )}
                        </div>
                        {lesson.description && (
                          <p className="text-sm text-pearl-600 mt-1">
                            {lesson.description}
                          </p>
                        )}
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

                {/* Add Lesson Form */}
                {isAddingLesson === module.id ? (
                  <div className="p-4 bg-white border border-champagne-300 rounded-lg space-y-3">
                    <h4 className="font-semibold">Ajouter une leçon</h4>

                    <input
                      type="text"
                      placeholder="Titre de la leçon"
                      value={newLesson.title}
                      onChange={(e) =>
                        setNewLesson({ ...newLesson, title: e.target.value })
                      }
                      className="input-elegant"
                    />

                    <textarea
                      placeholder="Description (optionnel)"
                      value={newLesson.description}
                      onChange={(e) =>
                        setNewLesson({ ...newLesson, description: e.target.value })
                      }
                      className="input-elegant"
                      rows={2}
                    />

                    <select
                      value={newLesson.type}
                      onChange={(e) =>
                        setNewLesson({
                          ...newLesson,
                          type: e.target.value as LessonType,
                        })
                      }
                      className="input-elegant"
                    >
                      <option value="VIDEO">Vidéo</option>
                      <option value="TEXT">Texte</option>
                      <option value="PDF">PDF</option>
                      <option value="QUIZ">Quiz</option>
                    </select>

                    {newLesson.type === "VIDEO" && (
                      <>
                        <div className="p-4 bg-champagne-50 rounded-lg border border-champagne-200">
                          <p className="text-sm font-medium text-pearl-700 mb-2">
                            Option 1 : Upload vers Mux (recommandé)
                          </p>
                          <MuxVideoUploader
                            onUploadComplete={(assetId, playbackId, duration) => {
                              setNewLesson({
                                ...newLesson,
                                videoUrl: playbackId,
                                duration: duration || 0,
                              });
                            }}
                            onError={(error) => alert(error)}
                          />
                        </div>

                        <div className="text-center text-sm text-pearl-500">ou</div>

                        <div>
                          <p className="text-sm font-medium text-pearl-700 mb-2">
                            Option 2 : URL externe
                          </p>
                          <input
                            type="url"
                            placeholder="URL de la vidéo (YouTube, Vimeo, etc.)"
                            value={newLesson.videoUrl}
                            onChange={(e) =>
                              setNewLesson({ ...newLesson, videoUrl: e.target.value })
                            }
                            className="input-elegant"
                          />
                        </div>

                        <input
                          type="number"
                          placeholder="Durée (en secondes)"
                          value={newLesson.duration || ""}
                          onChange={(e) =>
                            setNewLesson({
                              ...newLesson,
                              duration: parseInt(e.target.value) || 0,
                            })
                          }
                          className="input-elegant"
                        />
                      </>
                    )}

                    {newLesson.type === "TEXT" && (
                      <textarea
                        placeholder="Contenu du texte"
                        value={newLesson.content}
                        onChange={(e) =>
                          setNewLesson({ ...newLesson, content: e.target.value })
                        }
                        className="input-elegant"
                        rows={5}
                      />
                    )}

                    {newLesson.type === "PDF" && (
                      <input
                        type="url"
                        placeholder="URL du PDF"
                        value={newLesson.pdfUrl}
                        onChange={(e) =>
                          setNewLesson({ ...newLesson, pdfUrl: e.target.value })
                        }
                        className="input-elegant"
                      />
                    )}

                    <div className="flex items-center">
                      <input
                        type="checkbox"
                        id="isFree"
                        checked={newLesson.isFree}
                        onChange={(e) =>
                          setNewLesson({ ...newLesson, isFree: e.target.checked })
                        }
                        className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-champagne-300 rounded"
                      />
                      <label htmlFor="isFree" className="ml-2 text-sm text-pearl-700">
                        Aperçu gratuit (accessible sans inscription)
                      </label>
                    </div>

                    <div className="flex gap-2">
                      <button
                        onClick={() => handleAddLesson(module.id)}
                        className="btn-primary text-sm"
                      >
                        Ajouter la leçon
                      </button>
                      <button
                        onClick={() => setIsAddingLesson(null)}
                        className="btn-secondary text-sm"
                      >
                        Annuler
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    onClick={() => setIsAddingLesson(module.id)}
                    className="btn-secondary text-sm w-full"
                  >
                    + Ajouter une leçon
                  </button>
                )}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Add Module Form */}
      {isAddingModule ? (
        <div className="card-elegant space-y-4">
          <h3 className="font-semibold text-lg">Ajouter un nouveau module</h3>

          <input
            type="text"
            placeholder="Titre du module"
            value={newModuleTitle}
            onChange={(e) => setNewModuleTitle(e.target.value)}
            className="input-elegant"
          />

          <textarea
            placeholder="Description du module (optionnel)"
            value={newModuleDesc}
            onChange={(e) => setNewModuleDesc(e.target.value)}
            className="input-elegant"
            rows={3}
          />

          <div className="flex gap-2">
            <button onClick={handleAddModule} className="btn-primary">
              Ajouter le module
            </button>
            <button onClick={() => setIsAddingModule(false)} className="btn-secondary">
              Annuler
            </button>
          </div>
        </div>
      ) : (
        <button
          onClick={() => setIsAddingModule(true)}
          className="btn-primary w-full"
        >
          + Ajouter un module
        </button>
      )}

      {/* Helpful Tips */}
      <div className="mt-8 card-elegant bg-champagne-50">
        <h4 className="font-semibold mb-2">💡 Conseils</h4>
        <ul className="text-sm text-pearl-600 space-y-1 list-disc list-inside">
          <li>Organisez votre contenu en modules thématiques</li>
          <li>Ajoutez au moins 3-5 leçons par module pour un meilleur apprentissage</li>
          <li>Utilisez des aperçus gratuits pour donner un avant-goût de votre formation</li>
          <li>Une fois soumis, votre cours sera examiné par notre équipe (24-48h)</li>
        </ul>
      </div>
    </div>
  );
}
