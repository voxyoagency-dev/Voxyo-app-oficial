import React from 'react';
import { View, StyleSheet, TouchableOpacity, Platform, Text } from 'react-native';
import { createMaterialTopTabNavigator, MaterialTopTabBarProps } from '@react-navigation/material-top-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useNavigation } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { Home, Compass, Plus, CalendarDays, User } from 'lucide-react-native';
import { HomeStack } from './HomeStack';
import { ExploreScreen } from '../screens/main/ExploreScreen';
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

const Tab = createMaterialTopTabNavigator<MainTabParamList>();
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

const tabConfig: Record<string, { label: string; icon: any; disabled?: boolean }> = {
  HomeTab: { label: 'Carteira', icon: Home },
  Explore: { label: 'Explorar', icon: Compass },
  Booking: { label: 'Agendar', icon: CalendarDays },
  ProfileTab: { label: 'Perfil', icon: User },
};

const CustomTabBar: React.FC<MaterialTopTabBarProps> = ({ state, navigation }) => {
  const rootNavigation = useNavigation<any>();

  // Insert the scanner button between index 1 (Explore) and index 2 (Booking)
  const leftTabs = state.routes.slice(0, 2);
  const rightTabs = state.routes.slice(2);

  const renderTab = (route: typeof state.routes[0], index: number) => {
    const config = tabConfig[route.name];
    if (!config) return null;

    const isFocused = state.index === index;
    const color = config.disabled ? Colors.tabInactive : (isFocused ? Colors.tabActive : Colors.tabInactive);
    const IconComponent = config.icon;

    return (
      <TouchableOpacity
        key={route.key}
        onPress={() => {
          if (!config.disabled && !isFocused) {
            navigation.navigate(route.name);
          }
        }}
        style={styles.tabItem}
        activeOpacity={0.7}
      >
        <IconComponent size={22} color={color} />
        <Text style={[styles.tabLabel, { color }]}>{config.label}</Text>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.tabBar}>
      {leftTabs.map((route, i) => renderTab(route, i))}

      {/* Center scanner button */}
      <TouchableOpacity
        style={styles.scannerButtonWrapper}
        onPress={() => rootNavigation.navigate('Scanner')}
        activeOpacity={0.8}
      >
        <LinearGradient
          colors={[Colors.goldGradientStart, Colors.goldGradientEnd]}
          style={styles.scannerButton}
        >
          <Plus size={28} color={Colors.white} strokeWidth={3} />
        </LinearGradient>
      </TouchableOpacity>

      {rightTabs.map((route, i) => renderTab(route, i + 2))}
    </View>
  );
};

export const MainTabs: React.FC = () => {
  return (
    <Tab.Navigator
      tabBarPosition="bottom"
      tabBar={(props) => <CustomTabBar {...props} />}
      screenOptions={{
        swipeEnabled: true,
        animationEnabled: true,
        lazy: true,
      }}
    >
      <Tab.Screen name="HomeTab" component={HomeStack} />
      <Tab.Screen name="Explore" component={ExploreScreen} />
      <Tab.Screen name="Booking" component={BookingScreen} />
      <Tab.Screen name="ProfileTab" component={ProfileStackNavigator} />
    </Tab.Navigator>
  );
};

const styles = StyleSheet.create({
  tabBar: {
    flexDirection: 'row',
    backgroundColor: Colors.tabBarBackground,
    borderTopColor: Colors.tabBarBorder,
    borderTopWidth: 1,
    height: 85,
    paddingBottom: Platform.OS === 'ios' ? Spacing.lg : Spacing.sm,
    alignItems: 'center',
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: Spacing.sm,
  },
  tabLabel: {
    fontSize: FontSize.xs,
    marginTop: 4,
  },
  scannerButtonWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: -30,
    width: 64,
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
