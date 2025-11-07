"use client";

import { useState, useEffect } from "react";

interface MessageComposerProps {
  onSuccess?: () => void;
  recipientId?: string;
  courseId?: string;
}

export default function MessageComposer({
  onSuccess,
  recipientId: initialRecipientId,
  courseId: initialCourseId,
}: MessageComposerProps) {
  const [recipientId, setRecipientId] = useState(initialRecipientId || "");
  const [recipientEmail, setRecipientEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [content, setContent] = useState("");
  const [courseId, setCourseId] = useState(initialCourseId || "");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [users, setUsers] = useState<any[]>([]);
  const [courses, setCourses] = useState<any[]>([]);

  // Fetch users and courses for selection
  useEffect(() => {
    if (!initialRecipientId) {
      // Only fetch if recipient is not pre-selected
      fetchUsers();
    }
    fetchCourses();
  }, [initialRecipientId]);

  const fetchUsers = async () => {
    try {
      const response = await fetch("/api/users");
      if (response.ok) {
        const data = await response.json();
        setUsers(data);
      }
    } catch (error) {
      console.error("Error fetching users:", error);
    }
  };

  const fetchCourses = async () => {
    try {
      const response = await fetch("/api/courses");
      if (response.ok) {
        const data = await response.json();
        setCourses(data);
      }
    } catch (error) {
      console.error("Error fetching courses:", error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!recipientId && !recipientEmail) {
      setError("Veuillez sélectionner un destinataire");
      return;
    }

    if (!subject.trim() || !content.trim()) {
      setError("Sujet et message sont requis");
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch("/api/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          recipientId: recipientId,
          subject: subject.trim(),
          content: content.trim(),
          courseId: courseId || null,
        }),
      });

      if (response.ok) {
        setSubject("");
        setContent("");
        setRecipientId("");
        setRecipientEmail("");
        setCourseId("");
        if (onSuccess) onSuccess();
      } else {
        const data = await response.json();
        setError(data.error || "Erreur lors de l'envoi du message");
      }
    } catch (err) {
      setError("Erreur lors de l'envoi du message");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div className="p-3 bg-red-50 text-red-700 rounded-lg text-sm">
          {error}
        </div>
      )}

      {!initialRecipientId && (
        <div>
          <label className="block text-sm font-medium text-pearl-700 mb-2">
            Destinataire
          </label>
          <input
            type="text"
            value={recipientEmail}
            onChange={(e) => setRecipientEmail(e.target.value)}
            onBlur={() => {
              // Find user by email
              const user = users.find((u) => u.email === recipientEmail);
              if (user) {
                setRecipientId(user.id);
              }
            }}
            placeholder="Email du destinataire"
            className="input-elegant"
            disabled={isSubmitting}
            list="users-list"
          />
          <datalist id="users-list">
            {users.map((user) => (
              <option key={user.id} value={user.email}>
                {user.name}
              </option>
            ))}
          </datalist>
        </div>
      )}

      {!initialCourseId && courses.length > 0 && (
        <div>
          <label className="block text-sm font-medium text-pearl-700 mb-2">
            Formation (optionnel)
          </label>
          <select
            value={courseId}
            onChange={(e) => setCourseId(e.target.value)}
            className="input-elegant"
            disabled={isSubmitting}
          >
            <option value="">Aucune formation</option>
            {courses.map((course) => (
              <option key={course.id} value={course.id}>
                {course.title}
              </option>
            ))}
          </select>
        </div>
      )}

      <div>
        <label className="block text-sm font-medium text-pearl-700 mb-2">
          Sujet
        </label>
        <input
          type="text"
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          placeholder="Sujet du message"
          className="input-elegant"
          disabled={isSubmitting}
          required
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-pearl-700 mb-2">
          Message
        </label>
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Votre message..."
          className="input-elegant"
          rows={8}
          disabled={isSubmitting}
          required
        />
      </div>

      <button
        type="submit"
        disabled={isSubmitting || !subject || !content || (!recipientId && !recipientEmail)}
        className="btn-primary disabled:opacity-50"
      >
        {isSubmitting ? "Envoi en cours..." : "Envoyer"}
      </button>
    </form>
  );
}
