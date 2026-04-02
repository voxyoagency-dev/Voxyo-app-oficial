import {
  collection,
  doc,
  getDoc,
  getDocs,
  addDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  Timestamp,
} from 'firebase/firestore';
import { db } from '../../firebase.config';
import type { LoyaltyCard, Stamp, Prize, AppNotification } from '../types/card.types';
import type { Barbershop } from '../types/barbershop.types';
import type { User } from '../types/user.types';

// --- Users ---

export const getUserProfile = async (userId: string): Promise<User | null> => {
  const snap = await getDoc(doc(db, 'users', userId));
  if (!snap.exists()) return null;
  return { id: snap.id, ...snap.data() } as User;
};

// --- Barbershops ---

export const getBarbershop = async (id: string): Promise<Barbershop | null> => {
  const snap = await getDoc(doc(db, 'barbershops', id));
  if (!snap.exists()) return null;
  return { id: snap.id, ...snap.data() } as Barbershop;
};

export const getAllBarbershops = async (): Promise<Barbershop[]> => {
  const snap = await getDocs(collection(db, 'barbershops'));
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Barbershop);
};

export const createBarbershop = async (data: Barbershop): Promise<void> => {
  await setDoc(doc(db, 'barbershops', data.id), data);
};

export const updateBarbershop = async (id: string, data: Partial<Barbershop>): Promise<void> => {
  await updateDoc(doc(db, 'barbershops', id), { ...data, updatedAt: new Date().toISOString() });
};

// --- Loyalty Cards ---

export const getUserCards = async (userId: string): Promise<LoyaltyCard[]> => {
  const q = query(
    collection(db, 'cards'),
    where('userId', '==', userId),
    orderBy('createdAt', 'desc')
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }) as LoyaltyCard);
};

export const getCard = async (cardId: string): Promise<LoyaltyCard | null> => {
  const snap = await getDoc(doc(db, 'cards', cardId));
  if (!snap.exists()) return null;
  return { id: snap.id, ...snap.data() } as LoyaltyCard;
};

export const createCard = async (cardData: Omit<LoyaltyCard, 'id'>): Promise<LoyaltyCard> => {
  const ref = await addDoc(collection(db, 'cards'), cardData);
  return { id: ref.id, ...cardData } as LoyaltyCard;
};

export const updateCard = async (cardId: string, cardData: Partial<LoyaltyCard>): Promise<void> => {
  await updateDoc(doc(db, 'cards', cardId), { ...cardData, updatedAt: new Date().toISOString() });
};

export const deleteCard = async (cardId: string): Promise<void> => {
  await deleteDoc(doc(db, 'cards', cardId));
};

export const getCardByUserAndBarbershop = async (
  userId: string,
  barbershopId: string
): Promise<LoyaltyCard | null> => {
  const q = query(
    collection(db, 'cards'),
    where('userId', '==', userId),
    where('barbershopId', '==', barbershopId)
  );
  const snap = await getDocs(q);
  if (snap.empty) return null;
  const d = snap.docs[0];
  return { id: d.id, ...d.data() } as LoyaltyCard;
};

export const getCardByUserAndBrand = async (
  userId: string,
  brandName: string
): Promise<LoyaltyCard | null> => {
  const q = query(
    collection(db, 'cards'),
    where('userId', '==', userId),
    where('barbershopNome', '==', brandName)
  );
  const snap = await getDocs(q);
  if (snap.empty) return null;
  const d = snap.docs[0];
  return { id: d.id, ...d.data() } as LoyaltyCard;
};

// --- Stamps ---

export const addStamp = async (stampData: Omit<Stamp, 'id'>): Promise<Stamp> => {
  const ref = await addDoc(collection(db, 'stamps'), stampData);
  return { id: ref.id, ...stampData } as Stamp;
};

export const getCardStamps = async (cardId: string): Promise<Stamp[]> => {
  const q = query(
    collection(db, 'stamps'),
    where('cardId', '==', cardId),
    orderBy('timestamp', 'desc')
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Stamp);
};

// --- Prizes ---

export const redeemPrize = async (prizeData: Omit<Prize, 'id'>): Promise<Prize> => {
  const ref = await addDoc(collection(db, 'prizes'), prizeData);
  return { id: ref.id, ...prizeData } as Prize;
};

export const getUserPrizes = async (userId: string): Promise<Prize[]> => {
  const q = query(
    collection(db, 'prizes'),
    where('userId', '==', userId),
    orderBy('resgatadoEm', 'desc')
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Prize);
};

// --- Notifications ---

export const getUserNotifications = async (userId: string): Promise<AppNotification[]> => {
  const q = query(
    collection(db, 'notifications'),
    where('userId', '==', userId),
    orderBy('createdAt', 'desc')
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }) as AppNotification);
};

export const createNotification = async (notifData: Omit<AppNotification, 'id'>): Promise<void> => {
  await addDoc(collection(db, 'notifications'), notifData);
};

export const markNotificationRead = async (notificationId: string): Promise<void> => {
  await updateDoc(doc(db, 'notifications', notificationId), { read: true });
};

// --- Admin: Barbershop Clients ---

export const getBarbershopClients = async (barbershopId: string): Promise<LoyaltyCard[]> => {
  const q = query(collection(db, 'cards'), where('barbershopId', '==', barbershopId));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }) as LoyaltyCard);
};

export const getBarbershopStampsToday = async (barbershopId: string): Promise<Stamp[]> => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const q = query(
    collection(db, 'stamps'),
    where('barbershopId', '==', barbershopId),
    where('timestamp', '>=', today.toISOString())
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Stamp);
};
