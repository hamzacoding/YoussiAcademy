"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

interface CourseEnrollButtonProps {
  courseId: string;
  courseSlug: string;
  isFree: boolean;
  isEnrolled: boolean;
  isAuthenticated: boolean;
}

export default function CourseEnrollButton({
  courseId,
  courseSlug,
  isFree,
  isEnrolled,
  isAuthenticated,
}: CourseEnrollButtonProps) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const handleEnroll = async () => {
    if (!isAuthenticated) {
      router.push(`/auth/signin?callbackUrl=/courses/${courseSlug}`);
      return;
    }

    setIsLoading(true);
    setError("");

    try {
      if (isFree) {
        // Free course - direct enrollment
        const response = await fetch("/api/enrollments", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ courseId }),
        });

        const data = await response.json();

        if (!response.ok) {
          setError(data.error || "Failed to enroll");
          setIsLoading(false);
          return;
        }

        // Redirect to course player
        router.push(`/learn/${courseSlug}`);
        router.refresh();
      } else {
        // Paid course - create Stripe checkout
        const response = await fetch("/api/checkout", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ courseId }),
        });

        const data = await response.json();

        if (!response.ok) {
          setError(data.error || "Failed to create checkout");
          setIsLoading(false);
          return;
        }

        // Redirect to Stripe checkout
        if (data.url) {
          window.location.href = data.url;
        }
      }
    } catch (error) {
      setError("An error occurred");
      setIsLoading(false);
    }
  };

  const handleStartLearning = () => {
    router.push(`/learn/${courseSlug}`);
  };

  if (isEnrolled) {
    return (
      <button onClick={handleStartLearning} className="btn-primary w-full">
        Continuer la formation
      </button>
    );
  }

  return (
    <div>
      {error && (
        <div className="mb-3 p-2 bg-red-50 border border-red-200 rounded text-red-700 text-sm">
          {error}
        </div>
      )}
      <button
        onClick={handleEnroll}
        disabled={isLoading}
        className="btn-primary w-full disabled:opacity-50"
      >
        {isLoading
          ? "Traitement..."
          : isFree
          ? "S'inscrire gratuitement"
          : "Acheter maintenant"}
      </button>
    </div>
  );
}
