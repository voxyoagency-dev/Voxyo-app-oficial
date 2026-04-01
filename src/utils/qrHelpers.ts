export const generateBarbershopQRData = (barbershopId: string): string => {
  return JSON.stringify({
    type: 'barbershop',
    id: barbershopId,
    app: 'voxyo-agency',
  });
};

export const generateUserQRData = (userId: string, barbershopId: string, token: string): string => {
  return JSON.stringify({
    type: 'user_card',
    userId,
    barbershopId,
    token,
    app: 'voxyo-agency',
    timestamp: Date.now(),
  });
};

export interface ParsedQRData {
  type: 'barbershop' | 'user_card';
  id?: string;
  userId?: string;
  barbershopId?: string;
  token?: string;
  app?: string;
  timestamp?: number;
}

export const parseQRData = (data: string): ParsedQRData | null => {
  try {
    const parsed = JSON.parse(data);
    if (parsed.app !== 'voxyo-agency') return null;
    return parsed as ParsedQRData;
  } catch {
    return null;
  }
};

export const isValidBarbershopQR = (data: ParsedQRData | null): boolean => {
  return data !== null && data.type === 'barbershop' && typeof data.id === 'string';
};

export const isValidUserQR = (data: ParsedQRData | null): boolean => {
  return (
    data !== null &&
    data.type === 'user_card' &&
    typeof data.userId === 'string' &&
    typeof data.barbershopId === 'string' &&
    typeof data.token === 'string'
  );
};
