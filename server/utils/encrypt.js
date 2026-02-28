const CryptoJS = require('crypto-js');
const KEY = process.env.ENCRYPTION_KEY || 'fallback_key_32chars_minimum!!';

const encrypt = (text) => {
  return CryptoJS.AES.encrypt(text, KEY).toString();
};

const decrypt = (cipherText) => {
  try {
    const bytes = CryptoJS.AES.decrypt(cipherText, KEY);
    return bytes.toString(CryptoJS.enc.Utf8) || cipherText;
  } catch {
    return cipherText; // return as-is if decryption fails
  }
};

module.exports = { encrypt, decrypt };