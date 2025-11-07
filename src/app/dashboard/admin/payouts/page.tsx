import { requireAdmin } from "@/lib/auth-utils";
import { prisma } from "@/lib/prisma";
import { formatPrice } from "@/lib/utils";
import PayoutActions from "@/components/PayoutActions";

export default async function AdminPayoutsPage() {
  await requireAdmin();

  // Get all payouts
  const payouts = await prisma.payout.findMany({
    include: {
      instructor: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  const pendingPayouts = payouts.filter((p) => p.status === "PENDING");
  const processingPayouts = payouts.filter((p) => p.status === "PROCESSING");
  const completedPayouts = payouts.filter((p) => p.status === "COMPLETED");

  const totalPending = pendingPayouts.reduce((acc, p) => acc + Number(p.amount), 0);
  const totalProcessing = processingPayouts.reduce((acc, p) => acc + Number(p.amount), 0);
  const totalCompleted = completedPayouts.reduce((acc, p) => acc + Number(p.amount), 0);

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
      <div className="container mx-auto px-4">
        <div className="mb-8">
          <h1 className="text-3xl font-serif font-bold text-pearl-900 mb-2">
            Gestion des Retraits
          </h1>
          <p className="text-pearl-600">Gérez les demandes de retrait des formateurs</p>
        </div>

        {/* Stats */}
        <div className="grid md:grid-cols-4 gap-6 mb-8">
          <div className="card-elegant">
            <p className="text-sm text-pearl-600 mb-1">En attente de traitement</p>
            <p className="text-3xl font-bold text-yellow-600">{pendingPayouts.length}</p>
            <p className="text-sm text-pearl-500 mt-1">
              {formatPrice(totalPending, "EUR")}
            </p>
          </div>
          <div className="card-elegant">
            <p className="text-sm text-pearl-600 mb-1">En cours</p>
            <p className="text-3xl font-bold text-blue-600">{processingPayouts.length}</p>
            <p className="text-sm text-pearl-500 mt-1">
              {formatPrice(totalProcessing, "EUR")}
            </p>
          </div>
          <div className="card-elegant">
            <p className="text-sm text-pearl-600 mb-1">Complétés</p>
            <p className="text-3xl font-bold text-green-600">{completedPayouts.length}</p>
            <p className="text-sm text-pearl-500 mt-1">
              {formatPrice(totalCompleted, "EUR")}
            </p>
          </div>
          <div className="card-elegant">
            <p className="text-sm text-pearl-600 mb-1">Total demandes</p>
            <p className="text-3xl font-bold text-primary-600">{payouts.length}</p>
          </div>
        </div>

        {/* Pending Payouts */}
        {pendingPayouts.length > 0 && (
          <div className="card-elegant mb-8">
            <h2 className="text-2xl font-serif font-bold mb-4 flex items-center gap-2">
              <span className="w-3 h-3 bg-yellow-500 rounded-full animate-pulse"></span>
              Demandes en attente ({pendingPayouts.length})
            </h2>

            <div className="space-y-4">
              {pendingPayouts.map((payout) => (
                <div
                  key={payout.id}
                  className="p-4 border-2 border-yellow-200 rounded-lg bg-yellow-50"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h3 className="font-semibold text-lg text-pearl-900">
                        {payout.instructor.name}
                      </h3>
                      <p className="text-sm text-pearl-600">{payout.instructor.email}</p>
                      <p className="text-xs text-pearl-500 mt-1">
                        Demandé le {new Date(payout.createdAt).toLocaleDateString("fr-FR", {
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold text-primary-600">
                        {formatPrice(Number(payout.amount), payout.currency)}
                      </p>
                    </div>
                  </div>

                  {payout.bankAccount && (
                    <div className="mb-3 p-2 bg-white rounded border border-champagne-200">
                      <p className="text-xs text-pearl-500 mb-1">RIB/IBAN :</p>
                      <p className="text-sm font-mono text-pearl-900">{payout.bankAccount}</p>
                    </div>
                  )}

                  <PayoutActions payoutId={payout.id} />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* All Payouts Table */}
        <div className="card-elegant">
          <h2 className="text-2xl font-serif font-bold mb-4">
            Tous les retraits ({payouts.length})
          </h2>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-champagne-200">
                  <th className="text-left py-3 px-4 font-semibold text-pearl-700">
                    Formateur
                  </th>
                  <th className="text-left py-3 px-4 font-semibold text-pearl-700">
                    Montant
                  </th>
                  <th className="text-left py-3 px-4 font-semibold text-pearl-700">
                    Statut
                  </th>
                  <th className="text-left py-3 px-4 font-semibold text-pearl-700">
                    Date demande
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
                    <td className="py-3 px-4">
                      <div className="font-medium text-pearl-900">
                        {payout.instructor.name}
                      </div>
                      <div className="text-sm text-pearl-600">
                        {payout.instructor.email}
                      </div>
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
                      {new Date(payout.createdAt).toLocaleDateString("fr-FR")}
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
        </div>
      </div>
    </div>
  );
}
