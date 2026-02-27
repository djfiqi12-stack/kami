import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, StatusBar, ActivityIndicator, Alert
} from 'react-native';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import { login, savePushToken } from '../api';

export default function LoginScreen() {
  const router = useRouter();
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);

  const registerForPushNotifications = async () => {
  try {
    if (!Device.isDevice) {
      console.log('Not a physical device');
      return null;
    }
    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;
    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }
    if (finalStatus !== 'granted') {
      console.log('Permission not granted');
      return null;
    }
    const token = await Notifications.getExpoPushTokenAsync({
      projectId: 'bf61fbae-5981-4a07-8ec4-6797261e04a9'
    });
    console.log('Push token:', token.data);
    return token.data;
  } catch (err) {
    console.error('Push token error:', err);
    return null;
  }
};

  const handleLogin = async () => {
    if (!form.email || !form.password) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }
    setLoading(true);
    try {
      const response = await login(form);
      await AsyncStorage.setItem('token', response.data.token);
      await AsyncStorage.setItem('user', JSON.stringify(response.data.user));
      const pushToken = await registerForPushNotifications();
      if (pushToken) {
        await savePushToken(pushToken);
      }
      router.replace('/swipe');
    } catch (err) {
      Alert.alert('Error', 'Invalid email or password');
    }
    setLoading(false);
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <View style={styles.card}>
        <Text style={styles.eyebrow}>✦ Kami Cupid</Text>
        <Text style={styles.title}>Welcome{'\n'}Back</Text>
        <Text style={styles.divider}>— ✦ —</Text>
        <Text style={styles.subtitle}>Sign in to continue your journey</Text>

        <TextInput
          style={styles.input}
          placeholder="Email Address"
          placeholderTextColor="#e8a0b0"
          value={form.email}
          onChangeText={(text) => setForm({ ...form, email: text })}
          keyboardType="email-address"
          autoCapitalize="none"
        />
        <TextInput
          style={styles.input}
          placeholder="Password"
          placeholderTextColor="#e8a0b0"
          value={form.password}
          onChangeText={(text) => setForm({ ...form, password: text })}
          secureTextEntry
        />

        <TouchableOpacity
          style={styles.btnPrimary}
          onPress={handleLogin}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="white" />
          ) : (
            <Text style={styles.btnPrimaryText}>SIGN IN</Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity onPress={() => router.push('/signup')}>
          <Text style={styles.switchText}>
            Don't have an account? <Text style={styles.switchLink}>Sign Up</Text>
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fdf0f3',
    justifyContent: 'center',
    padding: 24,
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
  btnPrimary: {
    backgroundColor: '#c9607a',
    paddingVertical: 16,
    borderRadius: 50,
    alignItems: 'center',
    marginBottom: 16,
    marginTop: 6,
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
  switchText: {
    textAlign: 'center',
    color: '#9a7d85',
    fontSize: 14,
  },
  switchLink: {
    color: '#c9607a',
    fontWeight: '600',
  },
});