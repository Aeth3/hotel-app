import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigation } from "@react-navigation/native";
import { useGlobal } from "../../../../context/context";
import {
    createChat,
    getAllChats,
    getAllCheckIns,
    getMessagesByChatId,
    insertMessage,
    markChatAsRead,
    updateChatLastMessage,
} from "../../../../lib/dbQueries";

const EMPTY_MESSAGES = [];

const formatTime = (value) => {
    if (!value) return "";
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "";
    return date.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
};

const sortByLatestCheckIn = (a, b) => {
    const aTime = new Date(a?.check_in_date ?? 0).getTime();
    const bTime = new Date(b?.check_in_date ?? 0).getTime();
    return bTime - aTime;
};

const mapMessageRow = (row) => ({
    id: String(row.local_id),
    sender: row.sender,
    body: row.body,
    isMine: Boolean(row.is_mine),
    sentAt: row.sent_at,
    timeLabel: formatTime(row.sent_at),
});

export const useRoomConversationController = (route) => {
    const navigation = useNavigation();
    const { isDbReady } = useGlobal();
    const room = route?.params?.room ?? {};
    const chat = route?.params?.chat ?? null;
    const roomNumber = room?.number ?? "-";

    const [conversation, setConversation] = useState(null);
    const [messages, setMessages] = useState(EMPTY_MESSAGES);
    const [draft, setDraft] = useState("");
    const [loading, setLoading] = useState(true);
    const [sending, setSending] = useState(false);

    const loadConversation = useCallback(async () => {
        if (!isDbReady) return;

        setLoading(true);
        try {
            const [checkIns, chats] = await Promise.all([getAllCheckIns(), getAllChats()]);

            if (chat?.chatId) {
                const matchedCheckIn = checkIns
                    .filter((item) => String(item.guest_name).trim().toLowerCase() === String(chat.name).trim().toLowerCase())
                    .sort(sortByLatestCheckIn)[0] ?? null;

                await markChatAsRead(Number(chat.chatId));

                setConversation({
                    chatId: Number(chat.chatId),
                    guestName: chat.name,
                    role: chat.role ?? (matchedCheckIn ? "Guest" : "Conversation"),
                    avatar: chat.avatar ?? "💬",
                    roomNumber: matchedCheckIn?.room_number ?? roomNumber,
                });

                const messageRows = await getMessagesByChatId(Number(chat.chatId));
                setMessages(messageRows.map(mapMessageRow));
                return;
            }

            const roomCheckIns = checkIns
                .filter((item) => String(item.room_number) === String(roomNumber))
                .sort(sortByLatestCheckIn);

            const activeCheckIn = roomCheckIns.find((item) => item.status === "checked_in") ?? roomCheckIns[0] ?? null;
            const guestName = activeCheckIn?.guest_name ?? `Room ${roomNumber}`;
            const matchedChat = chats.find(
                (item) => String(item.name).trim().toLowerCase() === String(guestName).trim().toLowerCase()
            ) ?? null;

            if (matchedChat?.local_id) {
                await markChatAsRead(matchedChat.local_id);
            }

            setConversation({
                chatId: matchedChat?.local_id ?? null,
                guestName,
                role: matchedChat?.role ?? (activeCheckIn ? "Guest" : "No active guest"),
                avatar: matchedChat?.avatar ?? "💬",
                roomNumber,
            });

            if (matchedChat?.local_id) {
                const messageRows = await getMessagesByChatId(matchedChat.local_id);
                setMessages(messageRows.map(mapMessageRow));
            } else {
                setMessages(EMPTY_MESSAGES);
            }
        } catch (error) {
            console.error("[RoomConversationController] loadConversation error:", error);
            setMessages(EMPTY_MESSAGES);
        } finally {
            setLoading(false);
        }
    }, [chat, isDbReady, roomNumber]);

    useEffect(() => {
        loadConversation();
    }, [loadConversation]);

    const headerSubtitle = useMemo(() => {
        if (!conversation) return `Room ${roomNumber}`;
        if (conversation.roomNumber && conversation.roomNumber !== "-") {
            return `Room ${conversation.roomNumber} • ${conversation.role}`;
        }
        return conversation.role;
    }, [conversation, roomNumber]);

    const handleBack = () => navigation.goBack();

    const handleDraftChange = (value) => setDraft(value);

    const handleSend = async () => {
        const body = draft.trim();
        if (!body || sending || !conversation) return;

        setSending(true);
        try {
            let chatId = conversation.chatId;
            if (!chatId) {
                const result = await createChat({
                    name: conversation.guestName,
                    role: conversation.role,
                    avatar: conversation.avatar,
                    lastMessage: body,
                    unreadCount: 0,
                });
                chatId = result.insertId;
            }

            await insertMessage(chatId, "Front Desk", body, 1);
            await updateChatLastMessage(chatId, body, 0);
            setDraft("");
            setConversation((prev) => ({
                ...prev,
                chatId,
            }));

            const messageRows = await getMessagesByChatId(chatId);
            setMessages(messageRows.map(mapMessageRow));
        } catch (error) {
            console.error("[RoomConversationController] handleSend error:", error);
        } finally {
            setSending(false);
        }
    };

    return {
        room,
        conversation,
        messages,
        draft,
        loading,
        sending,
        headerSubtitle,
        handleBack,
        handleDraftChange,
        handleSend,
    };
};
