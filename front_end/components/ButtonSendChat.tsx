"use client";
import { useUserContext } from "@/context/MyState";
import { useSocket } from "@/context/WsSocket";
import { DOMAIN } from "@/utils/constants";
// import { DOMAIN } from "@/lib/axios-server";
// import { DOMAIN } from "@/utils/constants";
// import { MessageSquare } from "lucide-react";
import { useRouter } from "next/navigation";
import { BiChat } from "react-icons/bi";
import { toast } from "react-toastify";
// import toast from "react-hot-toast";
const ButtonSendToChat = ({ id }: { id: string }) => {
  const router = useRouter();
  const { user } = useUserContext();
  const { setDataHeader, setConversations, conversations, socket } =
    useSocket();

  const createConversation = async () => {
    if (id === user?.id) {
      setDataHeader(null);
      return router.push("/chat");
    }
    const res = await fetch(
      `${DOMAIN}conversations?senderId=${user?.id}&receiverId=${id}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      },
    );
    const data = await res.json();

    if (
      !conversations.some((item) => item.id === data?.data?.id) &&
      user?.id !== data?.data?.senderId
    ) {
      setConversations((prev) => [...prev, data?.data]);
    }
    setDataHeader(data?.data);

    const emitEvent = (type: string) => {
      socket?.send(
        JSON.stringify({
          type,
          payload: {
            receiverId: data?.data?.receiverId,
            conversationId: data?.data?.id,
          },
        }),
      );
    };
    emitEvent("join");
    emitEvent("open_chat");
    router.push("/chat");
  };

  return (
    <button
      onClick={() =>
        user === null
          ? toast.error("Sorry, you must log In")
          : createConversation()
      }
      className="px-5 py-2 bg-light-purple h-fit rounded-lg font-semibold cursor-pointer disabled:opacity-50"
    >
      <span className="flex items-center gap-2">
        <BiChat size={18} />
        <span>Chat</span>
      </span>
    </button>
  );
};

export default ButtonSendToChat;
