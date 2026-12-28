"use client";

import { useState, useEffect } from "react";
import { ConversationsType, MessageType, useSocket } from "@/context/WsSocket";
import { useUserContext } from "@/context/MyState";
import { ChatMessages, ChatSidebar } from "@/components";

export default function PureWSChat() {
  const { user } = useUserContext();

  const { dataHeader, conversations, setConversations, setAllOnline, socket } =
    useSocket();

  const [isTyping, setIsTyping] = useState<Record<string, boolean>>({});

  const [AllMessages, setAllMessages] = useState<Record<string, MessageType[]>>(
    {},
  );

  useEffect(() => {
    if (
      !socket ||
      socket.readyState !== WebSocket.OPEN ||
      !user?.id ||
      !conversations?.length
    ) {
      return;
    }

    socket.send(
      JSON.stringify({
        type: "init_conversations",
        payload: conversations.map((c) => ({
          conversationId: c.id,
          receiverId: user.id === c.senderId ? c.receiverId : c.senderId,
        })),
      }),
    );
  }, [conversations, socket, user?.id]);

  useEffect(() => {
    if (!socket) return;

    const handleMessage = (event: MessageEvent) => {
      try {
        const data = JSON.parse(event?.data);

        switch (data.type) {
          case "AllPresence": {
            const targetId = data.payload.receiverId;
            const isOnline = data.payload.isOnline;

            if (data.payload.senderId === user?.id) {
              setAllOnline((prevSet: Set<string>) => {
                const newSet = new Set(prevSet);

                if (isOnline) newSet.add(targetId);
                else newSet.delete(targetId);
                return newSet;
              });
            }

            break;
          }

          case "presence": {
            const targetId = data.payload.senderId;
            const isOnline = data.payload.isOnline;

            if (data.payload.receiverId === user?.id) {
              setAllOnline((prevSet: Set<string>) => {
                const newSet = new Set(prevSet);
                if (isOnline) newSet.add(targetId);
                else newSet.delete(targetId);
                return newSet;
              });
            }

            break;
          }

          case "new_message": {
            const { conversationId } = data.payload;

            setAllMessages((prev) => ({
              ...prev,
              [conversationId]: [...(prev[conversationId] || []), data.payload],
            }));

            setConversations((prev: ConversationsType[]) => {
              const updated = prev.map((conv) => {
                if (conv.id !== conversationId) return conv;

                return {
                  ...conv,
                  lastMessage: data.payload.content,
                  lastMessageAt: new Date().toISOString(),
                };
              });

              return updated.sort(
                (a, b) =>
                  new Date(b.lastMessage).getTime() -
                  new Date(a.lastMessage).getTime(),
              );
            });

            break;
          }

          case "typing": {
            const {
              receiverId,
              conversationId,
              isTyping: typing,
            } = data.payload;

            if (!receiverId || !conversationId) break;

            setIsTyping((prev) => ({
              ...prev,
              [receiverId]: typing,
            }));

            break;
          }
        }
      } catch (error) {
        console.error("WebSocket message error:", error);
      }
    };

    socket.addEventListener("message", handleMessage);

    return () => {
      socket.removeEventListener("message", handleMessage);
    };
  }, [socket, user?.id, setAllOnline, setConversations]);

  return (
    <div
      className="no-scrollbar flex min-h-screen bg-black p-0 md:p-8 my-10 font-sans text-white"
      // dir="rtl"
    >
      <div
        className={`h-full min-h-0 w-full shrink-0 overflow-hidden border-l border-white/10 bg-black md:w-87.5 lg:w-100 ${
          dataHeader ? "hidden md:flex md:flex-col" : "flex flex-col"
        }`}
      >
        <ChatSidebar isTyping={isTyping} />
      </div>

      <div
        className={`flex-1 flex flex-col bg-black ${
          !dataHeader ? "hidden md:flex" : "flex"
        }`}
      >
        {!dataHeader ? (
          <div className="flex-1 flex flex-col items-center justify-center text-zinc-400 gap-4">
            <div className="w-20 h-20 bg-zinc-900 rounded-full flex items-center justify-center border border-white/10">
              <svg
                className="w-10 h-10 text-zinc-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="1.5"
                  d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
                />
              </svg>
            </div>

            <p className="text-lg font-medium text-zinc-300">
              اختر محادثة لبدء المراسلة
            </p>
          </div>
        ) : (
          <div className="flex-1 flex flex-col relative h-full bg-black">
            <ChatMessages
              setAllMessages={setAllMessages}
              isTyping={isTyping}
              AllMessages={AllMessages}
            />
          </div>
        )}
      </div>
    </div>
  );
}
