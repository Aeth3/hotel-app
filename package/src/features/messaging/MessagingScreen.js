import React from 'react';
import {
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
    TouchableOpacity,
    FlatList,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { MessageCircle, Search } from 'lucide-react-native';
import Screen from '../../../components/layout/Screen';
import { useMessagingController } from './controllers/MessagingController';
import { GlobalStyleValues } from '../../../theme/GlobalStyles';

export default function MessagingScreen() {
    const {
        searchText,
        filteredConversations,
        handleSearch,
        handleOpenConversation,
        unreadCount,
    } = useMessagingController();

    const renderConversationItem = ({ item }) => (
        <TouchableOpacity
            style={[
                styles.conversationItem,
                item.unread && styles.unreadConversation,
            ]}
            onPress={() => handleOpenConversation(item)}
        >
            <View style={styles.avatarContainer}>
                <Text style={styles.avatar}>{item.avatar}</Text>
                {item.unread && <View style={styles.unreadDot} />}
            </View>

            <View style={styles.conversationContent}>
                <View style={styles.headerRow}>
                    <Text style={[styles.senderName, item.unread && styles.unreadText]}>
                        {item.name}
                    </Text>
                    <Text style={styles.timestamp}>{item.timestamp}</Text>
                </View>
                <Text style={styles.role}>{item.role}</Text>
                <Text
                    style={[styles.lastMessage, item.unread && styles.unreadText]}
                    numberOfLines={1}
                >
                    {item.lastMessage}
                </Text>
            </View>

            <TouchableOpacity style={styles.actionButton} onPress={() => handleOpenConversation(item)}>
                <MessageCircle size={16} color="#1E2238" />
            </TouchableOpacity>
        </TouchableOpacity>
    );

    return (
        <Screen>
            <ScrollView
                style={styles.scrollView}
                contentContainerStyle={styles.container}
                showsVerticalScrollIndicator={false}
            >
                <LinearGradient colors={['#2E2F7E', '#3A46B3']} style={styles.header}>
                    <View style={styles.brandRow}>
                        <View style={styles.brandBadge}>
                            <View style={styles.brandDot} />
                            <Text style={styles.brandText}>NOVUSOFT</Text>
                        </View>
                    </View>
                    <Text style={styles.headerTitle}>Messages</Text>
                    <Text style={styles.headerSubtitle}>Track guest conversations, service requests, and unread updates.</Text>
                </LinearGradient>

                {unreadCount > 0 && (
                    <View style={styles.unReadMessage}>
                        <View style={styles.summaryCard}>
                            <View style={styles.summaryContent}>
                                <Text style={styles.unreadCountText}>{unreadCount}</Text>
                                <Text style={styles.summary}>
                                    {unreadCount === 1 ? 'Unread Message' : 'Unread Messages'}
                                </Text>
                            </View>
                            <View style={styles.summaryBadge}>
                                <Text style={styles.summaryBadgeText}>{unreadCount}</Text>
                            </View>
                        </View>
                    </View>
                )}

                <View style={styles.section}>
                    <Text style={styles.cardSectionTitle}>Inbox</Text>
                    <View style={styles.searchCard}>
                        <Search
                            size={20}
                            color="#9AA1B3"
                            style={styles.searchIcon}
                        />
                        <TextInput
                            placeholder="Search conversations..."
                            placeholderTextColor="#9AA1B3"
                            style={styles.searchInput}
                            value={searchText}
                            onChangeText={handleSearch}
                        />
                    </View>
                </View>

                {filteredConversations.length > 0 ? (
                    <View style={styles.section}>
                        <Text style={styles.cardSectionTitle}>Conversations</Text>
                        <View style={styles.conversationsList}>
                            <FlatList
                                data={filteredConversations}
                                renderItem={renderConversationItem}
                                keyExtractor={(item) => item.id}
                                scrollEnabled={false}
                            />
                        </View>
                    </View>
                ) : (
                    <View style={styles.section}>
                        <View style={styles.emptyState}>
                            <MessageCircle size={40} color="#C9CEDB" />
                            <Text style={styles.emptyText}>No conversations found</Text>
                            <Text style={styles.emptySubtext}>
                                Try adjusting your search terms
                            </Text>
                        </View>
                    </View>
                )}
            </ScrollView>
        </Screen>
    );
}

const styles = StyleSheet.create({
    scrollView: {
        flex: 1,
        backgroundColor: '#F6F7FB',
    },
    container: {
        flexGrow: 1,
        paddingBottom: 32,
        backgroundColor: '#F6F7FB',
    },
    header: {
        ...GlobalStyleValues.heroHeader,
    },
    brandRow: {
        ...GlobalStyleValues.heroBrandRow,
    },
    brandBadge: {
        ...GlobalStyleValues.heroBrandBadge,
    },
    brandDot: {
        ...GlobalStyleValues.heroBrandDot,
    },
    brandText: {
        ...GlobalStyleValues.heroBrandText,
    },
    headerTitle: {
        ...GlobalStyleValues.heroHeaderTitle,
    },
    headerSubtitle: {
        ...GlobalStyleValues.heroHeaderSubtitle,
    },
    section: {
        marginTop: 16,
        paddingHorizontal: 20,
    },
    unReadMessage: {
        paddingHorizontal: 20,
        marginTop: -16,
    },
    cardSectionTitle: {
        fontSize: 16,
        color: '#1E2238',
        fontWeight: '700',
        marginBottom: 12,
        alignSelf: 'flex-start',
    },
    summaryCard: {
        padding: 16,
        backgroundColor: '#FFFFFF',
        borderRadius: 16,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        shadowColor: '#1E1B4B',
        shadowOpacity: 0.08,
        shadowRadius: 12,
        shadowOffset: { width: 0, height: 6 },
        elevation: 3,
    },
    summaryContent: {
        flex: 1,
    },
    unreadCountText: {
        fontSize: 22,
        fontWeight: '700',
        color: '#16A085',
    },
    summary: {
        fontSize: 11,
        color: '#7A7F9A',
        fontWeight: '600',
        marginTop: 4,
    },
    summaryBadge: {
        backgroundColor: '#FFE5E5',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 20,
    },
    summaryBadgeText: {
        fontSize: 12,
        fontWeight: '600',
        color: '#C13B3B',
    },
    searchCard: {
        paddingHorizontal: 12,
        paddingVertical: 10,
        backgroundColor: '#FFFFFF',
        borderRadius: 16,
        flexDirection: 'row',
        alignItems: 'center',
        shadowColor: '#1E1B4B',
        shadowOpacity: 0.08,
        shadowRadius: 12,
        shadowOffset: { width: 0, height: 6 },
        elevation: 3,
    },
    searchIcon: {
        marginRight: 8,
    },
    searchInput: {
        flex: 1,
        fontSize: 13,
        color: '#1E2238',
        fontWeight: '600',
        paddingVertical: 4,
    },
    conversationsList: {
        backgroundColor: '#FFFFFF',
        borderRadius: 16,
        padding: 12,
        shadowColor: '#1E1B4B',
        shadowOpacity: 0.08,
        shadowRadius: 12,
        shadowOffset: { width: 0, height: 6 },
        elevation: 3,
    },
    conversationItem: {
        paddingHorizontal: 12,
        paddingVertical: 12,
        marginBottom: 10,
        backgroundColor: '#F6F7FB',
        borderRadius: 12,
        flexDirection: 'row',
        alignItems: 'center',
    },
    unreadConversation: {
        backgroundColor: '#F0FBF8',
        borderLeftWidth: 3,
        borderLeftColor: '#16A085',
    },
    avatarContainer: {
        position: 'relative',
        marginRight: 12,
    },
    avatar: {
        fontSize: 32,
        width: 44,
        height: 44,
        textAlignVertical: 'center',
        textAlign: 'center',
    },
    unreadDot: {
        position: 'absolute',
        width: 10,
        height: 10,
        borderRadius: 5,
        backgroundColor: '#FF6B6B',
        bottom: 0,
        right: 0,
        borderWidth: 2,
        borderColor: '#FFFFFF',
    },
    conversationContent: {
        flex: 1,
    },
    headerRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'baseline',
        marginBottom: 2,
    },
    senderName: {
        fontSize: 12,
        fontWeight: '600',
        color: '#1E2238',
    },
    unreadText: {
        fontWeight: '700',
        color: '#1E2238',
    },
    timestamp: {
        fontSize: 10,
        color: '#7A7F9A',
        fontWeight: '600',
    },
    role: {
        fontSize: 10,
        color: '#7A7F9A',
        fontWeight: '600',
        marginBottom: 4,
    },
    lastMessage: {
        fontSize: 12,
        color: '#5A5F7D',
        lineHeight: 16,
        fontWeight: '600',
    },
    actionButton: {
        width: 34,
        height: 34,
        borderRadius: 10,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1,
        borderColor: '#E5E7EB',
        backgroundColor: '#FFFFFF',
        shadowColor: '#1E1B4B',
        shadowOpacity: 0.05,
        shadowRadius: 8,
        shadowOffset: { width: 0, height: 4 },
        elevation: 2,
        marginLeft: 8,
    },
    emptyState: {
        backgroundColor: '#FFFFFF',
        borderRadius: 16,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 24,
        paddingVertical: 60,
        shadowColor: '#1E1B4B',
        shadowOpacity: 0.08,
        shadowRadius: 12,
        shadowOffset: { width: 0, height: 6 },
        elevation: 3,
    },
    emptyText: {
        fontSize: 16,
        fontWeight: '600',
        color: '#111827',
        marginTop: 12,
    },
    emptySubtext: {
        fontSize: 13,
        color: '#9AA1B3',
        marginTop: 4,
    },
});