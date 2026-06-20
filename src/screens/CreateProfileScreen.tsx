// src/screens/CreateProfileScreen.tsx
import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TextInput, TouchableOpacity,
  ScrollView, Alert, KeyboardAvoidingView, Platform,
} from 'react-native';
import { RecoveryProfile, EmergencyContact, PROFILE_ICONS } from '../data/types';
import { saveProfile } from '../data/storage';
import { generateId } from '../utils/helpers';
import { useTheme } from '../theme/ThemeContext';
import * as Haptics from 'expo-haptics';

export default function CreateProfileScreen({ navigation, route }: any) {
  const { colors } = useTheme();
  const editProfile = route.params?.profile as RecoveryProfile | undefined;

  const [name, setName] = useState(editProfile?.name || '');
  const [icon, setIcon] = useState(editProfile?.icon || '💪');
  const [startDate, setStartDate] = useState(editProfile?.startDate || new Date().toISOString());
  const [reasons, setReasons] = useState<string[]>(editProfile?.reasons || ['']);
  const [contacts, setContacts] = useState<EmergencyContact[]>(editProfile?.emergencyContacts || []);

  const handleSave = async () => {
    if (!name.trim()) {
      Alert.alert('Name Required', 'Please enter a name for your recovery profile.');
      return;
    }
    const profile: RecoveryProfile = {
      id: editProfile?.id || generateId(),
      name: name.trim(),
      icon,
      startDate,
      reasons: reasons.filter(r => r.trim() !== ''),
      emergencyContacts: contacts.filter(c => c.name.trim() !== ''),
      createdAt: editProfile?.createdAt || new Date().toISOString(),
    };
    await saveProfile(profile);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    navigation.goBack();
  };

  const handleDelete = () => {
    Alert.alert('Delete Profile', 'Are you sure? This will permanently delete this profile and all its data.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: async () => {
        const { deleteProfile } = require('../data/storage');
        await deleteProfile(editProfile!.id);
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        navigation.popToTop();
      }},
    ]);
  };

  const addReason = () => setReasons([...reasons, '']);
  const updateReason = (index: number, value: string) => { const u = [...reasons]; u[index] = value; setReasons(u); };
  const removeReason = (index: number) => setReasons(reasons.filter((_, i) => i !== index));
  const addContact = () => setContacts([...contacts, { id: generateId(), name: '', phone: '' }]);
  const updateContact = (index: number, field: 'name' | 'phone', value: string) => {
    const u = [...contacts]; u[index] = { ...u[index], [field]: value }; setContacts(u);
  };
  const removeContact = (index: number) => setContacts(contacts.filter((_, i) => i !== index));

  const s = StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.bgPrimary },
    scrollContent: { padding: 20 },
    screenTitle: { fontSize: 26, fontWeight: '800', color: colors.textPrimary, marginBottom: 24, marginTop: 10 },
    label: { fontSize: 15, fontWeight: '600', color: colors.textSecondary, marginBottom: 8, marginTop: 16, textTransform: 'uppercase', letterSpacing: 0.5 },
    input: { backgroundColor: colors.bgInput, borderRadius: 12, padding: 14, color: colors.textPrimary, fontSize: 16, borderWidth: 1, borderColor: colors.border, marginBottom: 8 },
    iconGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 8 },
    iconOption: { width: 50, height: 50, borderRadius: 12, backgroundColor: colors.bgCard, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: colors.border },
    iconSelected: { borderColor: colors.accent, backgroundColor: colors.accentBg },
    iconText: { fontSize: 24 },
    dateButtons: { flexDirection: 'row', gap: 8 },
    dateButton: { backgroundColor: colors.bgCard, borderRadius: 10, paddingHorizontal: 16, paddingVertical: 10, borderWidth: 1, borderColor: colors.border },
    dateButtonActive: { backgroundColor: colors.accent, borderColor: colors.accent },
    dateButtonText: { color: colors.textPrimary, fontWeight: '600', fontSize: 14 },
    reasonRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    removeBtn: { width: 36, height: 36, borderRadius: 18, backgroundColor: colors.danger, alignItems: 'center', justifyContent: 'center', marginBottom: 8 },
    removeBtnText: { color: colors.textPrimary, fontSize: 16, fontWeight: '700' },
    addBtn: { paddingVertical: 10, marginBottom: 8 },
    addBtnText: { color: colors.accent, fontSize: 15, fontWeight: '600' },
    contactCard: { backgroundColor: colors.bgCard, borderRadius: 12, padding: 12, marginBottom: 8, borderWidth: 1, borderColor: colors.border },
    phoneRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    saveButton: { backgroundColor: colors.accent, borderRadius: 14, padding: 16, alignItems: 'center', marginTop: 24 },
    saveButtonText: { color: colors.bgPrimary, fontSize: 17, fontWeight: '700' },
    deleteButton: { borderRadius: 14, padding: 16, alignItems: 'center', marginTop: 12, borderWidth: 1, borderColor: colors.danger },
    deleteButtonText: { color: colors.danger, fontSize: 16, fontWeight: '600' },
  });

  return (
    <KeyboardAvoidingView style={s.container} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={s.scrollContent} keyboardShouldPersistTaps="handled">
        <Text style={s.screenTitle}>{editProfile ? 'Edit Profile' : 'New Recovery Profile'}</Text>
        <Text style={s.label}>Profile Name</Text>
        <TextInput style={s.input} placeholder="e.g., Quit Smoking, No Alcohol..." placeholderTextColor={colors.textMuted} value={name} onChangeText={setName} />
        <Text style={s.label}>Choose an Icon</Text>
        <View style={s.iconGrid}>
          {PROFILE_ICONS.map(ic => (
            <TouchableOpacity key={ic} style={[s.iconOption, icon === ic && s.iconSelected]} onPress={() => { setIcon(ic); Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); }}>
              <Text style={s.iconText}>{ic}</Text>
            </TouchableOpacity>
          ))}
        </View>
        <Text style={s.label}>Recovery Start Date</Text>
        <View style={s.dateButtons}>
          <TouchableOpacity style={[s.dateButton, s.dateButtonActive]} onPress={() => setStartDate(new Date().toISOString())}>
            <Text style={s.dateButtonText}>Today</Text>
          </TouchableOpacity>
        </View>
        <Text style={s.label}>Your Reasons for Quitting</Text>
        {reasons.map((reason, index) => (
          <View key={index} style={s.reasonRow}>
            <TextInput style={[s.input, { flex: 1 }]} placeholder="e.g., For my health" placeholderTextColor={colors.textMuted} value={reason} onChangeText={v => updateReason(index, v)} />
            {reasons.length > 1 && <TouchableOpacity style={s.removeBtn} onPress={() => removeReason(index)}><Text style={s.removeBtnText}>✕</Text></TouchableOpacity>}
          </View>
        ))}
        <TouchableOpacity style={s.addBtn} onPress={addReason}><Text style={s.addBtnText}>+ Add Reason</Text></TouchableOpacity>
        <Text style={s.label}>Emergency Contacts (Optional)</Text>
        {contacts.map((contact, index) => (
          <View key={contact.id} style={s.contactCard}>
            <TextInput style={s.input} placeholder="Name" placeholderTextColor={colors.textMuted} value={contact.name} onChangeText={v => updateContact(index, 'name', v)} />
            <View style={s.phoneRow}>
              <TextInput style={[s.input, { flex: 1 }]} placeholder="Phone number" placeholderTextColor={colors.textMuted} value={contact.phone} onChangeText={v => updateContact(index, 'phone', v)} keyboardType="phone-pad" />
              <TouchableOpacity style={s.removeBtn} onPress={() => removeContact(index)}><Text style={s.removeBtnText}>✕</Text></TouchableOpacity>
            </View>
          </View>
        ))}
        <TouchableOpacity style={s.addBtn} onPress={addContact}><Text style={s.addBtnText}>+ Add Contact</Text></TouchableOpacity>
        <TouchableOpacity style={s.saveButton} onPress={handleSave}><Text style={s.saveButtonText}>{editProfile ? 'Save Changes' : 'Create Profile'}</Text></TouchableOpacity>
        {editProfile && <TouchableOpacity style={s.deleteButton} onPress={handleDelete}><Text style={s.deleteButtonText}>Delete Profile</Text></TouchableOpacity>}
        <View style={{ height: 40 }} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
