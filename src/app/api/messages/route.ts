import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { sendNewMessageNotification } from "@/lib/email";

// GET /api/messages - Get user's messages
export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user) {
      return NextResponse.json({ error: "Non authentifié" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const filter = searchParams.get("filter"); // "sent" | "received" | "all"

    let where: any = {};

    if (filter === "sent") {
      where.senderId = session.user.id;
    } else if (filter === "received") {
      where.recipientId = session.user.id;
    } else {
      // All messages (sent or received)
      where = {
        OR: [
          { senderId: session.user.id },
          { recipientId: session.user.id },
        ],
      };
    }

    const messages = await prisma.message.findMany({
      where,
      include: {
        sender: {
          select: {
            id: true,
            name: true,
            email: true,
            image: true,
          },
        },
        recipient: {
          select: {
            id: true,
            name: true,
            email: true,
            image: true,
          },
        },
        course: {
          select: {
            id: true,
            title: true,
            slug: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return NextResponse.json(messages);
  } catch (error) {
    console.error("Error fetching messages:", error);
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
  }
}

// POST /api/messages - Send a message
export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user) {
      return NextResponse.json({ error: "Non authentifié" }, { status: 401 });
    }

    const body = await req.json();
    const { recipientId, subject, content, courseId } = body;

    if (!recipientId || !subject || !content) {
      return NextResponse.json(
        { error: "Destinataire, sujet et message requis" },
        { status: 400 }
      );
    }

    // Verify recipient exists
    const recipient = await prisma.user.findUnique({
      where: { id: recipientId },
    });

    if (!recipient) {
      return NextResponse.json({ error: "Destinataire introuvable" }, { status: 404 });
    }

    // If courseId is provided, verify it exists
    if (courseId) {
      const course = await prisma.course.findUnique({
        where: { id: courseId },
      });

      if (!course) {
        return NextResponse.json({ error: "Formation introuvable" }, { status: 404 });
      }
    }

    const message = await prisma.message.create({
      data: {
        senderId: session.user.id,
        recipientId,
        subject,
        content,
        courseId: courseId || null,
      },
      include: {
        sender: {
          select: {
            id: true,
            name: true,
            email: true,
            image: true,
          },
        },
        recipient: {
          select: {
            id: true,
            name: true,
            email: true,
            image: true,
          },
        },
        course: {
          select: {
            id: true,
            title: true,
            slug: true,
          },
        },
      },
    });

    // Send email notification to recipient
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || process.env.NEXTAUTH_URL || "http://localhost:3000";
    const messageUrl = `${appUrl}/dashboard/messages`;

    if (recipient.email) {
      sendNewMessageNotification({
        recipientEmail: recipient.email,
        recipientName: recipient.name || recipient.email,
        senderName: message.sender.name || message.sender.email || "Un utilisateur",
        subject,
        messagePreview: content.substring(0, 200) + (content.length > 200 ? "..." : ""),
        messageUrl,
      }).catch(error => {
        console.error("Failed to send email notification:", error);
        // Don't fail the request if email fails
      });
    }

    return NextResponse.json(message, { status: 201 });
  } catch (error) {
    console.error("Error sending message:", error);
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
  }
}
