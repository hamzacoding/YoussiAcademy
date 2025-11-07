"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function CourseValidationActions({ courseId }: { courseId: string }) {
  const router = useRouter();
  const [isApproving, setIsApproving] = useState(false);
  const [isRejecting, setIsRejecting] = useState(false);

  const handleApprove = async () => {
    if (!confirm("Êtes-vous sûr de vouloir approuver cette formation ?")) return;

    setIsApproving(true);

    try {
      const response = await fetch(`/api/courses/${courseId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "PUBLISHED", publishedAt: new Date() }),
      });

      if (response.ok) {
        router.refresh();
      } else {
        alert("Erreur lors de l'approbation");
      }
    } catch (error) {
      alert("Erreur lors de l'approbation");
    } finally {
      setIsApproving(false);
    }
  };

  const handleReject = async () => {
    const reason = prompt("Raison du rejet (sera envoyée au formateur) :");
    if (!reason) return;

    setIsRejecting(true);

    try {
      const response = await fetch(`/api/courses/${courseId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "DRAFT" }),
      });

      if (response.ok) {
        // TODO: Send email to instructor with rejection reason
        router.refresh();
      } else {
        alert("Erreur lors du rejet");
      }
    } catch (error) {
      alert("Erreur lors du rejet");
    } finally {
      setIsRejecting(false);
    }
  };

  return (
    <div className="flex gap-2">
      <button
        onClick={handleApprove}
        disabled={isApproving}
        className="btn-primary text-sm disabled:opacity-50"
      >
        {isApproving ? "Approbation..." : "✓ Approuver"}
      </button>
      <button
        onClick={handleReject}
        disabled={isRejecting}
        className="text-sm px-4 py-2 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition-colors disabled:opacity-50"
      >
        {isRejecting ? "Rejet..." : "✕ Rejeter"}
      </button>
    </div>
  );
}
