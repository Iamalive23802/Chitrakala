import React from 'react';
import { View, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '@/context/AuthContext';
import { HomePage } from '@/components/HomePage';

export default function HomeScreen() {
  const router = useRouter();
  const { state, logout } = useAuth();

  const handleLogout = async () => {
    await logout();
    router.replace('/login');
  };

  const handleNavigate = (screen: string) => {
    if (screen === 'profile') {
      router.push('/profile');
    }
  };

  if (!state.user) {
    return (
      <View style={styles.container}>
        <View style={styles.center} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <HomePage user={state.user} onLogout={handleLogout} onNavigate={handleNavigate} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#221015', // backgroundDark
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
