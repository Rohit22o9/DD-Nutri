import React, { useEffect, useState } from 'react';
import { View, StyleSheet, ActivityIndicator } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { NavigationContainer } from '@react-navigation/native';
import { COLORS } from './src/theme/colors';
import { storage } from './src/services/storage';

// Screens & Navigator
import { SplashScreen } from './src/screens/SplashScreen';
import { LoginScreen } from './src/screens/LoginScreen';
import { RootNavigator } from './src/navigation/RootNavigator';

export default function App() {
  const [showSplash, setShowSplash] = useState(true);
  const [loading, setLoading] = useState(true);
  const [token, setToken] = useState<string | null>(null);
  const [profile, setProfile] = useState<any | null>(null);

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const storedToken = await storage.getAuthToken();
        const storedProfile = await storage.getProfile();
        if (storedToken && storedProfile) {
          setToken(storedToken);
          setProfile(storedProfile);
        }
      } catch (err) {
        await storage.clearAuth();
      } finally {
        setLoading(false);
      }
    };

    checkAuth();
  }, []);

  const handleLoginSuccess = (newToken: string, newProfile: any) => {
    setToken(newToken);
    setProfile(newProfile);
  };

  const handleLogout = async () => {
    await storage.clearAuth();
    setToken(null);
    setProfile(null);
  };

  if (showSplash) {
    return <SplashScreen onFinish={() => setShowSplash(false)} />;
  }

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={COLORS.forest} />
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      {!token || !profile ? (
        <LoginScreen onLoginSuccess={handleLoginSuccess} />
      ) : (
        <NavigationContainer>
          <RootNavigator onLogout={handleLogout} />
        </NavigationContainer>
      )}
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    backgroundColor: COLORS.cream,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
