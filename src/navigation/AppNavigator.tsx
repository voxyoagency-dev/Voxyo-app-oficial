import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { AuthStack } from './AuthStack';
import { MainTabs } from './MainTabs';
import { ScannerScreen } from '../screens/main/ScannerScreen';
import { AdminDashboardScreen } from '../screens/admin/AdminDashboardScreen';
import { AdminScanScreen } from '../screens/admin/AdminScanScreen';
import { AdminCardSetupScreen } from '../screens/admin/AdminCardSetupScreen';
import { AdminClientsScreen } from '../screens/admin/AdminClientsScreen';
import { AdminQRCodeScreen } from '../screens/admin/AdminQRCodeScreen';
import { useAuthStore } from '../store/useAuthStore';
import type { RootStackParamList, AdminStackParamList } from '../types/navigation.types';

const RootStack = createNativeStackNavigator<RootStackParamList>();
const AdminStackNav = createNativeStackNavigator<AdminStackParamList>();

const AdminStackNavigator: React.FC = () => (
  <AdminStackNav.Navigator
    screenOptions={{
      headerShown: false,
      animation: 'slide_from_right',
      contentStyle: { backgroundColor: '#0A0A0A' },
    }}
  >
    <AdminStackNav.Screen name="AdminDashboard" component={AdminDashboardScreen} />
    <AdminStackNav.Screen name="AdminScan" component={AdminScanScreen} />
    <AdminStackNav.Screen name="AdminCardSetup" component={AdminCardSetupScreen} />
    <AdminStackNav.Screen name="AdminClients" component={AdminClientsScreen} />
    <AdminStackNav.Screen name="AdminQRCode" component={AdminQRCodeScreen} />
  </AdminStackNav.Navigator>
);

export const AppNavigator: React.FC = () => {
  const { isAuthenticated, isProfessionalMode } = useAuthStore();

  return (
    <NavigationContainer>
      <RootStack.Navigator screenOptions={{ headerShown: false }}>
        {!isAuthenticated ? (
          <RootStack.Screen name="AuthStack" component={AuthStack} />
        ) : isProfessionalMode ? (
          <RootStack.Screen name="AdminStack" component={AdminStackNavigator} />
        ) : (
          <>
            <RootStack.Screen name="MainTabs" component={MainTabs} />
            <RootStack.Screen
              name="Scanner"
              component={ScannerScreen}
              options={{
                animation: 'slide_from_bottom',
                presentation: 'modal',
              }}
            />
          </>
        )}
      </RootStack.Navigator>
    </NavigationContainer>
  );
};
