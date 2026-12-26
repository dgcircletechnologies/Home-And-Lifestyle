import React, { useCallback, useState } from 'react';
import { RefreshControl, ScrollView, View } from 'react-native';
import { useFocusEffect, useNavigation, type NavigationProp } from '@react-navigation/native';
import { theme } from '../config/theme';
import type { StoreStackParams } from '../navigation';
import { addressApi } from '../services/addressApi';
import { useAuth } from '../state/AuthContext';
import type { Address } from '../types';
import { AddressCard } from '../components/AddressCard';
import { AmbientBackdrop } from '../components/AmbientBackdrop';
import { AppButton } from '../components/AppButton';
import { AppText } from '../components/AppText';
import { BreadcrumbHeader } from '../components/BreadcrumbHeader';
import { EmptyState } from '../components/EmptyState';
import { ErrorState } from '../components/ErrorState';
import { LoadingState } from '../components/LoadingState';
import { AddressListSkeleton } from '../components/Skeletons';
import { useTabBarClearance } from '../components/TabBar';
import { EditorialHeading } from '../components/EditorialHeading';

export function AddressListScreen() {
  const tabBarClearance = useTabBarClearance();
  const navigation = useNavigation<NavigationProp<StoreStackParams>>();
  const { isAuthenticated, isRestoring } = useAuth();
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busyId, setBusyId] = useState<string | null>(null);
  const sort = (rows: Address[]) => [...rows].sort((a, b) => Number(b.isDefault) - Number(a.isDefault)
    || a.id.localeCompare(b.id));
  const load = useCallback(async (refresh = false) => {
    if (!isAuthenticated) return;
    if (refresh) setRefreshing(true); else setLoading(true);
    setError('');
    try { setAddresses(sort(await addressApi.list())); }
    catch (cause) { setError(cause instanceof Error ? cause.message : 'Could not load addresses.'); }
    finally { setLoading(false); setRefreshing(false); }
  }, [isAuthenticated]);
  useFocusEffect(useCallback(() => { void load(); }, [load]));
  const change = async (address: Address, task: () => Promise<unknown>, success: string) => {
    setBusyId(address.id); setError(''); setNotice('');
    try { await task(); await load(true); setNotice(success); }
    catch (cause) { setError(cause instanceof Error ? cause.message : 'Could not update this address.'); }
    finally { setBusyId(null); }
  };
  const login = () => navigation.navigate('Login', { returnTo: { screen: 'AddressList' } });
  const add = () => navigation.navigate('AddressForm', {});
  return <View style={{ flex: 1, backgroundColor: theme.colors.background }}>
    <BreadcrumbHeader title="Addresses" items={[
      { label: 'Account', onPress: () => navigation.navigate('Main', { screen: 'Account' }) },
      { label: 'Addresses' },
    ]} />
    <View style={{ flex: 1 }}><AmbientBackdrop variant="quiet" />
      {isRestoring ? <AddressListSkeleton count={3} />
        : !isAuthenticated ? <View style={{ padding: 16, flex: 1 }}>
            <EmptyState title="Sign in to manage addresses"
              message="Save your delivery details for a smoother checkout."
              actionLabel="Sign In" onAction={login} />
          </View>
          : loading && !addresses.length ? <AddressListSkeleton count={3} />
            : error && !addresses.length ? <ErrorState title="Unable to load addresses" message={error}
                onRetry={() => { void load(); }} />
              : <ScrollView showsVerticalScrollIndicator={false}
                  refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { void load(true); }}
                    tintColor={theme.colors.accent} colors={[theme.colors.accent]} />}
                  contentContainerStyle={{ padding: 16, paddingBottom: tabBarClearance, flexGrow: 1 }}>
                  <View style={{ marginBottom: 10 }}><EditorialHeading title="Manage Addresses" /></View>
                  <AppButton variant="primary" onPress={add} style={{ alignSelf: 'flex-start', marginBottom: 17 }}>
                    + Add New Address</AppButton>
                  {notice ? <AppText variant="navLabel" accessibilityRole="alert"
                    style={{ color: theme.colors.price, marginBottom: 12 }}>{notice}</AppText> : null}
                  {error ? <AppText variant="navLabel" accessibilityRole="alert"
                    style={{ color: theme.colors.error, marginBottom: 12 }}>{error}</AppText> : null}
                  {addresses.length ? <View style={{ gap: 13 }}>
                    {addresses.map(address => <AddressCard key={address.id} address={address}
                      busy={busyId === address.id}
                      onEdit={item => navigation.navigate('AddressForm', { addressId: item.id })}
                      onSetDefault={item => { void change(item,
                        () => addressApi.update(item.id, { isDefault: true }), 'Default address updated.'); }}
                      onDelete={item => { void change(item,
                        () => addressApi.remove(item.id), 'Address removed.'); }} />)}
                  </View> : <EmptyState title="No saved addresses yet"
                    message="Add an address to make checkout easier."
                    actionLabel="+ Add Address" onAction={add} />}
                </ScrollView>}
    </View>
  </View>;
}
