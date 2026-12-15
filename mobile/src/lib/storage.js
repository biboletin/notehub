import * as SecureStore from 'expo-secure-store';

export const KEYS = { token: 'nh_token', baseUrl: 'nh_base_url', lang: 'nh_lang' };

export const getItem = (key) => SecureStore.getItemAsync(key);

export const setItem = (key, value) =>
    value == null ? SecureStore.deleteItemAsync(key) : SecureStore.setItemAsync(key, value);
