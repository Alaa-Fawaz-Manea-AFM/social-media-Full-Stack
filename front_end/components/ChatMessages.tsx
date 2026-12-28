// "use client";

// import { MessageType, useSocket } from "@/context/WsSocket";
// import { useCallback, useEffect, useRef, useState } from "react";
// import { useUserContext } from "@/context/MyState";
// import { formatDateTime } from "@/utils/helper";
// import { IoClose, IoPerson, IoSend } from "react-icons/io5";
// import { DOMAIN } from "@/utils/constants";

// type TypingSession = {
//   conversationId: string;
//   receiverId: string;
// };

// type ChatMessagesProps = {
//   setAllMessages: React.Dispatch<
//     React.SetStateAction<Record<string, MessageType[]>>
//   >;
//   AllMessages: Record<string, unknown[]>;
//   isTyping: Record<string, boolean>;
// };

// const ChatMessages = ({
//   setAllMessages,
//   AllMessages,
//   isTyping,
// }: ChatMessagesProps) => {
//   const scrollRef = useRef<HTMLDivElement>(null);
//   const inputRef = useRef<HTMLInputElement>(null);

//   const typingTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

//   const typingSessionRef = useRef<TypingSession | null>(null);

//   const [inputValue, setInputValue] = useState("");

//   const { user } = useUserContext();

//   const { dataHeader, setDataHeader, AllOnline, socket } = useSocket();

//   const receiverId =
//     dataHeader?.receiverId === user?.id
//       ? dataHeader?.senderId
//       : dataHeader?.receiverId;

//   // eslint-disable-next-line react-hooks/exhaustive-deps
//   const messages = AllMessages[dataHeader?.id as string] || [];

//   const sendTypingStatus = useCallback(
//     (isTyping: boolean, session: TypingSession) => {
//       if (!socket || socket.readyState !== WebSocket.OPEN) return;

//       socket.send(
//         JSON.stringify({
//           type: "typing",
//           payload: {
//             receiverId: session.receiverId,
//             conversationId: session.conversationId,
//             isTyping,
//           },
//         }),
//       );
//     },
//     [socket],
//   );

//   const stopTyping = useCallback(() => {
//     if (typingTimerRef.current) {
//       clearTimeout(typingTimerRef.current);
//       typingTimerRef.current = null;
//     }

//     const session = typingSessionRef.current;

//     if (!session) return;

//     sendTypingStatus(false, session);

//     typingSessionRef.current = null;
//   }, [sendTypingStatus]);

//   const handleTyping = useCallback(() => {
//     if (!dataHeader?.id || !receiverId || !user?.id) return;

//     const session: TypingSession = {
//       conversationId: dataHeader.id,
//       receiverId,
//     };

//     if (!typingSessionRef.current) {
//       typingSessionRef.current = session;
//       sendTypingStatus(true, session);
//     }

//     if (typingTimerRef.current) {
//       clearTimeout(typingTimerRef.current);
//     }

//     typingTimerRef.current = setTimeout(() => {
//       stopTyping();
//     }, 1500);
//   }, [dataHeader?.id, receiverId, user?.id, sendTypingStatus, stopTyping]);

//   const openChat = useCallback(async () => {
//     if (!dataHeader?.id || !user?.id || !receiverId) return;

//     try {
//       const res = await fetch(
//         `${DOMAIN}messages?senderId=${user?.id}&receiverId=${receiverId}`,
//       );

//       if (!res.ok) {
//         throw new Error("Failed to load messages");
//       }

//       const data = await res.json();

//       setAllMessages((prev) => ({
//         ...prev,
//         [dataHeader.id]: data?.data,
//       }));
//     } catch (err) {
//       console.error("Error loading messages:", err);
//     }
//   }, [dataHeader?.id, user?.id, receiverId, setAllMessages]);

//   useEffect(() => {
//     setInputValue("");

//     stopTyping();

//     if (!dataHeader?.id) return;

//     inputRef.current?.focus();

//     if (!AllMessages[dataHeader.id]) {
//       openChat();
//     }
//   }, [dataHeader?.id]);

//   useEffect(() => {
//     return () => {
//       stopTyping();
//     };
//   }, [dataHeader?.id, stopTyping]);

//   useEffect(() => {
//     return () => {
//       if (typingTimerRef.current) {
//         clearTimeout(typingTimerRef.current);
//       }
//     };
//   }, []);

//   useEffect(() => {
//     if (scrollRef.current) {
//       scrollRef.current.scrollTo({
//         top: scrollRef.current.scrollHeight,
//         behavior: "smooth",
//       });
//     }
//   }, [messages]);

//   const userOnline = AllOnline?.has(receiverId!);

//   const typing = isTyping[receiverId!] || false;

//   const sendMessage = useCallback(() => {
//     if (!inputValue.trim() || !dataHeader || !socket || !user?.id) {
//       return;
//     }

//     if (socket.readyState !== WebSocket.OPEN) {
//       console.error("WebSocket is not connected");
//       return;
//     }

//     stopTyping();

//     const messagePayload = {
//       type: "send_message",
//       payload: {
//         conversationId: dataHeader.id,
//         senderId: user.id,
//         receiverId,
//         content: inputValue?.trim(),
//       },
//     };

//     socket.send(JSON.stringify(messagePayload));

//     setInputValue("");
//   }, [inputValue, dataHeader, socket, user?.id, receiverId, stopTyping]);

//   if (!dataHeader) {
//     return (
//       <div className="flex-1 flex flex-col items-center justify-center bg-black text-zinc-400">
//         <div className="p-8 rounded-full bg-zinc-900 mb-4 shadow-sm border border-white/10">
//           <IoPerson size={48} className="opacity-30 text-zinc-300" />
//         </div>

//         <p className="font-bold text-lg text-zinc-300">
//           Choose a conversation to get started...
//         </p>
//       </div>
//     );
//   }

//   return (
//     <div
//       className="flex-1 flex flex-col bg-black h-full overflow-hidden text-white"
//       // dir="rtl"
//     >
//       <header className="p-4 bg-black border-b border-white/10 flex items-center justify-between shadow-sm z-10">
//         <div className="flex items-center gap-3">
//           <div className="relative">
//             <div className="size-11 rounded-full overflow-hidden border border-white/15 bg-zinc-900 flex items-center justify-center">
//               <IoPerson className="text-zinc-400" size={24} />
//             </div>

//             <div
//               className={`absolute bottom-0 left-0 size-3 border-2 border-black rounded-full transition-colors duration-500 ${
//                 userOnline
//                   ? "bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.7)]"
//                   : "bg-zinc-600"
//               }`}
//             />
//           </div>

//           <div className="text-right">
//             <h3 className="font-bold text-zinc-100 text-[15px]">
//               {dataHeader?.name}
//             </h3>

//             <span
//               className={`text-[11px] font-medium ${
//                 userOnline ? "text-emerald-400" : "text-zinc-500"
//               }`}
//             >
//               {userOnline ? "Online" : "Offline"}
//             </span>
//           </div>
//         </div>

//         <button
//           onClick={() => {
//             stopTyping();
//             setDataHeader(null);
//           }}
//           className="p-2 text-zinc-400 hover:bg-red-950/60 hover:text-red-400 rounded-xl transition-all"
//         >
//           <IoClose size={20} />
//         </button>
//       </header>

//       <div
//         ref={scrollRef}
//         className="flex-1 overflow-y-auto p-4 space-y-4 bg-black custom-scrollbar"
//       >
//         {messages.map((msg: MessageType) => {
//           const isMe = msg.senderId === user?.id;

//           return (
//             <div
//               key={msg?.id}
//               className={`flex ${isMe ? "justify-start" : "justify-end"}`}
//             >
//               <div
//                 className={`group relative p-3 px-4 rounded-[18px] max-w-[80%] shadow-sm transition-all ${
//                   isMe
//                     ? "bg-zinc-100 text-black rounded-tr-none hover:bg-white"
//                     : "bg-zinc-900 text-zinc-100 rounded-tl-none border border-white/10 hover:border-white/20"
//                 }`}
//               >
//                 <p className="text-[14px] leading-relaxed wrap-break-word whitespace-pre-wrap">
//                   {msg?.content}
//                 </p>

//                 <span
//                   className={`text-[9px] mt-1 block opacity-60 ${
//                     isMe
//                       ? "text-left text-zinc-700"
//                       : "text-right text-zinc-400"
//                   }`}
//                 >
//                   {formatDateTime(msg?.createdAt)}
//                 </span>
//               </div>
//             </div>
//           );
//         })}
//       </div>

//       <footer className="relative p-4 bg-black border-t border-white/10">
//         <div className="flex items-center gap-2 max-w-4xl mx-auto bg-zinc-950 p-1.5 rounded-3xl border border-white/15 focus-within:bg-zinc-900 focus-within:border-white/30 focus-within:ring-4 focus-within:ring-white/5 transition-all duration-300">
//           {typing && (
//             <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-4 transition-all duration-500 ease-in-out z-20">
//               <div className="bg-zinc-900/95 backdrop-blur-md border border-white/15 p-2 px-5 rounded-full flex items-center gap-3 shadow-xl ring-1 ring-white/10">
//                 <div className="flex gap-1.5">
//                   <span
//                     className="size-1.5 bg-zinc-200 rounded-full animate-bounce"
//                     style={{ animationDelay: "0ms" }}
//                   />

//                   <span
//                     className="size-1.5 bg-zinc-200 rounded-full animate-bounce"
//                     style={{ animationDelay: "150ms" }}
//                   />

//                   <span
//                     className="size-1.5 bg-zinc-200 rounded-full animate-bounce"
//                     style={{ animationDelay: "300ms" }}
//                   />
//                 </div>

//                 <span className="text-[13px] text-zinc-200 font-medium tracking-tight border-r pr-3 border-white/15">
//                   {dataHeader?.name} Write now...
//                 </span>
//               </div>
//             </div>
//           )}

//           <input
//             ref={inputRef}
//             value={inputValue}
//             onChange={(e) => {
//               const value = e.target.value;

//               setInputValue(value);

//               if (!value.trim()) {
//                 stopTyping();
//                 return;
//               }

//               handleTyping();
//             }}
//             onKeyDown={(e) => {
//               if (e.key === "Enter" && !e.shiftKey && inputValue.trim()) {
//                 e.preventDefault();
//                 sendMessage();
//               }
//             }}
//             placeholder="Write a messsage here..."
//             className="flex-1 bg-transparent py-2.5 px-4 outline-none text-[14.5px] text-zinc-100 placeholder:text-zinc-500"
//           />

//           <button
//             onClick={sendMessage}
//             disabled={!inputValue.trim()}
//             className="bg-zinc-100 text-black p-3 rounded-full hover:bg-white active:scale-90 disabled:opacity-20 disabled:grayscale transition-all shadow-md shrink-0"
//           >
//             <IoSend size={18} className="rotate-180" />
//           </button>
//         </div>
//       </footer>
//     </div>
//   );
// };

// export default ChatMessages;

"use client";

import { MessageType, useSocket } from "@/context/WsSocket";
import { useCallback, useEffect, useRef, useState } from "react";
import { useUserContext } from "@/context/MyState";
import { formatDateTime } from "@/utils/helper";
import { IoClose, IoPerson, IoSend } from "react-icons/io5";
import { DOMAIN } from "@/utils/constants";

type TypingSession = {
  conversationId: string;
  receiverId: string;
};

type ChatMessagesProps = {
  setAllMessages: React.Dispatch<
    React.SetStateAction<Record<string, MessageType[]>>
  >;
  AllMessages: Record<string, unknown[]>;
  isTyping: Record<string, boolean>;
};

const ChatMessages = ({
  setAllMessages,
  AllMessages,
  isTyping,
}: ChatMessagesProps) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const typingTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const typingSessionRef = useRef<TypingSession | null>(null);

  const [inputValue, setInputValue] = useState("");

  const { user } = useUserContext();

  const { dataHeader, setDataHeader, AllOnline, socket } = useSocket();

  const receiverId =
    dataHeader?.receiverId === user?.id
      ? dataHeader?.senderId
      : dataHeader?.receiverId;

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const messages = AllMessages[dataHeader?.id as string] || [];

  const sendTypingStatus = useCallback(
    (isTyping: boolean, session: TypingSession) => {
      if (!socket || socket.readyState !== WebSocket.OPEN) return;

      socket.send(
        JSON.stringify({
          type: "typing",
          payload: {
            receiverId: session.receiverId,
            conversationId: session.conversationId,
            isTyping,
          },
        }),
      );
    },
    [socket],
  );

  const stopTyping = useCallback(() => {
    if (typingTimerRef.current) {
      clearTimeout(typingTimerRef.current);
      typingTimerRef.current = null;
    }

    const session = typingSessionRef.current;

    if (!session) return;

    sendTypingStatus(false, session);

    typingSessionRef.current = null;
  }, [sendTypingStatus]);

  const handleTyping = useCallback(() => {
    if (!dataHeader?.id || !receiverId || !user?.id) return;

    const session: TypingSession = {
      conversationId: dataHeader.id,
      receiverId,
    };

    if (!typingSessionRef.current) {
      typingSessionRef.current = session;
      sendTypingStatus(true, session);
    }

    if (typingTimerRef.current) {
      clearTimeout(typingTimerRef.current);
    }

    typingTimerRef.current = setTimeout(() => {
      stopTyping();
    }, 1500);
  }, [dataHeader?.id, receiverId, user?.id, sendTypingStatus, stopTyping]);

  const openChat = useCallback(async () => {
    if (!dataHeader?.id || !user?.id || !receiverId) return;

    try {
      const res = await fetch(
        `${DOMAIN}messages?senderId=${user?.id}&receiverId=${receiverId}`,
      );

      if (!res.ok) {
        throw new Error("Failed to load messages");
      }

      const data = await res.json();

      setAllMessages((prev) => ({
        ...prev,
        [dataHeader.id]: data?.data,
      }));
    } catch (err) {
      console.error("Error loading messages:", err);
    }
  }, [dataHeader?.id, user?.id, receiverId, setAllMessages]);

  useEffect(() => {
    setInputValue("");

    stopTyping();

    if (!dataHeader?.id) return;

    inputRef.current?.focus();

    if (!AllMessages[dataHeader.id]) {
      openChat();
    }
  }, [dataHeader?.id]);

  useEffect(() => {
    return () => {
      stopTyping();
    };
  }, [dataHeader?.id, stopTyping]);

  useEffect(() => {
    return () => {
      if (typingTimerRef.current) {
        clearTimeout(typingTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({
        top: scrollRef.current.scrollHeight,
        behavior: "smooth",
      });
    }
  }, [messages]);

  const userOnline = AllOnline?.has(receiverId!);

  const typing = isTyping[receiverId!] || false;

  const sendMessage = useCallback(() => {
    if (!inputValue.trim() || !dataHeader || !socket || !user?.id) {
      return;
    }

    if (socket.readyState !== WebSocket.OPEN) {
      console.error("WebSocket is not connected");
      return;
    }

    stopTyping();

    const messagePayload = {
      type: "send_message",
      payload: {
        conversationId: dataHeader.id,
        senderId: user.id,
        receiverId,
        content: inputValue?.trim(),
      },
    };

    socket.send(JSON.stringify(messagePayload));

    setInputValue("");
  }, [inputValue, dataHeader, socket, user?.id, receiverId, stopTyping]);

  if (!dataHeader) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center bg-black text-zinc-400 px-6 text-center">
        <div className="size-20 rounded-3xl bg-white/[0.04] border border-white/10 mb-4 shadow-[0_14px_40px_rgba(0,0,0,0.65)] flex items-center justify-center">
          <IoPerson size={36} className="text-zinc-400/80" />
        </div>

        <p className="font-semibold text-base text-zinc-200 tracking-tight">
          Choose a conversation to get started...
        </p>
        <p className="text-xs text-zinc-500 mt-1">
          Select a thread from the sidebar to read and send messages
        </p>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col bg-black h-full overflow-hidden text-white">
      <header className="px-5 py-3.5 bg-gradient-to-b from-zinc-950/95 to-black/75 backdrop-blur-md border-b border-white/[0.07] flex items-center justify-between z-10">
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="relative shrink-0">
            <div className="size-11 rounded-full p-[1.5px] bg-gradient-to-tr from-white/30 via-zinc-500/20 to-transparent">
              <div className="size-full rounded-full overflow-hidden bg-gradient-to-br from-zinc-800 via-zinc-900 to-black flex items-center justify-center">
                <IoPerson className="text-zinc-300" size={20} />
              </div>
            </div>

            <span
              className={`absolute -bottom-0.5 -right-0.5 size-3.5 border-2 border-black rounded-full transition-colors duration-300 ${
                userOnline
                  ? "bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.75)]"
                  : "bg-zinc-600"
              }`}
            />
          </div>

          <div className="text-left min-w-0">
            <h3 className="font-bold text-zinc-100 text-[15px] truncate leading-tight">
              {dataHeader?.name}
            </h3>

            <div className="flex items-center gap-1.5 mt-0.5">
              <span
                className={`size-1.5 rounded-full ${
                  userOnline ? "bg-emerald-400" : "bg-zinc-600"
                }`}
              />
              <span
                className={`text-[11px] font-medium ${
                  userOnline ? "text-emerald-400" : "text-zinc-500"
                }`}
              >
                {typing ? "Typing..." : userOnline ? "Online" : "Offline"}
              </span>
            </div>
          </div>
        </div>

        <button
          type="button"
          aria-label="Close conversation"
          onClick={() => {
            stopTyping();
            setDataHeader(null);
          }}
          className="size-9 rounded-xl bg-white/[0.03] hover:bg-red-500/15 border border-white/10 hover:border-red-500/30 text-zinc-400 hover:text-red-400 flex items-center justify-center transition-all active:scale-95"
        >
          <IoClose size={18} />
        </button>
      </header>

      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto px-5 py-5 space-y-3.5 bg-[radial-gradient(ellipse_at_top,rgba(255,255,255,0.03),transparent_55%)] custom-scrollbar"
      >
        {messages.map((msg: MessageType) => {
          const isMe = msg.senderId === user?.id;

          return (
            <div
              key={msg?.id}
              className={`flex ${isMe ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`group relative px-4 py-2.5 rounded-2xl max-w-[78%] transition-all duration-200 ${
                  isMe
                    ? "bg-gradient-to-br from-zinc-700 via-zinc-800 to-zinc-900 text-zinc-100 rounded-br-sm border border-white/15 shadow-[0_6px_20px_rgba(0,0,0,0.45)]"
                    : "bg-zinc-950/90 text-zinc-200 rounded-bl-sm border border-white/10"
                }`}
              >
                <p className="text-[14px] leading-relaxed wrap-break-word whitespace-pre-wrap">
                  {msg?.content}
                </p>

                <span
                  className={`text-[10px] mt-1 block tabular-nums ${
                    isMe
                      ? "text-right text-zinc-400"
                      : "text-left text-zinc-500"
                  }`}
                >
                  {formatDateTime(msg?.createdAt)}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      <footer className="relative px-4 py-3.5 bg-gradient-to-t from-black via-zinc-950/90 to-black/70 backdrop-blur-md border-t border-white/[0.07]">
        <div className="flex items-center gap-2.5 max-w-4xl mx-auto bg-zinc-900/75 p-1.5 pl-2 rounded-full border border-white/10 focus-within:bg-zinc-900 focus-within:border-white/25 focus-within:ring-4 focus-within:ring-white/[0.05] transition-all duration-200">
          {typing && (
            <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-3.5 transition-all duration-300 z-20">
              <div className="bg-zinc-900/95 backdrop-blur-md border border-white/15 py-2 px-4 rounded-full flex items-center gap-2.5 shadow-[0_12px_30px_rgba(0,0,0,0.65)]">
                <div className="flex gap-1">
                  <span
                    className="size-1.5 bg-emerald-400 rounded-full animate-bounce"
                    style={{ animationDelay: "0ms" }}
                  />

                  <span
                    className="size-1.5 bg-emerald-400 rounded-full animate-bounce"
                    style={{ animationDelay: "150ms" }}
                  />

                  <span
                    className="size-1.5 bg-emerald-400 rounded-full animate-bounce"
                    style={{ animationDelay: "300ms" }}
                  />
                </div>

                <span className="text-[12px] text-zinc-200 font-medium tracking-tight">
                  {dataHeader?.name} is typing...
                </span>
              </div>
            </div>
          )}

          <input
            ref={inputRef}
            value={inputValue}
            onChange={(e) => {
              const value = e.target.value;

              setInputValue(value);

              if (!value.trim()) {
                stopTyping();
                return;
              }

              handleTyping();
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey && inputValue.trim()) {
                e.preventDefault();
                sendMessage();
              }
            }}
            placeholder="Write a message here..."
            className="flex-1 bg-transparent py-2 px-4 outline-none text-[14px] text-zinc-100 placeholder:text-zinc-500"
          />

          <button
            type="button"
            aria-label="Send message"
            onClick={sendMessage}
            disabled={!inputValue.trim()}
            className="size-10 rounded-full bg-white text-zinc-950 hover:bg-zinc-200 active:scale-95 disabled:opacity-25 disabled:bg-zinc-700 disabled:text-zinc-400 flex items-center justify-center transition-all shadow-[0_4px_14px_rgba(255,255,255,0.18)] shrink-0"
          >
            <IoSend size={16} />
          </button>
        </div>
      </footer>
    </div>
  );
};

export default ChatMessages;
