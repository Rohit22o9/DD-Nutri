import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../theme/colors';

// Screens
import { TodayDietScreen } from '../screens/TodayDietScreen';
import { MealUploadScreen } from '../screens/MealUploadScreen';
import { MacroTrackerScreen } from '../screens/MacroTrackerScreen';
import { FeedbackScreen } from '../screens/FeedbackScreen';
import { ProfileScreen } from '../screens/ProfileScreen';

const Tab = createBottomTabNavigator();

interface RootNavigatorProps {
  onLogout: () => void;
  onSwitchToNutritionist?: () => void;
}

export const RootNavigator = ({ onLogout, onSwitchToNutritionist }: RootNavigatorProps) => {
  return (
    <Tab.Navigator
      initialRouteName="TodayDiet"
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: COLORS.forest,
        tabBarInactiveTintColor: COLORS.muted,
        tabBarStyle: {
          backgroundColor: COLORS.white,
          borderTopWidth: 0,
          height: 64,
          paddingBottom: 8,
          paddingTop: 8,
          shadowColor: '#1A3020',
          shadowOffset: { width: 0, height: -4 },
          shadowOpacity: 0.04,
          shadowRadius: 10,
          elevation: 10,
        },
        tabBarLabelStyle: {
          fontSize: 10,
          fontWeight: '700',
        },
      }}
    >
      <Tab.Screen
        name="TodayDiet"
        component={TodayDietScreen}
        options={{
          tabBarLabel: 'Home',
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons
              name={focused ? 'home' : 'home-outline'}
              size={size}
              color={color}
            />
          ),
        }}
      />

      <Tab.Screen
        name="LogPlate"
        component={MealUploadScreen}
        options={{
          tabBarLabel: 'Log Plate',
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons
              name={focused ? 'camera' : 'camera-outline'}
              size={size}
              color={color}
            />
          ),
        }}
      />

      <Tab.Screen
        name="Macros"
        component={MacroTrackerScreen}
        options={{
          tabBarLabel: 'Macros',
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons
              name={focused ? 'pie-chart' : 'pie-chart-outline'}
              size={size}
              color={color}
            />
          ),
        }}
      />

      <Tab.Screen
        name="Feedback"
        component={FeedbackScreen}
        options={{
          tabBarLabel: 'Dietitian',
          tabBarBadge: 2,
          tabBarBadgeStyle: {
            backgroundColor: COLORS.orange,
            color: COLORS.white,
            fontSize: 9,
            fontWeight: '800',
          },
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons
              name={focused ? 'chatbubbles' : 'chatbubbles-outline'}
              size={size}
              color={color}
            />
          ),
        }}
      />

      <Tab.Screen
        name="Profile"
        options={{
          tabBarLabel: 'Profile',
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons
              name={focused ? 'person' : 'person-outline'}
              size={size}
              color={color}
            />
          ),
        }}
      >
        {() => (
          <ProfileScreen
            onLogout={onLogout}
            onSwitchToNutritionist={onSwitchToNutritionist}
          />
        )}
      </Tab.Screen>
    </Tab.Navigator>
  );
};
