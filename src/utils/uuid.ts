import { isClient } from '@/utils';

export const uuid = (lowercase = false) => {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c: any) => {
    const r = (Math.random() * 16) | 0;
    const result = (c === 'x' ? r : (r & 0x3) | 0x8).toString(16);
    return lowercase ? result : result.toUpperCase();
  });
};

export const readUUID = () => {
  const UUID = uuid();
  if (isClient()) {
    if (localStorage.getItem('_uuid')) {
      return localStorage.getItem('_uuid');
    } else {
      localStorage.setItem('_uuid', UUID);
      return UUID;
    }
  } else {
    return UUID;
  }
};
