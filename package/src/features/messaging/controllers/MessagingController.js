import { useState, useEffect, useCallback } from 'react';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { useGlobal } from '../../../../context/context';
import { getAllChats } from '../../../../lib/dbQueries';

const defaultConversations = [
    {
        id: '0',
        name: 'No conversations',
        role: 'System',
        lastMessage: 'No messages available',
        timestamp: 'N/A',
        unread: false,
        avatar: '💬',
    },
];

const formatTimestamp = (isoString) => {
    if (!isoString) return '';
    const diff = Date.now() - new Date(isoString).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'Just now';
    if (mins < 60) return `${mins} min ago`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `${hours} hour${hours > 1 ? 's' : ''} ago`;
    return `${Math.floor(hours / 24)} day${Math.floor(hours / 24) > 1 ? 's' : ''} ago`;
};

const mapChatRow = (row) => ({
    id: String(row.local_id),
    name: row.name,
    role: row.role ?? '',
    lastMessage: row.last_message ?? '',
    timestamp: formatTimestamp(row.last_message_at),
    unread: row.unread_count > 0,
    unreadCount: row.unread_count,
    avatar: row.avatar ?? '💬',
});

export const useMessagingController = () => {
    const navigation = useNavigation();
    const { isDbReady } = useGlobal();
    const [conversations, setConversations] = useState(defaultConversations);
    const [searchText, setSearchText] = useState('');
    const [filteredConversations, setFilteredConversations] = useState(defaultConversations);

    const loadChats = useCallback(async () => {
        try {
            const rows = await getAllChats();
            if (rows.length > 0) {
                const mapped = rows.map(mapChatRow);
                setConversations(mapped);
                setFilteredConversations(mapped);
            }
        } catch (err) {
            console.error('[MessagingController] loadChats error:', err);
        }
    }, []);

    useEffect(() => {
        if (isDbReady) loadChats();
    }, [isDbReady, loadChats]);

    useFocusEffect(
        useCallback(() => {
            if (isDbReady) {
                loadChats();
            }
        }, [isDbReady, loadChats])
    );

    const handleSearch = (text) => {
        setSearchText(text);
        if (text.trim()) {
            const q = text.toLowerCase();
            setFilteredConversations(
                conversations.filter(
                    (c) =>
                        c.name.toLowerCase().includes(q) ||
                        c.lastMessage.toLowerCase().includes(q) ||
                        c.role.toLowerCase().includes(q)
                )
            );
        } else {
            setFilteredConversations(conversations);
        }
    };

    const unreadCount = conversations.reduce((sum, c) => sum + (c.unreadCount ?? 0), 0);

    const handleOpenConversation = (conversation) => {
        if (!conversation || conversation.id === '0') return;

        navigation.navigate('RoomConversation', {
            chat: {
                chatId: conversation.id,
                name: conversation.name,
                role: conversation.role,
                avatar: conversation.avatar,
            },
        });
    };

    return {
        conversations,
        searchText,
        filteredConversations,
        handleSearch,
        handleOpenConversation,
        unreadCount,
    };
};
