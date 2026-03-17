import React from "react";
import {
    ActivityIndicator,
    FlatList,
    SafeAreaView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import LinearGradient from "react-native-linear-gradient";
import { ChevronLeft, SendHorizonal } from "lucide-react-native";
import Screen from "../../../components/layout/Screen";
import { useRoomConversationController } from "./controllers/RoomConversationController";
import { GlobalStyleValues } from "../../../theme/GlobalStyles";

export default function RoomConversationScreen({ route }) {
    const {
        conversation,
        messages,
        draft,
        loading,
        sending,
        headerSubtitle,
        handleBack,
        handleDraftChange,
        handleSend,
    } = useRoomConversationController(route);

    const renderItem = ({ item }) => (
        <View style={[
            styles.messageRow,
            item.isMine ? styles.messageRowMine : styles.messageRowGuest,
        ]}>
            <View style={[
                styles.messageBubble,
                item.isMine ? styles.messageBubbleMine : styles.messageBubbleGuest,
            ]}>
                <Text style={[
                    styles.messageText,
                    item.isMine ? styles.messageTextMine : styles.messageTextGuest,
                ]}>{item.body}</Text>
                <Text style={[
                    styles.messageTime,
                    item.isMine ? styles.messageTimeMine : styles.messageTimeGuest,
                ]}>{item.timeLabel}</Text>
            </View>
        </View>
    );

    return (
        <Screen style={styles.screenContainer}>
            <SafeAreaView style={styles.safeArea}>
                <LinearGradient colors={["#2E2F7E", "#3A46B3"]} style={styles.header}>
                    <View style={styles.headerTopRow}>
                        <TouchableOpacity onPress={handleBack} style={styles.backButtonContainer}>
                            <ChevronLeft size={16} color="#FFFFFF" strokeWidth={2.75} />
                            <Text style={styles.backButton}>Back</Text>
                        </TouchableOpacity>
                    </View>
                    <View style={styles.headerProfileRow}>
                        <Text style={styles.avatar}>{conversation?.avatar ?? "💬"}</Text>
                        <View style={styles.headerProfileContent}>
                            <Text style={styles.headerTitle}>{conversation?.guestName ?? "Conversation"}</Text>
                            <Text style={styles.headerSubtitle}>{headerSubtitle}</Text>
                        </View>
                    </View>
                </LinearGradient>

                <View style={styles.content}>
                    {loading ? (
                        <View style={styles.centerState}>
                            <ActivityIndicator size="small" color="#3A46B3" />
                            <Text style={styles.stateText}>Loading conversation...</Text>
                        </View>
                    ) : messages.length > 0 ? (
                        <FlatList
                            data={messages}
                            renderItem={renderItem}
                            keyExtractor={(item) => item.id}
                            contentContainerStyle={styles.messagesList}
                            showsVerticalScrollIndicator={false}
                        />
                    ) : (
                        <View style={styles.centerState}>
                            <Text style={styles.emptyEmoji}>💬</Text>
                            <Text style={styles.emptyTitle}>No messages yet</Text>
                            <Text style={styles.emptySubtitle}>Start the conversation for this room.</Text>
                        </View>
                    )}
                </View>

                <View style={styles.composerWrap}>
                    <View style={styles.composer}>
                        <TextInput
                            style={styles.input}
                            value={draft}
                            onChangeText={handleDraftChange}
                            placeholder="Type a message..."
                            placeholderTextColor="#9AA1B3"
                            multiline
                        />
                        <TouchableOpacity
                            style={[styles.sendButton, (!draft.trim() || sending) && styles.sendButtonDisabled]}
                            onPress={handleSend}
                            disabled={!draft.trim() || sending}
                        >
                            <SendHorizonal size={18} color="#FFFFFF" strokeWidth={2.5} />
                        </TouchableOpacity>
                    </View>
                </View>
            </SafeAreaView>
        </Screen>
    );
}

const styles = StyleSheet.create({
    screenContainer: {
        ...GlobalStyleValues.appScreen,
    },
    safeArea: {
        ...GlobalStyleValues.appSafeArea,
    },
    header: {
        ...GlobalStyleValues.heroHeader,
    },
    headerTopRow: {
        flexDirection: "row",
        alignItems: "center",
        marginBottom: 20,
    },
    backButtonContainer: {
        flexDirection: "row",
        alignItems: "center",
        minHeight: 30,
        paddingRight: 8,
    },
    backButton: {
        fontSize: 16,
        color: "#FFFFFF",
        fontWeight: "600",
        marginLeft: 2,
        letterSpacing: 0.2,
    },
    headerProfileRow: {
        flexDirection: "row",
        alignItems: "center",
    },
    avatar: {
        fontSize: 34,
        width: 52,
        height: 52,
        textAlign: "center",
        textAlignVertical: "center",
        backgroundColor: "rgba(255,255,255,0.18)",
        borderRadius: 26,
        overflow: "hidden",
        marginRight: 12,
    },
    headerProfileContent: {
        flex: 1,
    },
    headerTitle: {
        ...GlobalStyleValues.heroHeaderTitle,
    },
    headerSubtitle: {
        ...GlobalStyleValues.heroHeaderSubtitle,
        marginTop: 4,
    },
    content: {
        flex: 1,
        paddingHorizontal: 16,
        paddingTop: 16,
    },
    messagesList: {
        paddingBottom: 16,
    },
    messageRow: {
        marginBottom: 12,
        flexDirection: "row",
    },
    messageRowMine: {
        justifyContent: "flex-end",
    },
    messageRowGuest: {
        justifyContent: "flex-start",
    },
    messageBubble: {
        maxWidth: "82%",
        borderRadius: 18,
        paddingHorizontal: 14,
        paddingVertical: 10,
        shadowColor: "#1E1B4B",
        shadowOpacity: 0.06,
        shadowRadius: 10,
        shadowOffset: { width: 0, height: 4 },
        elevation: 2,
    },
    messageBubbleMine: {
        backgroundColor: "#3A46B3",
        borderBottomRightRadius: 6,
    },
    messageBubbleGuest: {
        backgroundColor: "#FFFFFF",
        borderBottomLeftRadius: 6,
    },
    messageText: {
        fontSize: 14,
        lineHeight: 20,
        fontWeight: "500",
    },
    messageTextMine: {
        color: "#FFFFFF",
    },
    messageTextGuest: {
        color: "#1E2238",
    },
    messageTime: {
        marginTop: 6,
        fontSize: 10,
        fontWeight: "600",
    },
    messageTimeMine: {
        color: "rgba(255,255,255,0.75)",
        textAlign: "right",
    },
    messageTimeGuest: {
        color: "#7A7F9A",
    },
    centerState: {
        ...GlobalStyleValues.centeredContent,
        ...GlobalStyleValues.elevatedCard,
        flex: 1,
        borderRadius: 18,
        paddingHorizontal: 24,
        paddingVertical: 40,
    },
    stateText: {
        marginTop: 12,
        color: "#5A5F7D",
        fontSize: 13,
        fontWeight: "600",
    },
    emptyEmoji: {
        fontSize: 40,
    },
    emptyTitle: {
        marginTop: 10,
        fontSize: 16,
        fontWeight: "700",
        color: "#1E2238",
    },
    emptySubtitle: {
        marginTop: 6,
        fontSize: 13,
        color: "#7A7F9A",
        fontWeight: "500",
        textAlign: "center",
    },
    composerWrap: {
        paddingHorizontal: 16,
        paddingTop: 10,
        paddingBottom: 18,
        backgroundColor: "#F6F7FB",
    },
    composer: {
        ...GlobalStyleValues.elevatedCard,
        flexDirection: "row",
        alignItems: "flex-end",
        borderRadius: 18,
        padding: 10,
    },
    input: {
        flex: 1,
        minHeight: 42,
        maxHeight: 110,
        paddingHorizontal: 10,
        paddingTop: 10,
        color: "#1E2238",
        fontSize: 14,
        fontWeight: "500",
    },
    sendButton: {
        width: 42,
        height: 42,
        borderRadius: 21,
        backgroundColor: "#2EAE7E",
        alignItems: "center",
        justifyContent: "center",
        marginLeft: 8,
    },
    sendButtonDisabled: {
        backgroundColor: "#B9C1D6",
    },
});
