import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { storage } from '../../firebase.config';

const uploadFile = async (path: string, uri: string): Promise<string> => {
  const response = await fetch(uri);
  const blob = await response.blob();

  const storageRef = ref(storage, path);
  await uploadBytes(storageRef, blob);

  return getDownloadURL(storageRef);
};

export const uploadProfileImage = async (userId: string, uri: string): Promise<string> => {
  return uploadFile(`avatars/${userId}/avatar.jpg`, uri);
};

export const uploadBarbershopLogo = async (barbershopId: string, uri: string): Promise<string> => {
  return uploadFile(`barbershops/${barbershopId}/logo.jpg`, uri);
};

export const uploadBarbershopCover = async (barbershopId: string, uri: string): Promise<string> => {
  return uploadFile(`barbershops/${barbershopId}/cover.jpg`, uri);
};
