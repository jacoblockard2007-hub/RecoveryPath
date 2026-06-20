// src/services/export.ts
import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';
import { RecoveryProfile, CravingEntry, JournalEntry } from '../data/types';
import {
  getCravingsForProfile,
  getJournalForProfile,
  getStreakDays,
} from '../data/storage';
import { formatDateTime } from '../utils/helpers';

function escapeCsvField(value: string): string {
  if (value.includes(',') || value.includes('"') || value.includes('\n')) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

export async function exportProfileToCSV(profile: RecoveryProfile): Promise<boolean> {
  const cravings = await getCravingsForProfile(profile.id);
  const journal = await getJournalForProfile(profile.id);
  const days = getStreakDays(profile.startDate);

  // Build CSV sections
  const lines: string[] = [];

  // Profile summary
  lines.push('RECOVERY PROFILE SUMMARY');
  lines.push('Field,Value');
  lines.push(`Name,${escapeCsvField(profile.name)}`);
  lines.push(`Start Date,${escapeCsvField(profile.startDate)}`);
  lines.push(`Days Clean,${days}`);
  lines.push(`Reasons,"${profile.reasons.map(r => escapeCsvField(r)).join('; ')}"`);
  lines.push('');

  // Cravings
  lines.push('CRAVING LOG');
  lines.push('Date,Time,Intensity,Trigger,Resisted,Notes');
  cravings.forEach(c => {
    const date = new Date(c.timestamp);
    lines.push([
      date.toLocaleDateString(),
      date.toLocaleTimeString(),
      c.intensity,
      escapeCsvField(c.trigger || ''),
      c.resisted ? 'Yes' : 'No',
      escapeCsvField(c.notes || ''),
    ].join(','));
  });
  lines.push('');

  // Journal
  lines.push('JOURNAL ENTRIES');
  lines.push('Date,Time,Mood,Content');
  journal.forEach(j => {
    const date = new Date(j.timestamp);
    lines.push([
      date.toLocaleDateString(),
      date.toLocaleTimeString(),
      j.mood,
      escapeCsvField(j.content),
    ].join(','));
  });

  // Write file
  const csvContent = lines.join('\n');
  const fileName = `recoverypath_${profile.name.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.csv`;
  const fileUri = FileSystem.documentDirectory + fileName;

  await FileSystem.writeAsStringAsync(fileUri, csvContent, {
    encoding: FileSystem.EncodingType.UTF8,
  });

  // Share
  if (await Sharing.isAvailableAsync()) {
    await Sharing.shareAsync(fileUri, {
      mimeType: 'text/csv',
      dialogTitle: `Export ${profile.name} Data`,
    });
    return true;
  }

  return false;
}

export async function exportAllDataToCSV(profiles: RecoveryProfile[]): Promise<boolean> {
  const lines: string[] = [];

  lines.push('RECOVERYPATH FULL DATA EXPORT');
  lines.push(`Export Date,${new Date().toISOString()}`);
  lines.push(`Total Profiles,${profiles.length}`);
  lines.push('');

  for (const profile of profiles) {
    const days = getStreakDays(profile.startDate);
    const cravings = await getCravingsForProfile(profile.id);
    const journal = await getJournalForProfile(profile.id);

    lines.push(`--- PROFILE: ${escapeCsvField(profile.name)} ---`);
    lines.push(`Days Clean,${days}`);
    lines.push(`Start Date,${profile.startDate}`);
    lines.push(`Reasons,"${profile.reasons.map(r => escapeCsvField(r)).join('; ')}"`);
    lines.push('');

    lines.push('Cravings:');
    lines.push('Date,Intensity,Trigger,Resisted,Notes');
    cravings.forEach(c => {
      lines.push([
        formatDateTime(c.timestamp),
        c.intensity,
        escapeCsvField(c.trigger || ''),
        c.resisted ? 'Yes' : 'No',
        escapeCsvField(c.notes || ''),
      ].join(','));
    });
    lines.push('');

    lines.push('Journal:');
    lines.push('Date,Mood,Content');
    journal.forEach(j => {
      lines.push([
        formatDateTime(j.timestamp),
        j.mood,
        escapeCsvField(j.content),
      ].join(','));
    });
    lines.push('');
    lines.push('');
  }

  const csvContent = lines.join('\n');
  const fileName = `recoverypath_full_export_${new Date().toISOString().split('T')[0]}.csv`;
  const fileUri = FileSystem.documentDirectory + fileName;

  await FileSystem.writeAsStringAsync(fileUri, csvContent, {
    encoding: FileSystem.EncodingType.UTF8,
  });

  if (await Sharing.isAvailableAsync()) {
    await Sharing.shareAsync(fileUri, {
      mimeType: 'text/csv',
      dialogTitle: 'Export All RecoveryPath Data',
    });
    return true;
  }

  return false;
}
