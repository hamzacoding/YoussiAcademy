import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// GET /api/payouts - Get instructor's payouts
export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user) {
      return NextResponse.json({ error: "Non authentifié" }, { status: 401 });
    }

    // Check if user is instructor or admin
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { roles: true },
    });

    if (!user?.roles.includes("INSTRUCTOR") && !user?.roles.includes("ADMIN")) {
      return NextResponse.json({ error: "Non autorisé" }, { status: 403 });
    }

    // If admin, get all payouts, otherwise just instructor's own
    const payouts = await prisma.payout.findMany({
      where: user.roles.includes("ADMIN") ? {} : { instructorId: session.user.id },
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

    return NextResponse.json(payouts);
  } catch (error) {
    console.error("Error fetching payouts:", error);
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
  }
}

// POST /api/payouts - Create payout request
export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user) {
      return NextResponse.json({ error: "Non authentifié" }, { status: 401 });
    }

    // Check if user is instructor
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { roles: true },
    });

    if (!user?.roles.includes("INSTRUCTOR")) {
      return NextResponse.json({ error: "Accès réservé aux formateurs" }, { status: 403 });
    }

    const body = await req.json();
    const { amount, bankAccount } = body;

    if (!amount || amount <= 0) {
      return NextResponse.json({ error: "Montant invalide" }, { status: 400 });
    }

    // Calculate available balance
    const payments = await prisma.payment.findMany({
      where: {
        status: "COMPLETED",
        courseId: {
          in: (
            await prisma.course.findMany({
              where: { instructorId: session.user.id },
              select: { id: true },
            })
          ).map((c) => c.id),
        },
      },
    });

    const totalRevenue = payments.reduce((acc, payment) => acc + Number(payment.amount), 0);

    // Get total already paid out
    const completedPayouts = await prisma.payout.findMany({
      where: {
        instructorId: session.user.id,
        status: "COMPLETED",
      },
    });

    const totalPaidOut = completedPayouts.reduce((acc, payout) => acc + Number(payout.amount), 0);

    // Get pending payouts
    const pendingPayouts = await prisma.payout.findMany({
      where: {
        instructorId: session.user.id,
        status: {
          in: ["PENDING", "PROCESSING"],
        },
      },
    });

    const totalPending = pendingPayouts.reduce((acc, payout) => acc + Number(payout.amount), 0);

    const availableBalance = totalRevenue - totalPaidOut - totalPending;

    if (amount > availableBalance) {
      return NextResponse.json(
        { error: `Solde insuffisant. Disponible: ${availableBalance.toFixed(2)}€` },
        { status: 400 }
      );
    }

    // Create payout request
    const payout = await prisma.payout.create({
      data: {
        instructorId: session.user.id,
        amount,
        currency: "EUR",
        bankAccount: bankAccount || null,
        status: "PENDING",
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

    return NextResponse.json(payout, { status: 201 });
  } catch (error) {
    console.error("Error creating payout:", error);
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
  }
}
