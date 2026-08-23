export const getStorageItem = (key, defaultValue) => {
  try {
    const item = localStorage.getItem(`roomly_${key}`);
    return item ? JSON.parse(item) : defaultValue;
  } catch (error) {
    console.error(`Error reading ${key} from localStorage`, error);
    return defaultValue;
  }
};

export const setStorageItem = (key, value) => {
  try {
    localStorage.setItem(`roomly_${key}`, JSON.stringify(value));
  } catch (error) {
    console.error(`Error saving ${key} to localStorage`, error);
  }
};

export const removeStorageItem = (key) => {
  try {
    localStorage.removeItem(`roomly_${key}`);
  } catch (error) {
    console.error(`Error removing ${key} from localStorage`, error);
  }
};

export const clearStorage = () => {
  try {
    const keysToRemove = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith('roomly_')) {
        keysToRemove.push(k);
      }
    }
    keysToRemove.forEach((k) => localStorage.removeItem(k));
  } catch (error) {
    console.error('Error clearing localStorage', error);
  }
};
