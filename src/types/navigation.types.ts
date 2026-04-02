import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { CompositeScreenProps, NavigatorScreenParams } from '@react-navigation/native';

// Auth Stack
export type AuthStackParamList = {
  Splash: undefined;
  Onboarding: undefined;
  Auth: undefined;
  SignUpStep1: undefined;
  SignUpStep2: {
    nome: string;
    apelido: string;
    dataNascimento: string;
    telemovel: string;
    indicativo: string;
  };
  OTPVerification: {
    telemovel: string;
    indicativo: string;
    isNewUser: boolean;
  };
  SignIn: undefined;
};

// Home Stack (inside Wallet tab)
export type HomeStackParamList = {
  Wallet: undefined;
  CardDetail: { cardId: string };
  BarbershopDetail: { barbershopId: string };
};

// Profile Stack
export type ProfileStackParamList = {
  ProfileMain: undefined;
  EditProfile: undefined;
  ChangePassword: undefined;
  NotificationSettings: undefined;
  History: undefined;
};

// Admin Stack
export type AdminStackParamList = {
  AdminDashboard: undefined;
  AdminScan: undefined;
  AdminCardSetup: undefined;
  AdminClients: undefined;
  AdminQRCode: undefined;
};

// Main Tab Navigator
export type MainTabParamList = {
  HomeTab: NavigatorScreenParams<HomeStackParamList>;
  Explore: undefined;
  Booking: undefined;
  ProfileTab: NavigatorScreenParams<ProfileStackParamList>;
};

// Root Navigator
export type RootStackParamList = {
  AuthStack: NavigatorScreenParams<AuthStackParamList>;
  MainTabs: NavigatorScreenParams<MainTabParamList>;
  AdminStack: NavigatorScreenParams<AdminStackParamList>;
  Scanner: undefined;
};

// Screen Props
export type AuthScreenProps<T extends keyof AuthStackParamList> =
  NativeStackScreenProps<AuthStackParamList, T>;

export type HomeScreenProps<T extends keyof HomeStackParamList> =
  CompositeScreenProps<
    NativeStackScreenProps<HomeStackParamList, T>,
    BottomTabScreenProps<MainTabParamList>
  >;

export type ProfileScreenProps<T extends keyof ProfileStackParamList> =
  NativeStackScreenProps<ProfileStackParamList, T>;

export type AdminScreenProps<T extends keyof AdminStackParamList> =
  NativeStackScreenProps<AdminStackParamList, T>;

export type MainTabProps<T extends keyof MainTabParamList> =
  BottomTabScreenProps<MainTabParamList, T>;
