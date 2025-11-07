"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CourseCategory, CourseLevel } from "@prisma/client";

export default function CreateCoursePage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    shortDesc: "",
    category: CourseCategory.MAKEUP,
    level: CourseLevel.ALL_LEVELS,
    isFree: false,
    basePrice: 0,
    thumbnail: "",
    tags: [] as string[],
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      const response = await fetch("/api/courses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || "Failed to create course");
        setIsLoading(false);
        return;
      }

      // Redirect to course edit page
      router.push(`/dashboard/instructor/courses/${data.id}/edit`);
    } catch (error) {
      setError("An error occurred while creating the course");
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4">
        <div className="max-w-3xl mx-auto">
          <div className="mb-8">
            <h1 className="text-3xl font-serif font-bold text-pearl-900 mb-2">
              Créer une Nouvelle Formation
            </h1>
            <p className="text-pearl-600">
              Remplissez les informations de base de votre formation
            </p>
          </div>

          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="card-elegant">
            <div className="space-y-6">
              {/* Title */}
              <div>
                <label htmlFor="title" className="block text-sm font-medium text-pearl-700 mb-2">
                  Titre de la Formation *
                </label>
                <input
                  id="title"
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="input-elegant"
                  required
                  placeholder="Ex: Techniques Avancées de Maquillage Professionnel"
                />
              </div>

              {/* Short Description */}
              <div>
                <label htmlFor="shortDesc" className="block text-sm font-medium text-pearl-700 mb-2">
                  Description Courte
                </label>
                <input
                  id="shortDesc"
                  type="text"
                  value={formData.shortDesc}
                  onChange={(e) => setFormData({ ...formData, shortDesc: e.target.value })}
                  className="input-elegant"
                  placeholder="Une phrase accrocheuse pour présenter votre cours"
                  maxLength={200}
                />
              </div>

              {/* Description */}
              <div>
                <label htmlFor="description" className="block text-sm font-medium text-pearl-700 mb-2">
                  Description Complète *
                </label>
                <textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="input-elegant min-h-[150px]"
                  required
                  placeholder="Décrivez en détail ce que vos étudiants apprendront..."
                />
              </div>

              {/* Category & Level */}
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label htmlFor="category" className="block text-sm font-medium text-pearl-700 mb-2">
                    Catégorie *
                  </label>
                  <select
                    id="category"
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value as CourseCategory })}
                    className="input-elegant"
                    required
                  >
                    <option value={CourseCategory.MAKEUP}>Maquillage</option>
                    <option value={CourseCategory.HAIR}>Coiffure</option>
                    <option value={CourseCategory.NAILS}>Onglerie</option>
                    <option value={CourseCategory.LASHES}>Extensions de Cils</option>
                    <option value={CourseCategory.SKINCARE}>Soins du Visage</option>
                    <option value={CourseCategory.TATTOO}>Maquillage Permanent</option>
                    <option value={CourseCategory.OTHER}>Autre</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="level" className="block text-sm font-medium text-pearl-700 mb-2">
                    Niveau
                  </label>
                  <select
                    id="level"
                    value={formData.level}
                    onChange={(e) => setFormData({ ...formData, level: e.target.value as CourseLevel })}
                    className="input-elegant"
                  >
                    <option value={CourseLevel.ALL_LEVELS}>Tous niveaux</option>
                    <option value={CourseLevel.BEGINNER}>Débutant</option>
                    <option value={CourseLevel.INTERMEDIATE}>Intermédiaire</option>
                    <option value={CourseLevel.ADVANCED}>Avancé</option>
                  </select>
                </div>
              </div>

              {/* Price */}
              <div>
                <div className="flex items-center mb-3">
                  <input
                    id="isFree"
                    type="checkbox"
                    checked={formData.isFree}
                    onChange={(e) => setFormData({ ...formData, isFree: e.target.checked, basePrice: e.target.checked ? 0 : formData.basePrice })}
                    className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-champagne-300 rounded"
                  />
                  <label htmlFor="isFree" className="ml-2 block text-sm text-pearl-700">
                    Cette formation est gratuite
                  </label>
                </div>

                {!formData.isFree && (
                  <div>
                    <label htmlFor="basePrice" className="block text-sm font-medium text-pearl-700 mb-2">
                      Prix (EUR) *
                    </label>
                    <input
                      id="basePrice"
                      type="number"
                      min="0"
                      step="0.01"
                      value={formData.basePrice}
                      onChange={(e) => setFormData({ ...formData, basePrice: parseFloat(e.target.value) })}
                      className="input-elegant"
                      required={!formData.isFree}
                      placeholder="49.99"
                    />
                    <p className="mt-1 text-sm text-pearl-500">
                      Prix de base en euros (sera converti automatiquement selon la localisation)
                    </p>
                  </div>
                )}
              </div>

              {/* Thumbnail URL */}
              <div>
                <label htmlFor="thumbnail" className="block text-sm font-medium text-pearl-700 mb-2">
                  URL de l'Image de Couverture
                </label>
                <input
                  id="thumbnail"
                  type="url"
                  value={formData.thumbnail}
                  onChange={(e) => setFormData({ ...formData, thumbnail: e.target.value })}
                  className="input-elegant"
                  placeholder="https://..."
                />
                <p className="mt-1 text-sm text-pearl-500">
                  Téléversez votre image sur un service d'hébergement et collez l'URL ici
                </p>
              </div>

              {/* Buttons */}
              <div className="flex gap-4 pt-4">
                <button
                  type="button"
                  onClick={() => router.back()}
                  className="btn-secondary flex-1"
                  disabled={isLoading}
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="btn-primary flex-1"
                  disabled={isLoading}
                >
                  {isLoading ? "Création..." : "Créer la Formation"}
                </button>
              </div>
            </div>
          </form>

          <div className="mt-6 card-elegant bg-champagne-50">
            <h3 className="font-semibold mb-2">📝 Prochaines étapes</h3>
            <p className="text-sm text-pearl-600">
              Après la création, vous pourrez ajouter des modules, des leçons vidéo, des quiz et d'autres contenus à votre formation.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
