import React from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { LinearGradient } from 'expo-linear-gradient';
import { Home, Compass, Plus, CalendarDays, User } from 'lucide-react-native';
import { HomeStack } from './HomeStack';
import { ExploreScreen } from '../screens/main/ExploreScreen';
import { ScannerScreen } from '../screens/main/ScannerScreen';
import { BookingScreen } from '../screens/main/BookingScreen';
import { ProfileScreen } from '../screens/main/ProfileScreen';
import { EditProfileScreen } from '../screens/profile/EditProfileScreen';
import { ChangePasswordScreen } from '../screens/profile/ChangePasswordScreen';
import { NotificationSettingsScreen } from '../screens/profile/NotificationSettingsScreen';
import { HistoryScreen } from '../screens/profile/HistoryScreen';
import { Colors } from '../constants/colors';
import { FontSize } from '../constants/fonts';
import { Spacing } from '../constants/spacing';
import type { MainTabParamList, ProfileStackParamList } from '../types/navigation.types';

const Tab = createBottomTabNavigator<MainTabParamList>();
const ProfileStack = createNativeStackNavigator<ProfileStackParamList>();

const ProfileStackNavigator: React.FC = () => (
  <ProfileStack.Navigator
    screenOptions={{
      headerShown: false,
      animation: 'slide_from_right',
      contentStyle: { backgroundColor: '#0A0A0A' },
    }}
  >
    <ProfileStack.Screen name="ProfileMain" component={ProfileScreen} />
    <ProfileStack.Screen name="EditProfile" component={EditProfileScreen} />
    <ProfileStack.Screen name="ChangePassword" component={ChangePasswordScreen} />
    <ProfileStack.Screen name="NotificationSettings" component={NotificationSettingsScreen} />
    <ProfileStack.Screen name="History" component={HistoryScreen} />
  </ProfileStack.Navigator>
);

const ScannerButton: React.FC<{ onPress: () => void }> = ({ onPress }) => (
  <TouchableOpacity onPress={onPress} style={styles.scannerButtonContainer} activeOpacity={0.8}>
    <LinearGradient
      colors={[Colors.goldGradientStart, Colors.goldGradientEnd]}
      style={styles.scannerButton}
    >
      <Plus size={28} color={Colors.white} strokeWidth={3} />
    </LinearGradient>
  </TouchableOpacity>
);

export const MainTabs: React.FC = () => {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: styles.tabBar,
        tabBarActiveTintColor: Colors.tabActive,
        tabBarInactiveTintColor: Colors.tabInactive,
        tabBarLabelStyle: styles.tabLabel,
      }}
    >
      <Tab.Screen
        name="HomeTab"
        component={HomeStack}
        options={{
          tabBarLabel: 'Carteira',
          tabBarIcon: ({ color, size }) => <Home size={size} color={color} />,
        }}
      />
      <Tab.Screen
        name="Explore"
        component={ExploreScreen}
        options={{
          tabBarLabel: 'Explorar',
          tabBarIcon: ({ color, size }) => <Compass size={size} color={color} />,
        }}
      />
      <Tab.Screen
        name="Scanner"
        component={ScannerScreen}
        options={{
          tabBarLabel: '',
          tabBarIcon: () => null,
          tabBarButton: (props) => (
            <ScannerButton onPress={() => props.onPress?.({} as any)} />
          ),
        }}
      />
      <Tab.Screen
        name="Booking"
        component={BookingScreen}
        options={{
          tabBarLabel: 'Agendar',
          tabBarIcon: ({ color, size }) => (
            <CalendarDays size={size} color={Colors.tabInactive} />
          ),
          tabBarLabelStyle: { ...styles.tabLabel, color: Colors.tabInactive },
        }}
      />
      <Tab.Screen
        name="ProfileTab"
        component={ProfileStackNavigator}
        options={{
          tabBarLabel: 'Perfil',
          tabBarIcon: ({ color, size }) => <User size={size} color={color} />,
        }}
      />
    </Tab.Navigator>
  );
};

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: Colors.tabBarBackground,
    borderTopColor: Colors.tabBarBorder,
    borderTopWidth: 1,
    height: 85,
    paddingBottom: Spacing.lg,
    paddingTop: Spacing.sm,
  },
  tabLabel: {
    fontSize: FontSize.xs,
    marginTop: 2,
  },
  scannerButtonContainer: {
    top: -20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scannerButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: Colors.gold,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 8,
  },
});
