import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated, Easing } from 'react-native';
import { Colors } from '../../constants/colors';
import { FontSize, FontWeight } from '../../constants/fonts';
import { useAuthStore } from '../../store/useAuthStore';
import type { AuthScreenProps } from '../../types/navigation.types';

export const SplashScreen: React.FC<AuthScreenProps<'Splash'>> = ({ navigation }) => {
  const logoOpacity = useRef(new Animated.Value(0)).current;
  const logoScale = useRef(new Animated.Value(0.8)).current;
  const taglineOpacity = useRef(new Animated.Value(0)).current;
  const { loadPersistedState } = useAuthStore();

  useEffect(() => {
    Animated.parallel([
      Animated.timing(logoOpacity, {
        toValue: 1,
        duration: 800,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      }),
      Animated.timing(logoScale, {
        toValue: 1,
        duration: 800,
        easing: Easing.out(Easing.back(1.5)),
        useNativeDriver: true,
      }),
    ]).start();

    Animated.timing(taglineOpacity, {
      toValue: 1,
      duration: 600,
      delay: 600,
      useNativeDriver: true,
    }).start();

    const init = async () => {
      await loadPersistedState();
      await new Promise((r) => setTimeout(r, 2500));

      const state = useAuthStore.getState();
      if (state.isAuthenticated) {
        navigation.reset({ index: 0, routes: [{ name: 'Auth' }] });
      } else if (state.isOnboardingComplete) {
        navigation.reset({ index: 0, routes: [{ name: 'Auth' }] });
      } else {
        navigation.reset({ index: 0, routes: [{ name: 'Onboarding' }] });
      }
    };

    init();
  }, []);

  return (
    <View style={styles.container}>
      <Animated.View style={[styles.logoContainer, { opacity: logoOpacity, transform: [{ scale: logoScale }] }]}>
        <Text style={styles.logoText}>Voxyo</Text>
        <Text style={styles.logoSubText}>Agency</Text>
      </Animated.View>
      <Animated.View style={[styles.taglineContainer, { opacity: taglineOpacity }]}>
        <Text style={styles.tagline}>A tua barbearia. Os teus premios.</Text>
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoContainer: {
    alignItems: 'center',
  },
  logoText: {
    fontSize: 48,
    fontWeight: FontWeight.extrabold,
    color: Colors.gold,
    letterSpacing: 3,
  },
  logoSubText: {
    fontSize: FontSize.xl,
    fontWeight: FontWeight.medium,
    color: Colors.textSecondary,
    letterSpacing: 6,
    marginTop: -4,
  },
  taglineContainer: {
    position: 'absolute',
    bottom: 100,
  },
  tagline: {
    color: Colors.textSecondary,
    fontSize: FontSize.base,
    fontStyle: 'italic',
  },
});
