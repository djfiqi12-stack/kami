import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, StatusBar, ActivityIndicator,
  Alert, ScrollView, Image
} from 'react-native';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import { updateProfile } from '../api';

export default function ProfileScreen() {
  const router = useRouter();
  const [profile, setProfile] = useState({
    bio: '',
    interests: '',
    looking_for: '',
    latitude: null as number | null,
    longitude: null as number | null,
    location_name: ''
  });
  const [photo, setPhoto] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [locationLoading, setLocationLoading] = useState(false);
  const [locationSet, setLocationSet] = useState(false);

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });
    if (!result.canceled) {
      setPhoto(result.assets[0].uri);
    }
  };

  const getLocation = async () => {
    setLocationLoading(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission denied', 'Please allow location access');
        setLocationLoading(false);
        return;
      }
      const location = await Location.getCurrentPositionAsync({});
      const { latitude, longitude } = location.coords;

      // Reverse geocode
      const geocode = await Location.reverseGeocodeAsync({ latitude, longitude });
      const city = geocode[0]?.city || geocode[0]?.region || 'Unknown';
      const country = geocode[0]?.country || '';

      setProfile(prev => ({
        ...prev,
        latitude,
        longitude,
        location_name: `${city}, ${country}`
      }));
      setLocationSet(true);
    } catch (err) {
      Alert.alert('Error', 'Could not get your location');
    }
    setLocationLoading(false);
  };

  const handleSave = async () => {
    if (!profile.bio || !profile.interests || !profile.looking_for) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }
    setLoading(true);
    try {
      await updateProfile(profile);
      router.replace('/swipe');
    } catch (err) {
      Alert.alert('Error', 'Something went wrong');
    }
    setLoading(false);
  };

  const lookingForOptions = [
    { label: 'Relationship', value: 'relationship' },
    { label: 'Casual', value: 'casual' },
    { label: 'Friendship', value: 'friendship' },
    { label: 'Not sure', value: 'unsure' },
  ];

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <StatusBar barStyle="dark-content" />
      <View style={styles.card}>
        <Text style={styles.eyebrow}>✦ Kami Cupid</Text>
        <Text style={styles.title}>Your{'\n'}Profile</Text>
        <Text style={styles.divider}>— ✦ —</Text>
        <Text style={styles.subtitle}>Tell us about yourself</Text>

        <TouchableOpacity style={styles.photoUpload} onPress={pickImage}>
          {photo ? (
            <Image source={{ uri: photo }} style={styles.photoPreview} />
          ) : (
            <Text style={styles.photoPlaceholder}>📷</Text>
          )}
          <Text style={styles.photoText}>Choose Photo</Text>
        </TouchableOpacity>

        <TextInput
          style={[styles.input, styles.textArea]}
          placeholder="Write a short bio..."
          placeholderTextColor="#e8a0b0"
          value={profile.bio}
          onChangeText={(text) => setProfile({ ...profile, bio: text })}
          multiline
          numberOfLines={3}
        />
        <TextInput
          style={styles.input}
          placeholder="Your interests (e.g. hiking, music)"
          placeholderTextColor="#e8a0b0"
          value={profile.interests}
          onChangeText={(text) => setProfile({ ...profile, interests: text })}
        />

        <Text style={styles.label}>Looking for...</Text>
        <View style={styles.optionsContainer}>
          {lookingForOptions.map((option) => (
            <TouchableOpacity
              key={option.value}
              style={[
                styles.optionBtn,
                profile.looking_for === option.value && styles.optionBtnActive
              ]}
              onPress={() => setProfile({ ...profile, looking_for: option.value })}
            >
              <Text style={[
                styles.optionText,
                profile.looking_for === option.value && styles.optionTextActive
              ]}>
                {option.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Location */}
        {locationSet ? (
          <View style={styles.locationSet}>
            <Text style={styles.locationText}>📍 {profile.location_name}</Text>
          </View>
        ) : (
          <TouchableOpacity
            style={styles.locationBtn}
            onPress={getLocation}
            disabled={locationLoading}
          >
            {locationLoading ? (
              <ActivityIndicator color="#c9607a" />
            ) : (
              <Text style={styles.locationBtnText}>📍 Share My Location</Text>
            )}
          </TouchableOpacity>
        )}

        <TouchableOpacity
          style={styles.btnPrimary}
          onPress={handleSave}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="white" />
          ) : (
            <Text style={styles.btnPrimaryText}>SAVE & FIND MATCHES</Text>
          )}
        </TouchableOpacity>
      </View>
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
    justifyContent: 'center',
  },
  card: {
    backgroundColor: 'white',
    borderRadius: 28,
    padding: 36,
    shadowColor: '#c9607a',
    shadowOffset: { width: 0, height: 20 },
    shadowOpacity: 0.18,
    shadowRadius: 40,
    elevation: 8,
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
    marginBottom: 28,
    fontStyle: 'italic',
  },
  photoUpload: {
    alignItems: 'center',
    marginBottom: 24,
  },
  photoPreview: {
    width: 100,
    height: 100,
    borderRadius: 50,
    marginBottom: 10,
    borderWidth: 3,
    borderColor: '#c9607a',
  },
  photoPlaceholder: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#f7e0e6',
    fontSize: 40,
    textAlign: 'center',
    lineHeight: 100,
    marginBottom: 10,
    overflow: 'hidden',
  },
  photoText: {
    color: '#c9607a',
    fontSize: 14,
    fontWeight: '500',
  },
  input: {
    borderWidth: 1.5,
    borderColor: '#f0e6ea',
    borderRadius: 12,
    padding: 14,
    fontSize: 15,
    color: '#2c1a22',
    backgroundColor: '#fdf0f3',
    marginBottom: 14,
  },
  textArea: {
    height: 90,
    textAlignVertical: 'top',
  },
  label: {
    fontSize: 14,
    color: '#9a7d85',
    marginBottom: 10,
    fontWeight: '500',
  },
  optionsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 24,
  },
  optionBtn: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 50,
    borderWidth: 1.5,
    borderColor: '#f0e6ea',
    backgroundColor: '#fdf0f3',
  },
  optionBtnActive: {
    backgroundColor: '#c9607a',
    borderColor: '#c9607a',
  },
  optionText: {
    color: '#9a7d85',
    fontSize: 13,
    fontWeight: '500',
  },
  optionTextActive: {
    color: 'white',
  },
  locationBtn: {
    borderWidth: 1.5,
    borderColor: '#f0e6ea',
    borderRadius: 12,
    padding: 14,
    alignItems: 'center',
    backgroundColor: '#fdf0f3',
    marginBottom: 16,
  },
  locationBtnText: {
    color: '#c9607a',
    fontSize: 14,
    fontWeight: '500',
  },
  locationSet: {
    backgroundColor: '#f7e0e6',
    borderRadius: 12,
    padding: 14,
    alignItems: 'center',
    marginBottom: 16,
  },
  locationText: {
    color: '#c9607a',
    fontSize: 14,
    fontWeight: '500',
  },
  btnPrimary: {
    backgroundColor: '#c9607a',
    paddingVertical: 16,
    borderRadius: 50,
    alignItems: 'center',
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
});