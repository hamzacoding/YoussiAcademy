"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function PayoutActions({ payoutId }: { payoutId: string }) {
  const router = useRouter();
  const [isProcessing, setIsProcessing] = useState(false);
  const [isCompleting, setIsCompleting] = useState(false);
  const [isFailing, setIsFailing] = useState(false);

  const handleUpdateStatus = async (status: string) => {
    const confirmMessage =
      status === "PROCESSING"
        ? "Marquer ce retrait comme en cours de traitement ?"
        : status === "COMPLETED"
        ? "Confirmer que ce retrait a été complété ?"
        : "Marquer ce retrait comme échoué ?";

    if (!confirm(confirmMessage)) return;

    const setter =
      status === "PROCESSING"
        ? setIsProcessing
        : status === "COMPLETED"
        ? setIsCompleting
        : setIsFailing;

    setter(true);

    try {
      const response = await fetch(`/api/payouts/${payoutId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });

      if (response.ok) {
        router.refresh();
      } else {
        alert("Erreur lors de la mise à jour");
      }
    } catch (error) {
      alert("Erreur lors de la mise à jour");
    } finally {
      setter(false);
    }
  };

  return (
    <div className="flex gap-2">
      <button
        onClick={() => handleUpdateStatus("PROCESSING")}
        disabled={isProcessing}
        className="text-sm px-4 py-2 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition-colors disabled:opacity-50"
      >
        {isProcessing ? "En cours..." : "🔄 Traiter"}
      </button>
      <button
        onClick={() => handleUpdateStatus("COMPLETED")}
        disabled={isCompleting}
        className="btn-primary text-sm disabled:opacity-50"
      >
        {isCompleting ? "Validation..." : "✓ Complété"}
      </button>
      <button
        onClick={() => handleUpdateStatus("FAILED")}
        disabled={isFailing}
        className="text-sm px-4 py-2 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition-colors disabled:opacity-50"
      >
        {isFailing ? "En cours..." : "✕ Échoué"}
      </button>
    </div>
  );
}
