import React from 'react';
import {
  View, Text, TouchableOpacity,
  StyleSheet, StatusBar, Dimensions
} from 'react-native';

const { width, height } = Dimensions.get('window');

export default function HomeScreen({ navigation }) {
  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <View style={styles.topSection}>
        <View style={styles.cardStack}>
          <View style={[styles.previewCard, styles.cardBack]}>
            <Text style={styles.previewAvatar}>👤</Text>
            <Text style={styles.previewName}>Emma, 23</Text>
          </View>
          <View style={[styles.previewCard, styles.cardFront]}>
            <Text style={styles.previewAvatar}>👤</Text>
            <Text style={styles.previewName}>Sophie, 25</Text>
            <Text style={styles.previewBio}>Love hiking & coffee ☕</Text>
          </View>
          <View style={styles.matchBadge}>
            <Text style={styles.matchBadgeText}>💘 It's a Match!</Text>
          </View>
        </View>
      </View>

      <View style={styles.bottomSection}>
        <Text style={styles.eyebrow}>✦ Welcome to</Text>
        <Text style={styles.logo}>Kami{'\n'}Cupid</Text>
        <Text style={styles.divider}>— ✦ —</Text>
        <Text style={styles.tagline}>
          Where meaningful connections{'\n'}
          <Text style={styles.taglineItalic}>bloom into something beautiful</Text>
        </Text>

        <TouchableOpacity
          style={styles.btnPrimary}
          onPress={() => navigation.navigate('SignUp')}
        >
          <Text style={styles.btnPrimaryText}>BEGIN YOUR JOURNEY</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.btnSecondary}
          onPress={() => navigation.navigate('Login')}
        >
          <Text style={styles.btnSecondaryText}>SIGN IN</Text>
        </TouchableOpacity>

        <Text style={styles.footerText}>💗 Thousands of love stories started here</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fdf8f4',
  },
  topSection: {
    flex: 1,
    backgroundColor: '#f7e0e6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardStack: {
    width: 220,
    height: 280,
    position: 'relative',
  },
  previewCard: {
    position: 'absolute',
    width: 200,
    height: 260,
    borderRadius: 20,
    backgroundColor: 'white',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#c9607a',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.2,
    shadowRadius: 20,
    elevation: 5,
  },
  cardBack: {
    top: 20,
    left: 20,
    transform: [{ rotate: '6deg' }],
    opacity: 0.7,
  },
  cardFront: {
    top: 0,
    left: 0,
    transform: [{ rotate: '-3deg' }],
  },
  previewAvatar: {
    fontSize: 60,
    marginBottom: 10,
    opacity: 0.5,
  },
  previewName: {
    fontFamily: 'serif',
    fontSize: 20,
    fontWeight: '600',
    color: '#2c1a22',
    marginBottom: 4,
  },
  previewBio: {
    fontSize: 13,
    color: '#9a7d85',
  },
  matchBadge: {
    position: 'absolute',
    top: 10,
    right: -10,
    backgroundColor: 'white',
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 8,
    shadowColor: '#c9607a',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 10,
    elevation: 3,
  },
  matchBadgeText: {
    fontSize: 12,
    color: '#c9607a',
    fontWeight: '600',
  },
  bottomSection: {
    flex: 1,
    padding: 30,
    justifyContent: 'center',
  },
  eyebrow: {
    fontSize: 12,
    letterSpacing: 3,
    color: '#c9a96e',
    textTransform: 'uppercase',
    marginBottom: 10,
    fontWeight: '500',
  },
  logo: {
    fontFamily: 'serif',
    fontSize: 56,
    fontWeight: '700',
    color: '#2c1a22',
    lineHeight: 54,
    marginBottom: 14,
    letterSpacing: -1,
  },
  divider: {
    color: '#c9a96e',
    fontSize: 14,
    letterSpacing: 6,
    marginBottom: 14,
    opacity: 0.8,
  },
  tagline: {
    fontSize: 16,
    color: '#9a7d85',
    lineHeight: 24,
    marginBottom: 30,
  },
  taglineItalic: {
    fontStyle: 'italic',
    color: '#c9607a',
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
    marginBottom: 20,
  },
  btnSecondaryText: {
    color: '#c9607a',
    fontSize: 14,
    fontWeight: '600',
    letterSpacing: 1.5,
  },
  footerText: {
    fontSize: 12,
    color: '#9a7d85',
    textAlign: 'center',
  },
});