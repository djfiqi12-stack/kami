import React, { useState, useEffect, useRef } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, StatusBar, FlatList,
  KeyboardAvoidingView, Platform, ActivityIndicator
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { sendMessage, getMessages, getMatches } from '../../api';

interface Message {
  sender_id: number | null;
  content: string;
  created_at: Date;
}

interface Match {
  id: number;
  name: string;
  age: number;
}

export default function ChatScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const chatId = Array.isArray(id) ? id[0] : id;
  const [match, setMatch] = useState<Match>({ id: 0, name: 'Loading...', age: 0 });
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(true);
  const [userId, setUserId] = useState<number | null>(null);
  const flatListRef = useRef<FlatList>(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const user = JSON.parse(await AsyncStorage.getItem('user') || '{}');
      setUserId(user?.id);

      const matchRes = await getMatches();
      const matchedUser = matchRes.data.find((m: any) => m.id === parseInt(chatId));
      if (matchedUser) setMatch(matchedUser);

      const msgRes = await getMessages(chatId);
      setMessages(msgRes.data);
    } catch (err) {
      console.error('Error loading chat:', err);
    }
    setLoading(false);
  };

  const handleSend = async () => {
    if (!input.trim()) return;
    const tempMsg: Message = {
      sender_id: userId,
      content: input,
      created_at: new Date()
    };
    setMessages(prev => [...prev, tempMsg]);
    setInput('');
    try {
      await sendMessage(parseInt(chatId), input);
    } catch (err) {
      console.error('Error sending message:', err);
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#c9607a" />
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <StatusBar barStyle="dark-content" />

      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Text style={styles.backBtnText}>← Back</Text>
        </TouchableOpacity>
        <View style={styles.headerInfo}>
          <View style={styles.headerAvatar}>
            <Text style={styles.headerAvatarText}>👤</Text>
          </View>
          <View>
            <Text style={styles.headerName}>{match.name}, {match.age}</Text>
            <Text style={styles.headerStatus}>🟢 Online</Text>
          </View>
        </View>
      </View>

      <FlatList
        ref={flatListRef}
        data={messages}
        keyExtractor={(_, index) => index.toString()}
        contentContainerStyle={styles.messagesList}
        onContentSizeChange={() => flatListRef.current?.scrollToEnd()}
        ListEmptyComponent={
          <Text style={styles.emptyText}>No messages yet! Say hello 👋</Text>
        }
        renderItem={({ item }) => {
          const isMe = item.sender_id === userId;
          return (
            <View style={[styles.messageRow, isMe && styles.messageRowMe]}>
              {!isMe && (
                <View style={styles.msgAvatar}>
                  <Text>👤</Text>
                </View>
              )}
              <View style={styles.bubbleWrap}>
                <View style={[styles.bubble, isMe ? styles.bubbleMe : styles.bubbleThem]}>
                  <Text style={[styles.bubbleText, isMe && styles.bubbleTextMe]}>
                    {item.content}
                  </Text>
                </View>
              </View>
            </View>
          );
        }}
      />

      <View style={styles.inputArea}>
        <TextInput
          style={styles.input}
          placeholder="Type a message..."
          placeholderTextColor="#e8a0b0"
          value={input}
          onChangeText={setInput}
          onSubmitEditing={handleSend}
        />
        <TouchableOpacity style={styles.sendBtn} onPress={handleSend}>
          <Text style={styles.sendBtnText}>💘</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fdf0f3',
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: '#fdf0f3',
    alignItems: 'center',
    justifyContent: 'center',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    paddingTop: 50,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#f7e0e6',
    shadowColor: '#c9607a',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 3,
  },
  backBtn: {
    marginRight: 12,
    padding: 8,
    borderRadius: 10,
    backgroundColor: '#fdf0f3',
  },
  backBtnText: {
    color: '#c9607a',
    fontSize: 15,
    fontWeight: '500',
  },
  headerInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  headerAvatar: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: '#f7e0e6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerAvatarText: {
    fontSize: 20,
  },
  headerName: {
    fontSize: 17,
    fontWeight: '700',
    color: '#2c1a22',
  },
  headerStatus: {
    fontSize: 12,
    color: '#6dbf7e',
  },
  messagesList: {
    padding: 16,
    flexGrow: 1,
  },
  emptyText: {
    textAlign: 'center',
    color: '#9a7d85',
    fontSize: 15,
    marginTop: 40,
    fontStyle: 'italic',
  },
  messageRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    marginBottom: 12,
    gap: 8,
  },
  messageRowMe: {
    flexDirection: 'row-reverse',
  },
  msgAvatar: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#f7e0e6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  bubbleWrap: {
    maxWidth: '65%',
  },
  bubble: {
    padding: 12,
    borderRadius: 18,
  },
  bubbleMe: {
    backgroundColor: '#c9607a',
    borderBottomRightRadius: 4,
  },
  bubbleThem: {
    backgroundColor: 'white',
    borderBottomLeftRadius: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  bubbleText: {
    fontSize: 15,
    color: '#2c1a22',
    lineHeight: 22,
  },
  bubbleTextMe: {
    color: 'white',
  },
  inputArea: {
    flexDirection: 'row',
    padding: 16,
    backgroundColor: 'white',
    borderTopWidth: 1,
    borderTopColor: '#f7e0e6',
    gap: 12,
    alignItems: 'center',
  },
  input: {
    flex: 1,
    borderWidth: 1.5,
    borderColor: '#f0e6ea',
    borderRadius: 50,
    padding: 12,
    paddingHorizontal: 18,
    fontSize: 15,
    backgroundColor: '#fdf0f3',
    color: '#2c1a22',
  },
  sendBtn: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#c9607a',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#c9607a',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 10,
    elevation: 4,
  },
  sendBtnText: {
    fontSize: 22,
  },
});