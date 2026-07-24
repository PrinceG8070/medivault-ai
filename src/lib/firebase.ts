import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut as fbSignOut } from 'firebase/auth';
import { UserProfile, UserRole } from './types';

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY || 'demo-key',
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN || 'demo.firebaseapp.com',
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || 'demo-project',
};

// Initialize Firebase conditionally
const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

// Local Storage Session Helper for Mock / Fallback Mode
const MOCK_STORAGE_KEY = 'medivault_user_session';

export function getStoredUser(): UserProfile | null {
  if (typeof window === 'undefined') return null;
  const stored = localStorage.getItem('medivault_user_profile') || localStorage.getItem(MOCK_STORAGE_KEY);
  if (!stored) return null;
  try {
    return JSON.parse(stored);
  } catch {
    return null;
  }
}

export function setStoredUser(user: UserProfile) {
  if (typeof window === 'undefined') return;
  localStorage.setItem(MOCK_STORAGE_KEY, JSON.stringify(user));
  localStorage.setItem('medivault_user_profile', JSON.stringify(user));
  window.dispatchEvent(new Event('medivault_user_updated'));
}

export function clearStoredUser() {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(MOCK_STORAGE_KEY);
  localStorage.removeItem('medivault_user_profile');
  window.dispatchEvent(new Event('medivault_user_updated'));
}

export async function logoutUser() {
  clearStoredUser();
  try {
    await fbSignOut(auth);
  } catch (e) {
    // Ignore signout errors in fallback mode
  }
}

export async function loginWithMockOrFirebase(email: string, role: UserRole): Promise<UserProfile> {
  // Format clean display name from email (e.g. suraj.sharma@gmail.com -> Suraj Sharma)
  const rawPrefix = email.split('@')[0] || '';
  const formattedName = rawPrefix
    .replace(/[._-]/g, ' ')
    .split(' ')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ') || (role === 'DOCTOR' ? 'Dr. Sarah Jenkins' : 'New Patient');

  const user: UserProfile = {
    id: `usr_${Math.random().toString(36).substring(2, 9)}`,
    email,
    name: role === 'DOCTOR' && !formattedName.startsWith('Dr.') ? `Dr. ${formattedName}` : formattedName,
    role,
    patientId: role === 'PATIENT' ? 'MV-8942-X7' : undefined,
    avatarUrl: `https://api.dicebear.com/7.x/avataaars/svg?seed=${email}`,
  };
  setStoredUser(user);
  return user;
}

