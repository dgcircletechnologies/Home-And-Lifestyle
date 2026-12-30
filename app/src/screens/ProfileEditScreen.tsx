import React, { useEffect, useRef, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, View } from 'react-native';
import { PencilSimple } from 'phosphor-react-native';
import { useNavigation, type NavigationProp } from '@react-navigation/native';
import { theme } from '../config/theme';
import type { StoreStackParams } from '../navigation';
import { authApi } from '../services/authApi';
import { ApiError } from '../services/apiClient';
import { useAuth } from '../state/AuthContext';
import { AmbientBackdrop } from '../components/AmbientBackdrop';
import { AppButton } from '../components/AppButton';
import { AppText } from '../components/AppText';
import { BreadcrumbHeader } from '../components/BreadcrumbHeader';
import { FormField } from '../components/FormField';
import { LoadingState } from '../components/LoadingState';
import { ProfileSkeleton } from '../components/Skeletons';
import { useTabBarClearance } from '../components/TabBar';

export function ProfileEditScreen() {
  const tabBarClearance = useTabBarClearance();
  const navigation = useNavigation<NavigationProp<StoreStackParams>>();
  const auth = useAuth();
  const [name, setName] = useState(auth.user?.name ?? '');
  const [fieldError, setFieldError] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const locked = useRef(false);
  useEffect(() => setName(auth.user?.name ?? ''), [auth.user?.id, auth.user?.name]);
  const save = async () => {
    if (locked.current || auth.user?.role !== 'CUSTOMER') return;
    const clean = name.trim();
    setFieldError(''); setError(''); setNotice('');
    if (!clean || clean.length > 100) {
      setFieldError(clean ? 'Use 100 characters or fewer.' : 'Enter your full name.');
      return;
    }
    locked.current = true; setSaving(true);
    try {
      await authApi.updateProfile({ name: clean });
      await auth.refreshUser();
      setNotice('Name saved.');
      setEditing(false);
    } catch (cause) {
      if (cause instanceof ApiError) setFieldError(cause.fields.name?.[0] ?? '');
      setError(cause instanceof Error ? cause.message : 'Unable to save your name.');
    } finally { locked.current = false; setSaving(false); }
  };
  return <View style={{ flex: 1, backgroundColor: theme.colors.cream }}>
    <BreadcrumbHeader title="Profile Details" items={[
      { label: 'My Account', onPress: () => navigation.navigate('Main', { screen: 'Account' }) },
      { label: 'Profile Details' },
    ]} />
    <View style={{ flex: 1 }}><AmbientBackdrop variant="quiet" />
      {auth.isRestoring ? <ProfileSkeleton />
        : auth.user?.role !== 'CUSTOMER' ? <View style={{ padding: 16, gap: 12 }}>
            <AppText variant="sectionHeading">Sign in to see your profile</AppText>
            <AppButton variant="primary" onPress={() => navigation.navigate('Login',
              { returnTo: { screen: 'ProfileEdit' } })}>Sign In</AppButton>
          </View>
          : <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
              <ScrollView keyboardShouldPersistTaps="handled"
                contentContainerStyle={{ padding: 16, paddingBottom: tabBarClearance }}>
                <AppText variant="pageHeading" accessibilityRole="header">Profile Details</AppText>
                <AppText variant="body" style={{ fontSize: 14, marginBottom: 17 }}>
                  Keep your name and account details close at hand.</AppText>
                <View style={{ padding: 19, borderRadius: 16,
                  borderWidth: 1, borderColor: theme.colors.softBeige, backgroundColor: theme.colors.surface,
                  gap: 15, shadowColor: '#25221F', shadowOffset: { width: 0, height: 4 },
                  shadowOpacity: 0.06, shadowRadius: 12, elevation: 3 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 10 }}>
                    <View style={{ flex: 1, minWidth: 0 }}>
                      <AppText variant="cardTitle">{editing ? 'Edit your name' : 'Your details'}</AppText>
                    </View>
                    {!editing ? (
                      <Pressable
                        accessibilityRole="button"
                        accessibilityLabel="Edit Profile"
                        onPress={() => {
                          setName(auth.user?.name ?? '');
                          setFieldError('');
                          setError('');
                          setNotice('');
                          setEditing(true);
                        }}
                        style={({ pressed }) => ({
                          flexDirection: 'row',
                          alignItems: 'center',
                          gap: 6,
                          height: 32,
                          paddingHorizontal: 12,
                          borderRadius: 999,
                          borderWidth: 1,
                          borderColor: pressed ? '#8B5E3C' : '#D5BCA1',
                          backgroundColor: pressed ? '#FAF6F1' : '#FFFFFF',
                          flexShrink: 0,
                          transform: [{ scale: pressed ? 0.97 : 1 }],
                        })}
                      >
                        {({ pressed }) => (
                          <>
                            <PencilSimple size={14} color={pressed ? '#25221F' : '#4C341E'} weight="regular" />
                            <AppText numberOfLines={1} style={{ fontSize: 12.5, fontWeight: '500', color: pressed ? '#25221F' : '#4C341E' }}>
                              Edit Profile
                            </AppText>
                          </>
                        )}
                      </Pressable>
                    ) : null}
                  </View>
                  {editing ? (
                    <FormField label="Full Name" value={name} maxLength={100} autoComplete="name"
                      error={fieldError} onChangeText={text => { setName(text); setFieldError(''); setNotice(''); }} />
                  ) : (
                    <View style={{ gap: 5 }}>
                      <AppText variant="navLabel" style={{ fontFamily: theme.fonts.manropeSemiBold }}>Full Name</AppText>
                      <AppText variant="body" selectable style={{ padding: 12,
                        borderWidth: 1, borderColor: theme.colors.softBeige,
                        borderRadius: theme.radii.md, backgroundColor: theme.colors.cream,
                        fontSize: 14 }}>{auth.user.name}</AppText>
                    </View>
                  )}
                  <View style={{ gap: 5 }}>
                    <AppText variant="navLabel" style={{ fontFamily: theme.fonts.manropeSemiBold }}>Email</AppText>
                    <AppText variant="body" selectable style={{ padding: 12,
                      borderWidth: 1, borderColor: theme.colors.softBeige,
                      borderRadius: theme.radii.md, backgroundColor: theme.colors.cream,
                      fontSize: 14 }}>{auth.user.email}</AppText>
                  </View>
                  {error ? <AppText variant="navLabel" accessibilityRole="alert"
                    style={{ color: theme.colors.error }}>{error}</AppText> : null}
                  {notice ? <AppText variant="navLabel" accessibilityRole="alert"
                    style={{ color: theme.colors.price }}>{notice}</AppText> : null}
                  {editing ? (
                    <View style={{ flexDirection: 'row', gap: 10 }}>
                      <AppButton variant="outline" style={{ flex: 1 }}
                        onPress={() => {
                          setName(auth.user?.name ?? '');
                          setFieldError('');
                          setError('');
                          setEditing(false);
                        }}>Cancel</AppButton>
                      <AppButton variant="primary" style={{ flex: 1 }} loading={saving}
                        disabled={!name.trim() || name.trim() === auth.user.name}
                        onPress={() => { void save(); }}>Save Name</AppButton>
                    </View>
                  ) : null}
                </View>
                <Pressable accessibilityRole="link" onPress={() => navigation.navigate('Main', { screen: 'Account' })}
                  style={{ marginTop: 16, alignSelf: 'flex-start', paddingVertical: 4 }}>
                  <AppText variant="bodyMedium" style={{ fontSize: 14, color: theme.colors.accent }}>
                    ← Back to My Account</AppText>
                </Pressable>
              </ScrollView>
            </KeyboardAvoidingView>}
    </View>
  </View>;
}
