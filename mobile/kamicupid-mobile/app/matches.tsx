import React, { useState, useEffect } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet,
  StatusBar, Image, ActivityIndicator, ScrollView
} from 'react-native';
import { useRouter } from 'expo-router';
import { getMatches } from '../api';

export default function MatchesScreen() {
  const router = useRouter();
  const [matches, setMatches] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMatches();
  }, []);

  const fetchMatches = async () => {
    try {
      const response = await getMatches();
      setMatches(response.data);
    } catch (err) {
      console.error('Error fetching matches:', err);
    }
    setLoading(false);
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#c9607a" />
        <Text style={styles.loadingText}>Loading matches...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <StatusBar barStyle="dark-content" />

      <View style={styles.header}>
        <Text style={styles.eyebrow}>✦ Kami Cupid</Text>
        <Text style={styles.title}>Your{'\n'}Matches</Text>
        <Text style={styles.divider}>— ✦ —</Text>
        <Text style={styles.subtitle}>
          {matches.length > 0
            ? `${matches.length} connection(s) waiting 💕`
            : 'No matches yet — keep swiping!'}
        </Text>
      </View>

      {matches.length === 0 ? (
        <TouchableOpacity style={styles.btnPrimary} onPress={() => router.back()}>
          <Text style={styles.btnPrimaryText}>START SWIPING</Text>
        </TouchableOpacity>
      ) : (
        matches.map((match) => (
          <TouchableOpacity
            key={match.id}
            style={styles.matchCard}
            onPress={() => router.push(`/chat/${match.id}` as any)}
          >
            <View style={styles.matchPhoto}>
              {match.photo ? (
                <Image source={{ uri: match.photo }} style={styles.matchPhotoImg} />
              ) : (
                <Text style={styles.matchAvatar}>👤</Text>
              )}
            </View>
            <View style={styles.matchInfo}>
              <Text style={styles.matchName}>{match.name}, {match.age}</Text>
              <Text style={styles.matchBio} numberOfLines={1}>
                {match.bio || 'No bio yet'}
              </Text>
            </View>
            <TouchableOpacity
              style={styles.msgBtn}
              onPress={() => router.push(`/chat/${match.id}` as any)}
            >
              <Text style={styles.msgBtnText}>💬</Text>
            </TouchableOpacity>
          </TouchableOpacity>
        ))
      )}

      <TouchableOpacity style={styles.btnSecondary} onPress={() => router.back()}>
        <Text style={styles.btnSecondaryText}>KEEP SWIPING</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fdf0f3',
  },
  content: {
    padding: 24,
    flexGrow: 1,
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: '#fdf0f3',
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    marginTop: 16,
    color: '#9a7d85',
    fontSize: 16,
    fontStyle: 'italic',
  },
  header: {
    marginBottom: 28,
    marginTop: 40,
  },
  eyebrow: {
    fontSize: 12,
    letterSpacing: 3,
    color: '#c9a96e',
    textTransform: 'uppercase',
    marginBottom: 12,
    fontWeight: '500',
  },
  title: {
    fontSize: 42,
    fontWeight: '700',
    color: '#2c1a22',
    lineHeight: 42,
    marginBottom: 12,
    letterSpacing: -1,
  },
  divider: {
    color: '#c9a96e',
    fontSize: 14,
    letterSpacing: 6,
    marginBottom: 8,
    opacity: 0.8,
  },
  subtitle: {
    fontSize: 15,
    color: '#9a7d85',
    fontStyle: 'italic',
  },
  matchCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    borderRadius: 18,
    padding: 16,
    marginBottom: 14,
    shadowColor: '#c9607a',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 15,
    elevation: 3,
  },
  matchPhoto: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: '#f7e0e6',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    marginRight: 14,
  },
  matchPhotoImg: {
    width: 58,
    height: 58,
    borderRadius: 29,
  },
  matchAvatar: {
    fontSize: 28,
  },
  matchInfo: {
    flex: 1,
  },
  matchName: {
    fontSize: 18,
    fontWeight: '700',
    color: '#2c1a22',
    marginBottom: 4,
  },
  matchBio: {
    fontSize: 13,
    color: '#9a7d85',
  },
  msgBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: '#f7e0e6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  msgBtnText: {
    fontSize: 20,
  },
  btnPrimary: {
    backgroundColor: '#c9607a',
    paddingVertical: 16,
    borderRadius: 50,
    alignItems: 'center',
    marginBottom: 12,
    shadowColor: '#c9607a',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 15,
    elevation: 5,
  },
  btnPrimaryText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
    letterSpacing: 1.5,
  },
  btnSecondary: {
    borderWidth: 1.5,
    borderColor: '#e8a0b0',
    paddingVertical: 16,
    borderRadius: 50,
    alignItems: 'center',
    marginTop: 10,
  },
  btnSecondaryText: {
    color: '#c9607a',
    fontSize: 14,
    fontWeight: '600',
    letterSpacing: 1.5,
  },
});