"use client";
import { useEffect, useState } from "react";
import { ConversationsType, useSocket } from "@/context/WsSocket";
import { DataActions } from "@/actions/dataActions";
import { IoSearch } from "react-icons/io5";
import { formatDate } from "@/utils/helper";
import { LuMessageCircle } from "react-icons/lu";

export default function ChatSidebar({
  isTyping,
}: {
  isTyping: Record<string, boolean>;
}) {
  const {
    conversations,
    setConversations,
    setDataHeader,
    dataHeader,
    AllOnline,
    socket,
  } = useSocket();
  const [search, setSearch] = useState("");

  useEffect(() => {
    const handleGetContacts = async () => {
      const result = await DataActions("get", "conversations");
      console.log(0);
      if (!result.success) return;
      console.log(1);
      setConversations(result.data.data || []);
    };
    handleGetContacts();
  }, [setConversations]);

  const filteredConversations =
    conversations?.filter((user) =>
      user?.name?.toLowerCase().includes(search?.toLowerCase()),
    ) || [];

  return (
    <aside className="w-full h-full bg-black/95 border-r border-white/10 flex flex-col text-white select-none">
      {/* Header & Search */}
      <div className="p-5 pb-4 border-b border-white/6 bg-linear-to-b from-zinc-950/90 to-black/60 backdrop-blur-md">
        <div className="flex justify-between items-center mb-5">
          <div className="flex items-center gap-2.5">
            <h1 className="text-xl font-extrabold bg-linear-to-r from-white via-zinc-200 to-zinc-400 bg-clip-text text-transparent tracking-tight">
              Messages
            </h1>
            {conversations?.length > 0 && (
              <span className="px-2 py-0.5 text-[11px] font-semibold rounded-full bg-white/[0.07] text-zinc-300 border border-white/10">
                {conversations.length}
              </span>
            )}
          </div>
        </div>

        <div className="relative group">
          <input
            value={search}
            onChange={(e) => {
              if (e.target.value.trim().length > 0) {
                return setSearch(e.target.value);
              }
              setSearch(e.target.value.trim());
            }}
            type="text"
            placeholder="Search friends or accounts..."
            className="w-full bg-zinc-900/70 pl-11 pr-4 py-2.5 rounded-2xl border border-white/10 outline-none text-sm text-zinc-100 placeholder-zinc-500 focus:bg-zinc-900 focus:border-white/25 focus:ring-4 focus:ring-white/4 transition-all"
          />
          <IoSearch
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500 group-focus-within:text-zinc-200 transition-colors pointer-events-none"
            size={18}
          />
        </div>
      </div>

      <div
        className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden px-2.5 py-3 space-y-1.5 custom-scrollbar"
        style={{ overflowY: "scroll" }}
      >
        {filteredConversations.length > 0 ? (
          filteredConversations.map((user: ConversationsType) => {
            const active = user?.id === dataHeader?.id;

            const targetId = user.receiverId || user.senderId;
            const userOnline = AllOnline?.has(targetId);
            const typing = isTyping[targetId] || false;

            return (
              <div
                key={user?.id}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setDataHeader(user);
                  }
                }}
                className={`relative flex items-center gap-3.5 p-3 rounded-2xl cursor-pointer transition-all duration-200 group ${
                  active
                    ? "bg-linear-to-r from-white/11 via-zinc-900/95 to-zinc-900/70 border border-white/15 shadow-[0_8px_24px_rgba(0,0,0,0.45)]"
                    : "hover:bg-white/4 border border-transparent hover:border-white/[0.07]"
                }`}
                onClick={() => {
                  setDataHeader(user);
                  const emitEvent = (type: string) => {
                    socket?.send(
                      JSON.stringify({
                        type,
                        payload: {
                          receiverId: targetId,
                          conversationId: user?.id,
                        },
                      }),
                    );
                  };
                  emitEvent("join");
                  emitEvent("open_chat");
                }}
              >
                {/* Active Accent Bar */}
                {active && (
                  <span className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-9 bg-linear-to-b from-white via-zinc-200 to-zinc-500 rounded-r-full shadow-[0_0_12px_rgba(255,255,255,0.45)]" />
                )}

                {/* Avatar */}
                <div className="relative shrink-0">
                  <div
                    className={`size-12 rounded-full p-[1.5px] transition-all duration-300 ${
                      active
                        ? "bg-linear-to-tr from-white/70 via-zinc-300/50 to-zinc-600/30 ring-2 ring-white/15"
                        : "bg-white/10 group-hover:bg-white/25"
                    }`}
                  >
                    <div className="w-full h-full rounded-full overflow-hidden bg-linear-to-br from-zinc-800 via-zinc-900 to-black flex items-center justify-center">
                      <span className="text-zinc-100 font-bold text-base tracking-wide">
                        {user?.name?.charAt(0) || "?"}
                      </span>
                    </div>
                  </div>

                  {userOnline && (
                    <span className="absolute -bottom-0.5 -right-0.5 size-3.5 bg-emerald-500 border-2 border-black rounded-full shadow-[0_0_8px_rgba(16,185,129,0.75)]">
                      <span className="absolute inset-0 rounded-full bg-emerald-400 animate-ping opacity-45" />
                    </span>
                  )}
                </div>

                {/* Meta */}
                <div className="flex-1 min-w-0 text-left">
                  <div className="flex justify-between items-center gap-2 mb-1">
                    <h3
                      className={`font-semibold text-[14px] truncate transition-colors ${
                        active
                          ? "text-white"
                          : "text-zinc-200 group-hover:text-white"
                      }`}
                    >
                      {user?.name}
                    </h3>

                    <span
                      className={`text-[10.5px] shrink-0 whitespace-nowrap tabular-nums ${
                        active ? "text-zinc-300" : "text-zinc-500"
                      }`}
                    >
                      {formatDate(user?.lastMessageAt)}
                    </span>
                  </div>

                  <div className="h-5 flex items-center overflow-hidden">
                    {typing ? (
                      <div className="flex items-center gap-1.5 text-emerald-400">
                        <div className="flex gap-0.5">
                          <span className="size-1.5 bg-emerald-400 rounded-full animate-bounce" />
                          <span className="size-1.5 bg-emerald-400 rounded-full animate-bounce [animation-delay:0.15s]" />
                          <span className="size-1.5 bg-emerald-400 rounded-full animate-bounce [animation-delay:0.3s]" />
                        </div>
                        <span className="text-[11.5px] font-medium">
                          Typing...
                        </span>
                      </div>
                    ) : (
                      <p
                        className={`text-[12.5px] truncate transition-colors ${
                          active
                            ? "text-zinc-300"
                            : "text-zinc-500 group-hover:text-zinc-400"
                        }`}
                      >
                        {user?.lastMessage || "Tap to start chatting"}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        ) : (
          <div className="flex flex-col items-center justify-center py-20 px-4 text-center">
            <div className="size-14 rounded-2xl bg-white/4 border border-white/10 flex items-center justify-center mb-3 text-zinc-500">
              <LuMessageCircle size={26} />
            </div>
            <p className="text-sm font-semibold text-zinc-300">
              {search ? "No matching chats" : "No conversations yet"}
            </p>
            <p className="text-xs text-zinc-500 mt-1">
              {search ? "Try another name" : "Start a chat from your accounts"}
            </p>
          </div>
        )}
      </div>
    </aside>
  );
}
