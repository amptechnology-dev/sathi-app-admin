import AsyncStorage from '@react-native-async-storage/async-storage';

// Store both token and user
export const storeSession = async (token, user) => {
  try {
    if (!token || !user) {
      throw new Error('Missing token or user data');
    }

    await AsyncStorage.multiSet([
      ['userToken', token],
      ['userData', JSON.stringify(user)],
    ]);
  } catch (e) {
    console.error('Saving session failed', e);
  }
};

export const getToken = async () => {
  try {
    return await AsyncStorage.getItem('userToken');
  } catch (e) {
    console.error('Fetching token failed', e);
    return null;
  }
};

export const getUser = async () => {
  try {
    const data = await AsyncStorage.getItem('userData');
    return data ? JSON.parse(data) : null;
  } catch (e) {
    console.error('Fetching user failed', e);
    return null;
  }
};

export const removeSession = async () => {
  try {
    await AsyncStorage.multiRemove(['userToken', 'userData']);
  } catch (e) {
    console.error('Removing session failed', e);
  }
};
