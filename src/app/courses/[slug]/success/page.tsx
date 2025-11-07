import Link from "next/link";
import { requireAuth } from "@/lib/auth-utils";

export default async function PaymentSuccessPage({
  params,
  searchParams,
}: {
  params: { slug: string };
  searchParams: { session_id?: string };
}) {
  await requireAuth();

  return (
    <div className="min-h-screen section-gradient flex items-center justify-center px-4">
      <div className="max-w-md w-full card-elegant text-center">
        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <svg
            className="w-10 h-10 text-green-600"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M5 13l4 4L19 7"
            />
          </svg>
        </div>

        <h1 className="text-3xl font-serif font-bold text-pearl-900 mb-4">
          Paiement Réussi !
        </h1>

        <p className="text-pearl-600 mb-6">
          Félicitations ! Vous êtes maintenant inscrit à cette formation. Vous pouvez commencer
          votre apprentissage immédiatement.
        </p>

        <div className="space-y-3">
          <Link href={`/learn/${params.slug}`} className="btn-primary w-full block">
            Commencer la formation
          </Link>

          <Link
            href="/dashboard/student"
            className="btn-secondary w-full block"
          >
            Voir mes formations
          </Link>
        </div>

        <p className="mt-6 text-sm text-pearl-500">
          Un email de confirmation a été envoyé à votre adresse.
        </p>
      </div>
    </div>
  );
}
