export interface LoyaltyCard {
  id: string;
  userId: string;
  userName: string;
  barbershopId: string;
  barbershopNome: string;
  barbershopLogo: string | null;
  currentStamps: number;
  totalStamps: number;
  premio: string;
  isComplete: boolean;
  qrCodeData: string;
  createdAt: string;
  updatedAt: string;
}

export interface Stamp {
  id: string;
  cardId: string;
  userId: string;
  barbershopId: string;
  adminId: string;
  adminNome: string;
  timestamp: string;
}

export interface Prize {
  id: string;
  cardId: string;
  userId: string;
  barbershopId: string;
  premio: string;
  resgatadoEm: string;
}

export interface AppNotification {
  id: string;
  userId: string;
  type: 'stamp' | 'prize' | 'promo' | 'birthday' | 'reminder';
  title: string;
  body: string;
  read: boolean;
  data?: Record<string, string>;
  createdAt: string;
}
