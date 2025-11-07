import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { sendPayoutStatusNotification } from "@/lib/email";

// PATCH /api/payouts/[id] - Update payout status (admin only)
export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user) {
      return NextResponse.json({ error: "Non authentifié" }, { status: 401 });
    }

    // Check if user is admin
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { roles: true },
    });

    if (!user?.roles.includes("ADMIN")) {
      return NextResponse.json({ error: "Accès réservé aux administrateurs" }, { status: 403 });
    }

    const body = await req.json();
    const { status } = body;

    if (!["PROCESSING", "COMPLETED", "FAILED"].includes(status)) {
      return NextResponse.json({ error: "Statut invalide" }, { status: 400 });
    }

    const payout = await prisma.payout.update({
      where: { id: params.id },
      data: {
        status,
        processedAt: status === "COMPLETED" ? new Date() : null,
      },
      include: {
        instructor: {
          select: {
            name: true,
            email: true,
          },
        },
      },
    });

    // Send email notification to instructor
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || process.env.NEXTAUTH_URL || "http://localhost:3000";
    const payoutUrl = `${appUrl}/dashboard/instructor/payouts`;

    if (payout.instructor.email) {
      sendPayoutStatusNotification({
        instructorEmail: payout.instructor.email,
        instructorName: payout.instructor.name || payout.instructor.email,
        amount: Number(payout.amount),
        currency: payout.currency,
        status: status as "PROCESSING" | "COMPLETED" | "FAILED",
        payoutUrl,
      }).catch(error => {
        console.error("Failed to send payout email notification:", error);
      });
    }

    return NextResponse.json(payout);
  } catch (error) {
    console.error("Error updating payout:", error);
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
  }
}
