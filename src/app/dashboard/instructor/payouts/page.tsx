import { requireInstructor } from "@/lib/auth-utils";
import { prisma } from "@/lib/prisma";
import { formatPrice } from "@/lib/utils";
import PayoutRequestForm from "@/components/PayoutRequestForm";

export default async function InstructorPayoutsPage() {
  const user = await requireInstructor();

  // Calculate available balance
  const payments = await prisma.payment.findMany({
    where: {
      status: "COMPLETED",
      courseId: {
        in: (
          await prisma.course.findMany({
            where: { instructorId: user.id },
            select: { id: true },
          })
        ).map((c) => c.id),
      },
    },
  });

  const totalRevenue = payments.reduce((acc, payment) => acc + Number(payment.amount), 0);

  // Get payouts
  const payouts = await prisma.payout.findMany({
    where: { instructorId: user.id },
    orderBy: { createdAt: "desc" },
  });

  const completedPayouts = payouts.filter((p) => p.status === "COMPLETED");
  const totalPaidOut = completedPayouts.reduce((acc, payout) => acc + Number(payout.amount), 0);

  const pendingPayouts = payouts.filter((p) => p.status === "PENDING" || p.status === "PROCESSING");
  const totalPending = pendingPayouts.reduce((acc, payout) => acc + Number(payout.amount), 0);

  const availableBalance = totalRevenue - totalPaidOut - totalPending;

  const statusLabels: Record<string, string> = {
    PENDING: "En attente",
    PROCESSING: "En cours",
    COMPLETED: "Complété",
    FAILED: "Échoué",
  };

  const statusColors: Record<string, string> = {
    PENDING: "bg-yellow-100 text-yellow-700",
    PROCESSING: "bg-blue-100 text-blue-700",
    COMPLETED: "bg-green-100 text-green-700",
    FAILED: "bg-red-100 text-red-700",
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4 max-w-6xl">
        <div className="mb-8">
          <h1 className="text-3xl font-serif font-bold text-pearl-900 mb-2">
            Mes Retraits
          </h1>
          <p className="text-pearl-600">Gérez vos retraits de revenus</p>
        </div>

        {/* Balance Stats */}
        <div className="grid md:grid-cols-4 gap-6 mb-8">
          <div className="card-elegant">
            <p className="text-sm text-pearl-600 mb-1">Revenu total</p>
            <p className="text-3xl font-bold text-primary-600">
              {formatPrice(totalRevenue, "EUR")}
            </p>
          </div>
          <div className="card-elegant">
            <p className="text-sm text-pearl-600 mb-1">Solde disponible</p>
            <p className="text-3xl font-bold text-green-600">
              {formatPrice(availableBalance, "EUR")}
            </p>
          </div>
          <div className="card-elegant">
            <p className="text-sm text-pearl-600 mb-1">En attente</p>
            <p className="text-3xl font-bold text-yellow-600">
              {formatPrice(totalPending, "EUR")}
            </p>
          </div>
          <div className="card-elegant">
            <p className="text-sm text-pearl-600 mb-1">Reçu</p>
            <p className="text-3xl font-bold text-gray-600">
              {formatPrice(totalPaidOut, "EUR")}
            </p>
          </div>
        </div>

        {/* Payout Request Form */}
        {availableBalance > 0 && (
          <div className="card-elegant mb-8">
            <h2 className="text-xl font-serif font-bold mb-4">
              Demander un retrait
            </h2>
            <PayoutRequestForm maxAmount={availableBalance} />
          </div>
        )}

        {/* Payout History */}
        <div className="card-elegant">
          <h2 className="text-xl font-serif font-bold mb-4">
            Historique des retraits ({payouts.length})
          </h2>

          {payouts.length === 0 ? (
            <div className="text-center py-12 text-pearl-600">
              <p>Aucun retrait pour le moment</p>
              {availableBalance > 0 && (
                <p className="text-sm mt-2">
                  Vous avez {formatPrice(availableBalance, "EUR")} disponible
                </p>
              )}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-champagne-200">
                    <th className="text-left py-3 px-4 font-semibold text-pearl-700">
                      Date
                    </th>
                    <th className="text-left py-3 px-4 font-semibold text-pearl-700">
                      Montant
                    </th>
                    <th className="text-left py-3 px-4 font-semibold text-pearl-700">
                      Statut
                    </th>
                    <th className="text-left py-3 px-4 font-semibold text-pearl-700">
                      Traité le
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {payouts.map((payout) => (
                    <tr
                      key={payout.id}
                      className="border-b border-champagne-100 hover:bg-champagne-50"
                    >
                      <td className="py-3 px-4 text-sm text-pearl-700">
                        {new Date(payout.createdAt).toLocaleDateString("fr-FR", {
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                        })}
                      </td>
                      <td className="py-3 px-4 font-medium text-pearl-900">
                        {formatPrice(Number(payout.amount), payout.currency)}
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`text-xs px-2 py-1 rounded-full ${
                            statusColors[payout.status]
                          }`}
                        >
                          {statusLabels[payout.status]}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-sm text-pearl-600">
                        {payout.processedAt
                          ? new Date(payout.processedAt).toLocaleDateString("fr-FR")
                          : "-"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Info Box */}
        <div className="mt-8 card-elegant bg-blue-50">
          <h4 className="font-semibold mb-2 text-blue-900">ℹ️ Informations</h4>
          <ul className="text-sm text-blue-800 space-y-1 list-disc list-inside">
            <li>Le solde disponible représente vos revenus non encore retirés</li>
            <li>Les demandes de retrait sont traitées sous 3-5 jours ouvrables</li>
            <li>Montant minimum de retrait : 50€</li>
            <li>Les virements sont effectués vers votre compte bancaire</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
