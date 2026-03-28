import {
  signInWithPhoneNumber,
  RecaptchaVerifier,
  GoogleAuthProvider,
  signInWithPopup,
  signOut as firebaseSignOut,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInAnonymously,
  updateProfile,
} from 'firebase/auth';
import { auth } from './config';

// ─── Recaptcha (invisible) ─────────────────────────────────────────────────
export const setupRecaptcha = (containerId = 'recaptcha-container') => {
  if (window.recaptchaVerifier) {
    try { window.recaptchaVerifier.clear(); } catch {}
    window.recaptchaVerifier = null;
  }
  window.recaptchaVerifier = new RecaptchaVerifier(auth, containerId, {
    size: 'invisible',
    callback: () => {},
    'expired-callback': () => { window.recaptchaVerifier = null; },
  });
  return window.recaptchaVerifier;
};

// ─── Phone OTP ─────────────────────────────────────────────────────────────
export const sendOTP = async (phoneNumber) => {
  const appVerifier = setupRecaptcha();
  const confirmationResult = await signInWithPhoneNumber(auth, phoneNumber, appVerifier);
  window.confirmationResult = confirmationResult;
  return confirmationResult;
};

export const verifyOTP = async (otp) => {
  if (!window.confirmationResult) throw new Error('No OTP session. Please request OTP again.');
  const result = await window.confirmationResult.confirm(otp);
  return result.user;
};

// ─── Email / Password ──────────────────────────────────────────────────────
export const signUpWithEmail = async (email, password, displayName) => {
  const result = await createUserWithEmailAndPassword(auth, email, password);
  if (displayName) {
    await updateProfile(result.user, { displayName });
  }
  return result.user;
};

export const signInWithEmail = async (email, password) => {
  const result = await signInWithEmailAndPassword(auth, email, password);
  return result.user;
};

// ─── Google Sign-In ────────────────────────────────────────────────────────
export const signInWithGoogle = async () => {
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  const result = await signInWithPopup(auth, provider);
  return result.user;
};

// ─── Guest / Anonymous ─────────────────────────────────────────────────────
export const signInAsGuest = async () => {
  const result = await signInAnonymously(auth);
  return result.user;
};

// ─── Sign Out ──────────────────────────────────────────────────────────────
export const signOut = async () => {
  await firebaseSignOut(auth);
};
