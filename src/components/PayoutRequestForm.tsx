"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function PayoutRequestForm({ maxAmount }: { maxAmount: number }) {
  const router = useRouter();
  const [amount, setAmount] = useState("");
  const [bankAccount, setBankAccount] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    const amountNum = parseFloat(amount);

    if (!amountNum || amountNum <= 0) {
      setError("Montant invalide");
      return;
    }

    if (amountNum < 50) {
      setError("Le montant minimum de retrait est de 50€");
      return;
    }

    if (amountNum > maxAmount) {
      setError(`Le montant ne peut pas dépasser ${maxAmount.toFixed(2)}€`);
      return;
    }

    if (!bankAccount.trim()) {
      setError("Veuillez renseigner votre RIB/IBAN");
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch("/api/payouts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount: amountNum,
          bankAccount: bankAccount.trim(),
        }),
      });

      if (response.ok) {
        setAmount("");
        setBankAccount("");
        router.refresh();
      } else {
        const data = await response.json();
        setError(data.error || "Erreur lors de la création de la demande");
      }
    } catch (err) {
      setError("Erreur lors de la création de la demande");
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

      <div>
        <label className="block text-sm font-medium text-pearl-700 mb-2">
          Montant à retirer (EUR)
        </label>
        <input
          type="number"
          step="0.01"
          min="50"
          max={maxAmount}
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          placeholder={`Maximum: ${maxAmount.toFixed(2)}€`}
          className="input-elegant"
          disabled={isSubmitting}
        />
        <p className="text-xs text-pearl-500 mt-1">
          Montant minimum : 50€ - Maximum disponible : {maxAmount.toFixed(2)}€
        </p>
      </div>

      <div>
        <label className="block text-sm font-medium text-pearl-700 mb-2">
          RIB/IBAN
        </label>
        <input
          type="text"
          value={bankAccount}
          onChange={(e) => setBankAccount(e.target.value)}
          placeholder="FR76 XXXX XXXX XXXX XXXX XXXX XXX"
          className="input-elegant"
          disabled={isSubmitting}
        />
        <p className="text-xs text-pearl-500 mt-1">
          Votre RIB ou IBAN pour recevoir le virement
        </p>
      </div>

      <button
        type="submit"
        disabled={isSubmitting || !amount || !bankAccount}
        className="btn-primary disabled:opacity-50"
      >
        {isSubmitting ? "Envoi en cours..." : "Demander le retrait"}
      </button>
    </form>
  );
}
