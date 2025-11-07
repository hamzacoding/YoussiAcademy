import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import MessagesList from "@/components/MessagesList";

export default async function MessagesPage() {
  const session = await getServerSession(authOptions);

  if (!session?.user) {
    redirect("/auth/signin");
  }

  // Get all messages (sent and received)
  const messages = await prisma.message.findMany({
    where: {
      OR: [
        { senderId: session.user.id },
        { recipientId: session.user.id },
      ],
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
    orderBy: {
      createdAt: "desc",
    },
  });

  const unreadCount = messages.filter(
    (m) => m.recipientId === session.user.id && !m.isRead
  ).length;

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4 max-w-6xl">
        <div className="mb-8 flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-serif font-bold text-pearl-900 mb-2">
              Messages
            </h1>
            <p className="text-pearl-600">
              {unreadCount > 0 && (
                <span className="text-rose-600 font-medium">
                  {unreadCount} message{unreadCount > 1 ? "s" : ""} non lu
                  {unreadCount > 1 ? "s" : ""}
                </span>
              )}
              {unreadCount === 0 && "Tous vos messages"}
            </p>
          </div>
        </div>

        <MessagesList messages={messages} currentUserId={session.user.id} />
      </div>
    </div>
  );
}
