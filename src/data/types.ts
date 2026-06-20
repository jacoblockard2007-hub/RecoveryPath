// src/data/types.ts
export interface RecoveryProfile {
  id: string;
  name: string;
  icon: string;
  startDate: string; // ISO string
  reasons: string[];
  emergencyContacts: EmergencyContact[];
  createdAt: string;
}

export interface EmergencyContact {
  id: string;
  name: string;
  phone: string;
}

export interface CravingEntry {
  id: string;
  profileId: string;
  intensity: number; // 1-10
  trigger: string;
  notes: string;
  timestamp: string;
  resisted: boolean;
}

export interface JournalEntry {
  id: string;
  profileId: string;
  mood: number; // 1-5
  content: string;
  timestamp: string;
}

export const MILESTONES = [
  { days: 1, label: '24 Hours', emoji: '🌱' },
  { days: 3, label: '3 Days', emoji: '💪' },
  { days: 7, label: '1 Week', emoji: '⭐' },
  { days: 14, label: '2 Weeks', emoji: '🔥' },
  { days: 30, label: '1 Month', emoji: '🏆' },
  { days: 60, label: '2 Months', emoji: '💎' },
  { days: 90, label: '3 Months', emoji: '🦁' },
  { days: 180, label: '6 Months', emoji: '🌈' },
  { days: 365, label: '1 Year', emoji: '👑' },
  { days: 730, label: '2 Years', emoji: '🏔️' },
  { days: 1095, label: '3 Years', emoji: '🌟' },
  { days: 1825, label: '5 Years', emoji: '🎖️' },
];

export const PROFILE_ICONS = [
  '🚭', '🍷', '📱', '🎰', '🛒', '🍔', '💊', '🎮', '☕', '🧘',
  '🏃', '📚', '🎵', '🌿', '💪', '❤️',
];
