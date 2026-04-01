import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  updatePassword,
  sendPasswordResetEmail,
  EmailAuthProvider,
  reauthenticateWithCredential,
  deleteUser,
} from 'firebase/auth';
import { doc, setDoc, getDoc, updateDoc, deleteDoc } from 'firebase/firestore';
import { auth, db } from '../../firebase.config';
import type { User, NotificationPreferences } from '../types/user.types';

export const registerUser = async (
  email: string,
  password: string,
  userData: Omit<User, 'id' | 'createdAt' | 'updatedAt' | 'isProfessional' | 'barbershopId' | 'notificacoes'>
): Promise<User> => {
  const credential = await createUserWithEmailAndPassword(auth, email, password);
  const uid = credential.user.uid;

  const now = new Date().toISOString();
  const defaultNotifs: NotificationPreferences = {
    novosCarimbos: true,
    premiosProntos: true,
    promocoes: true,
    lembreteAniversario: true,
  };
  const user: User = {
    id: uid,
    ...userData,
    isProfessional: false,
    barbershopId: null,
    notificacoes: defaultNotifs,
    createdAt: now,
    updatedAt: now,
  };

  await setDoc(doc(db, 'users', uid), user);
  return user;
};

export const loginUser = async (email: string, password: string): Promise<User> => {
  const credential = await signInWithEmailAndPassword(auth, email, password);
  const uid = credential.user.uid;

  const snap = await getDoc(doc(db, 'users', uid));
  if (!snap.exists()) throw new Error('Utilizador nao encontrado');
  return snap.data() as User;
};

export const logoutUser = async (): Promise<void> => {
  await signOut(auth);
};

export const changePassword = async (currentPassword: string, newPassword: string): Promise<void> => {
  const user = auth.currentUser;
  if (!user || !user.email) throw new Error('Utilizador nao autenticado');

  const credential = EmailAuthProvider.credential(user.email, currentPassword);
  await reauthenticateWithCredential(user, credential);
  await updatePassword(user, newPassword);
};

export const resetPassword = async (email: string): Promise<void> => {
  await sendPasswordResetEmail(auth, email);
};

export const getUserProfile = async (userId: string): Promise<User | null> => {
  const snap = await getDoc(doc(db, 'users', userId));
  if (!snap.exists()) return null;
  return snap.data() as User;
};

export const updateUserProfile = async (userId: string, data: Partial<User>): Promise<void> => {
  await updateDoc(doc(db, 'users', userId), { ...data, updatedAt: new Date().toISOString() });
};

export const deleteAccount = async (userId: string): Promise<void> => {
  await deleteDoc(doc(db, 'users', userId));
  const user = auth.currentUser;
  if (user) await deleteUser(user);
};
