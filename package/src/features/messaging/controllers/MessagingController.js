import { useState } from 'react';
import messagingConfig from '../config.json';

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

export const useMessagingController = () => {
    const { conversations: rawConversations } = messagingConfig || {};

    const conversations = Array.isArray(rawConversations) && rawConversations.length > 0
        ? rawConversations
        : defaultConversations;

    const [searchText, setSearchText] = useState('');
    const [filteredConversations, setFilteredConversations] = useState(conversations);

    const handleSearch = (text) => {
        setSearchText(text);
        if (text.trim()) {
            const filtered = conversations.filter(
                (conv) =>
                    conv.name.toLowerCase().includes(text.toLowerCase()) ||
                    conv.lastMessage.toLowerCase().includes(text.toLowerCase())
            );
            setFilteredConversations(filtered);
        } else {
            setFilteredConversations(conversations);
        }
    };

    const unreadCount = conversations.filter((c) => c.unread).length;

    return {
        conversations,
        searchText,
        filteredConversations,
        handleSearch,
        unreadCount,
    };
};
