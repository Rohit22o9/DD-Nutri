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
import { NutritionistDashboardScreen } from './src/screens/NutritionistDashboardScreen';

export default function App() {
  const [showSplash, setShowSplash] = useState(true);
  const [loading, setLoading] = useState(true);
  const [token, setToken] = useState<string | null>(null);
  const [profile, setProfile] = useState<any | null>(null);
  const [isNutritionistMode, setIsNutritionistMode] = useState(false);

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const storedToken = await storage.getAuthToken();
        const storedProfile = await storage.getProfile();
        if (storedToken && storedProfile) {
          setToken(storedToken);
          setProfile(storedProfile);
          if (storedProfile.role === 'nutritionist') {
            setIsNutritionistMode(true);
          }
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
    if (newProfile?.role === 'nutritionist') {
      setIsNutritionistMode(true);
    } else {
      setIsNutritionistMode(false);
    }
  };

  const handleLogout = async () => {
    await storage.clearAuth();
    setToken(null);
    setProfile(null);
    setIsNutritionistMode(false);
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
      ) : isNutritionistMode ? (
        <NutritionistDashboardScreen
          onSwitchToPatientApp={() => setIsNutritionistMode(false)}
          onLogout={handleLogout}
        />
      ) : (
        <NavigationContainer>
          <RootNavigator
            onLogout={handleLogout}
            onSwitchToNutritionist={() => setIsNutritionistMode(true)}
          />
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
