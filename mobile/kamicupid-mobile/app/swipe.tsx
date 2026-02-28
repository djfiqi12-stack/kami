import React, { useState, useEffect } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet,
  StatusBar, Image, ActivityIndicator, Alert
} from 'react-native';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getUsers, createMatch } from '../api';

export default function SwipeScreen() {
  const router = useRouter();
  const [profiles, setProfiles] = useState<any[]>([]);
  const [current, setCurrent] = useState(0);
  const [matches, setMatches] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [swiping, setSwiping] = useState(false);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const response = await getUsers();
      setProfiles(response.data);
    } catch (err) {
      console.error('Error fetching users:', err);
    }
    setLoading(false);
  };

  const handleLike = async () => {
    if (swiping) return;
    setSwiping(true);
    const profile = profiles[current];
    try {
      await createMatch(profile.id);
      const isMatch = Math.random() > 0.5;
      if (isMatch) {
        setMatches(prev => [...prev, profile]);
        Alert.alert('💘 It\'s a Match!', `You and ${profile.name} liked each other!`);
      }
    } catch (err: any) {
      console.log('Match error:', err.message);
    }
    setCurrent(prev => prev + 1);
    setSwiping(false);
  };

  const handlePass = () => {
    if (swiping) return;
    setCurrent(prev => prev + 1);
  };

  const handleLogout = async () => {
    await AsyncStorage.removeItem('token');
    await AsyncStorage.removeItem('user');
    router.replace('/');
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#c9607a" />
        <Text style={styles.loadingText}>Finding matches...</Text>
      </View>
    );
  }

  if (profiles.length === 0 || current >= profiles.length) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.eyebrow}>✦ Kami Cupid</Text>
        <Text style={styles.emptyTitle}>All Done{'\n'}For Now</Text>
        <Text style={styles.divider}>— ✦ —</Text>
        <Text style={styles.emptySubtitle}>You have {matches.length} match(es) 💕</Text>
        <TouchableOpacity style={styles.btnPrimary} onPress={() => router.push('/matches')}>
          <Text style={styles.btnPrimaryText}>VIEW MATCHES</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.btnSecondary} onPress={handleLogout}>
          <Text style={styles.btnSecondaryText}>LOGOUT</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const profile = profiles[current];

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />

      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerLogo}>✦ Kami Cupid</Text>
        <View style={styles.headerActions}>
          <TouchableOpacity onPress={() => router.push('/matches')}>
            <Text style={styles.headerLink}>
              Matches {matches.length > 0 && `(${matches.length})`}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={handleLogout}>
            <Text style={styles.headerLink}>Logout</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Card */}
      <View style={styles.card}>
        {profile.photo ? (
          <Image source={{ uri: profile.photo }} style={styles.cardPhoto} />
        ) : (
          <View style={styles.cardPhotoPlaceholder}>
            <Text style={styles.cardAvatar}>👤</Text>
          </View>
        )}
        <View style={styles.cardOverlay}>
  <Text style={styles.cardName}>{profile.name}, {profile.age}</Text>
  {profile.distance !== null && profile.distance !== undefined && (
    <Text style={styles.cardDistance}>📍 {profile.distance} km away</Text>
  )}
  <Text style={styles.cardBio}>{profile.bio}</Text>
  {profile.interests && (
    <Text style={styles.cardInterests}>✦ {profile.interests}</Text>
  )}
</View>
      </View>

      {/* Counter */}
      <Text style={styles.counter}>{current + 1} of {profiles.length} profiles</Text>

      {/* Buttons */}
      <View style={styles.buttons}>
        <TouchableOpacity style={styles.btnPass} onPress={handlePass} disabled={swiping}>
          <Text style={styles.btnPassText}>✕</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.btnLike} onPress={handleLike} disabled={swiping}>
          <Text style={styles.btnLikeText}>💘</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fdf0f3',
    alignItems: 'center',
    paddingTop: 50,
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
  emptyContainer: {
    flex: 1,
    backgroundColor: '#fdf0f3',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 30,
  },
  eyebrow: {
    fontSize: 12,
    letterSpacing: 3,
    color: '#c9a96e',
    textTransform: 'uppercase',
    marginBottom: 12,
    fontWeight: '500',
  },
  emptyTitle: {
    fontSize: 42,
    fontWeight: '700',
    color: '#2c1a22',
    lineHeight: 42,
    marginBottom: 12,
    letterSpacing: -1,
    textAlign: 'center',
  },
  divider: {
    color: '#c9a96e',
    fontSize: 14,
    letterSpacing: 6,
    marginBottom: 12,
    opacity: 0.8,
  },
  emptySubtitle: {
    fontSize: 16,
    color: '#9a7d85',
    marginBottom: 30,
    fontStyle: 'italic',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
    paddingHorizontal: 24,
    marginBottom: 20,
  },
  headerLogo: {
    fontSize: 12,
    letterSpacing: 3,
    color: '#c9a96e',
    textTransform: 'uppercase',
    fontWeight: '500',
  },
  headerActions: {
    flexDirection: 'row',
    gap: 16,
  },
  headerLink: {
    color: '#9a7d85',
    fontSize: 12,
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  card: {
    width: '88%',
    height: 480,
    borderRadius: 28,
    overflow: 'hidden',
    shadowColor: '#c9607a',
    shadowOffset: { width: 0, height: 20 },
    shadowOpacity: 0.22,
    shadowRadius: 40,
    elevation: 8,
    backgroundColor: 'white',
  },
  cardPhoto: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  cardPhotoPlaceholder: {
    width: '100%',
    height: '100%',
    backgroundColor: '#f7e0e6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardAvatar: {
    fontSize: 80,
    opacity: 0.4,
  },
  cardOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 24,
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  cardName: {
    fontSize: 28,
    fontWeight: '700',
    color: 'white',
    marginBottom: 6,
  },
  cardDistance: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.85)',
    marginBottom: 4,
  },
  cardBio: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.85)',
    marginBottom: 4,
  },
  cardInterests: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.7)',
  },
  counter: {
    marginTop: 14,
    fontSize: 12,
    color: '#9a7d85',
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  buttons: {
    flexDirection: 'row',
    gap: 28,
    marginTop: 24,
    alignItems: 'center',
  },
  btnPass: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'white',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 3,
  },
  btnPassText: {
    fontSize: 22,
    color: '#999',
  },
  btnLike: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: '#c9607a',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#c9607a',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 20,
    elevation: 6,
  },
  btnLikeText: {
    fontSize: 28,
  },
  btnPrimary: {
    backgroundColor: '#c9607a',
    paddingVertical: 16,
    paddingHorizontal: 40,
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
    paddingHorizontal: 40,
    borderRadius: 50,
    alignItems: 'center',
  },
  btnSecondaryText: {
    color: '#c9607a',
    fontSize: 14,
    fontWeight: '600',
    letterSpacing: 1.5,
  },
});