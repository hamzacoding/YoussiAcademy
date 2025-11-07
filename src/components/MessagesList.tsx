"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import MessageComposer from "./MessageComposer";

interface User {
  id: string;
  name: string | null;
  email: string | null;
  image: string | null;
}

interface Course {
  id: string;
  title: string;
  slug: string;
}

interface Message {
  id: string;
  senderId: string;
  sender: User;
  recipientId: string;
  recipient: User;
  courseId: string | null;
  course: Course | null;
  subject: string;
  content: string;
  isRead: boolean;
  readAt: Date | null;
  createdAt: Date;
}

export default function MessagesList({
  messages,
  currentUserId,
}: {
  messages: Message[];
  currentUserId: string;
}) {
  const router = useRouter();
  const [filter, setFilter] = useState<"all" | "received" | "sent">("all");
  const [selectedMessage, setSelectedMessage] = useState<Message | null>(null);
  const [isComposing, setIsComposing] = useState(false);

  const filteredMessages = messages.filter((msg) => {
    if (filter === "received") return msg.recipientId === currentUserId;
    if (filter === "sent") return msg.senderId === currentUserId;
    return true;
  });

  const handleMarkAsRead = async (messageId: string) => {
    try {
      await fetch(`/api/messages/${messageId}`, {
        method: "PATCH",
      });
      router.refresh();
    } catch (error) {
      console.error("Error marking message as read:", error);
    }
  };

  const handleDelete = async (messageId: string) => {
    if (!confirm("Supprimer ce message ?")) return;

    try {
      const response = await fetch(`/api/messages/${messageId}`, {
        method: "DELETE",
      });

      if (response.ok) {
        setSelectedMessage(null);
        router.refresh();
      }
    } catch (error) {
      console.error("Error deleting message:", error);
    }
  };

  const handleSelectMessage = (message: Message) => {
    setSelectedMessage(message);
    if (message.recipientId === currentUserId && !message.isRead) {
      handleMarkAsRead(message.id);
    }
  };

  return (
    <div className="grid lg:grid-cols-3 gap-6">
      {/* Messages List */}
      <div className="lg:col-span-1">
        <div className="card-elegant">
          <div className="flex justify-between items-center mb-4">
            <h2 className="font-semibold text-lg">
              {filteredMessages.length} message{filteredMessages.length !== 1 ? "s" : ""}
            </h2>
            <button onClick={() => setIsComposing(true)} className="btn-primary text-sm">
              + Nouveau
            </button>
          </div>

          {/* Filter Tabs */}
          <div className="flex gap-2 mb-4 border-b border-champagne-200">
            <button
              onClick={() => setFilter("all")}
              className={`pb-2 px-3 text-sm transition-colors ${
                filter === "all"
                  ? "border-b-2 border-primary-600 text-primary-600 font-medium"
                  : "text-pearl-600 hover:text-pearl-900"
              }`}
            >
              Tous
            </button>
            <button
              onClick={() => setFilter("received")}
              className={`pb-2 px-3 text-sm transition-colors ${
                filter === "received"
                  ? "border-b-2 border-primary-600 text-primary-600 font-medium"
                  : "text-pearl-600 hover:text-pearl-900"
              }`}
            >
              Reçus
            </button>
            <button
              onClick={() => setFilter("sent")}
              className={`pb-2 px-3 text-sm transition-colors ${
                filter === "sent"
                  ? "border-b-2 border-primary-600 text-primary-600 font-medium"
                  : "text-pearl-600 hover:text-pearl-900"
              }`}
            >
              Envoyés
            </button>
          </div>

          {/* Messages */}
          <div className="space-y-2 max-h-[600px] overflow-y-auto">
            {filteredMessages.length === 0 ? (
              <div className="text-center py-8 text-pearl-600 text-sm">
                Aucun message
              </div>
            ) : (
              filteredMessages.map((message) => {
                const isReceived = message.recipientId === currentUserId;
                const otherUser = isReceived ? message.sender : message.recipient;

                return (
                  <div
                    key={message.id}
                    onClick={() => handleSelectMessage(message)}
                    className={`p-3 rounded-lg cursor-pointer transition-all ${
                      selectedMessage?.id === message.id
                        ? "bg-primary-50 border-2 border-primary-300"
                        : "bg-champagne-50 hover:bg-champagne-100 border border-champagne-200"
                    } ${isReceived && !message.isRead ? "font-semibold" : ""}`}
                  >
                    <div className="flex items-start justify-between mb-1">
                      <div className="flex items-center gap-2">
                        {isReceived && !message.isRead && (
                          <span className="w-2 h-2 bg-rose-500 rounded-full"></span>
                        )}
                        <span className="text-sm font-medium text-pearl-900">
                          {otherUser.name || otherUser.email}
                        </span>
                      </div>
                      <span className="text-xs text-pearl-500">
                        {new Date(message.createdAt).toLocaleDateString("fr-FR", {
                          month: "short",
                          day: "numeric",
                        })}
                      </span>
                    </div>
                    <p className="text-sm text-pearl-900 mb-1 truncate">
                      {message.subject}
                    </p>
                    {message.course && (
                      <p className="text-xs text-primary-600 truncate">
                        📚 {message.course.title}
                      </p>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* Message Detail or Composer */}
      <div className="lg:col-span-2">
        {isComposing ? (
          <div className="card-elegant">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-serif font-bold">Nouveau message</h2>
              <button
                onClick={() => setIsComposing(false)}
                className="text-pearl-600 hover:text-pearl-900"
              >
                ✕ Fermer
              </button>
            </div>
            <MessageComposer
              onSuccess={() => {
                setIsComposing(false);
                router.refresh();
              }}
            />
          </div>
        ) : selectedMessage ? (
          <div className="card-elegant">
            <div className="flex justify-between items-start mb-4">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <h2 className="text-xl font-serif font-bold">
                    {selectedMessage.subject}
                  </h2>
                  {selectedMessage.recipientId === currentUserId &&
                    !selectedMessage.isRead && (
                      <span className="text-xs px-2 py-1 bg-rose-100 text-rose-700 rounded-full">
                        Non lu
                      </span>
                    )}
                </div>
                {selectedMessage.course && (
                  <p className="text-sm text-primary-600 mb-2">
                    Formation : {selectedMessage.course.title}
                  </p>
                )}
                <div className="flex items-center gap-4 text-sm text-pearl-600">
                  <p>
                    {selectedMessage.senderId === currentUserId ? "À : " : "De : "}
                    <span className="font-medium text-pearl-900">
                      {selectedMessage.senderId === currentUserId
                        ? selectedMessage.recipient.name || selectedMessage.recipient.email
                        : selectedMessage.sender.name || selectedMessage.sender.email}
                    </span>
                  </p>
                  <p>
                    {new Date(selectedMessage.createdAt).toLocaleDateString("fr-FR", {
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </p>
                </div>
              </div>
              <button
                onClick={() => handleDelete(selectedMessage.id)}
                className="text-red-600 hover:text-red-700 text-sm"
              >
                🗑️ Supprimer
              </button>
            </div>

            <div className="border-t border-champagne-200 pt-4">
              <p className="text-pearl-900 whitespace-pre-wrap">
                {selectedMessage.content}
              </p>
            </div>

            {selectedMessage.senderId !== currentUserId && (
              <div className="border-t border-champagne-200 mt-6 pt-4">
                <button
                  onClick={() => {
                    setIsComposing(true);
                    setSelectedMessage(null);
                  }}
                  className="btn-primary"
                >
                  Répondre
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="card-elegant text-center py-12 text-pearl-600">
            <p>Sélectionnez un message pour le lire</p>
          </div>
        )}
      </div>
    </div>
  );
}
