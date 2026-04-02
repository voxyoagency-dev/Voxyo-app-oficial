import React, { useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, LogBox } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { AppNavigator } from './src/navigation/AppNavigator';
import { useAuthStore } from './src/store/useAuthStore';
import { useCardsStore } from './src/store/useCardsStore';

LogBox.ignoreLogs(['Reanimated', 'ViewPropTypes']);

export default function App() {
  const { loadPersistedState } = useAuthStore();
  const { loadPersistedCards } = useCardsStore();

  useEffect(() => {
    loadPersistedState().catch((e) => {
      console.error('Erro ao carregar auth:', e);
    });
    loadPersistedCards().catch(() => {});
  }, []);

  return (
    <GestureHandlerRootView style={styles.container}>
      <StatusBar style="light" />
      <AppNavigator />
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0A0A0A',
  },
});
