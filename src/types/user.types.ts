export interface User {
  id: string;
  nome: string;
  apelido: string;
  email: string;
  telemovel: string;
  indicativo: string;
  dataNascimento: string;
  fotoPerfil: string | null;
  isProfessional: boolean;
  barbershopId: string | null;
  receberComunicacoes: boolean;
  notificacoes: NotificationPreferences;
  createdAt: string;
  updatedAt: string;
}

export interface NotificationPreferences {
  novosCarimbos: boolean;
  premiosProntos: boolean;
  promocoes: boolean;
  lembreteAniversario: boolean;
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  isOnboardingComplete: boolean;
}
