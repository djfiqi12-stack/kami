import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, StatusBar, ActivityIndicator, Alert, ScrollView
} from 'react-native';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { signUp } from '../api';

export default function SignUpScreen() {
  const router = useRouter();
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    age: '',
    gender: ''
  });
  const [loading, setLoading] = useState(false);

  const handleSignUp = async () => {
    if (!form.name || !form.email || !form.password || !form.age || !form.gender) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }
    setLoading(true);
    try {
      const response = await signUp(form);
      await AsyncStorage.setItem('token', response.data.token);
      await AsyncStorage.setItem('user', JSON.stringify(response.data.user));
      router.replace('/profile');
    } catch (err) {
      Alert.alert('Error', 'Something went wrong. Please try again.');
    }
    setLoading(false);
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <StatusBar barStyle="dark-content" />
      <View style={styles.card}>
        <Text style={styles.eyebrow}>✦ Kami Cupid</Text>
        <Text style={styles.title}>Begin Your{'\n'}Journey</Text>
        <Text style={styles.divider}>— ✦ —</Text>
        <Text style={styles.subtitle}>Create your account and find love</Text>

        <TextInput
          style={styles.input}
          placeholder="Full Name"
          placeholderTextColor="#e8a0b0"
          value={form.name}
          onChangeText={(text) => setForm({ ...form, name: text })}
        />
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
        <TextInput
          style={styles.input}
          placeholder="Age"
          placeholderTextColor="#e8a0b0"
          value={form.age}
          onChangeText={(text) => setForm({ ...form, age: text })}
          keyboardType="numeric"
        />

        <View style={styles.genderContainer}>
          {['male', 'female', 'other'].map((g) => (
            <TouchableOpacity
              key={g}
              style={[styles.genderBtn, form.gender === g && styles.genderBtnActive]}
              onPress={() => setForm({ ...form, gender: g })}
            >
              <Text style={[styles.genderText, form.gender === g && styles.genderTextActive]}>
                {g.charAt(0).toUpperCase() + g.slice(1)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <TouchableOpacity
          style={styles.btnPrimary}
          onPress={handleSignUp}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="white" />
          ) : (
            <Text style={styles.btnPrimaryText}>CREATE ACCOUNT</Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity onPress={() => router.push('/login')}>
          <Text style={styles.switchText}>
            Already have an account? <Text style={styles.switchLink}>Sign In</Text>
          </Text>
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
    justifyContent: 'center',
    flexGrow: 1,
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
  genderContainer: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 20,
  },
  genderBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: '#f0e6ea',
    alignItems: 'center',
    backgroundColor: '#fdf0f3',
  },
  genderBtnActive: {
    backgroundColor: '#c9607a',
    borderColor: '#c9607a',
  },
  genderText: {
    color: '#9a7d85',
    fontSize: 14,
    fontWeight: '500',
  },
  genderTextActive: {
    color: 'white',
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