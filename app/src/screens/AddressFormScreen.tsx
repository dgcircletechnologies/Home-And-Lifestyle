import React, { useCallback, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, View } from 'react-native';
import { useFocusEffect, useNavigation, useRoute, type NavigationProp, type RouteProp } from '@react-navigation/native';
import { theme } from '../config/theme';
import type { StoreStackParams } from '../navigation';
import { addressApi } from '../services/addressApi';
import { useAuth } from '../state/AuthContext';
import type { Address } from '../types';
import { AddressForm } from '../components/AddressForm';
import { AmbientBackdrop } from '../components/AmbientBackdrop';
import { BreadcrumbHeader } from '../components/BreadcrumbHeader';
import { ErrorState } from '../components/ErrorState';
import { LoadingState } from '../components/LoadingState';

export function AddressFormScreen() {
  const navigation = useNavigation<NavigationProp<StoreStackParams>>();
  const route = useRoute<RouteProp<StoreStackParams, 'AddressForm'>>();
  const { isAuthenticated, isRestoring } = useAuth();
  const id = route.params?.addressId;
  const [initial, setInitial] = useState<Address | undefined>();
  const [loading, setLoading] = useState(!!id);
  const [error, setError] = useState('');
  const [revision, setRevision] = useState(0);
  useFocusEffect(useCallback(() => {
    if (!id || !isAuthenticated) return;
    let live = true;
    setLoading(true); setError('');
    void addressApi.list().then(rows => {
      if (!live) return;
      const match = rows.find(row => row.id === id);
      if (!match) setError('Address not found.');
      else setInitial(match);
    }).catch(cause => { if (live) setError(cause instanceof Error ? cause.message : 'Could not load address.'); })
      .finally(() => { if (live) setLoading(false); });
    return () => { live = false; };
  }, [id, isAuthenticated, revision]));
  return <View style={{ flex: 1, backgroundColor: theme.colors.background }}>
    <BreadcrumbHeader title={id ? 'Edit Address' : 'Add Address'} items={[
      { label: 'Account', onPress: () => navigation.navigate('Main', { screen: 'Account' }) },
      { label: 'Addresses', onPress: () => navigation.navigate('AddressList') },
      { label: id ? 'Edit' : 'Add' },
    ]} />
    <View style={{ flex: 1 }}><AmbientBackdrop variant="quiet" />
      {isRestoring ? <LoadingState label="Checking your account…" />
        : !isAuthenticated ? <ErrorState title="Sign in to manage addresses"
          message="Your saved addresses are available after you sign in."
          onRetry={() => navigation.navigate('Login', { returnTo: { screen: 'AddressList' } })} />
          : loading ? <LoadingState label="Loading address…" />
          : error ? <ErrorState message={error} onRetry={() => setRevision(current => current + 1)} />
            : <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
                <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: 16, paddingBottom: 36 }}>
                  <AddressForm key={initial?.id ?? 'new'} initial={initial}
                    title={id ? 'Edit address' : 'Add a new address'}
                    onCancel={() => navigation.goBack()}
                    onSave={async input => {
                      if (id) await addressApi.update(id, input);
                      else await addressApi.create(input);
                      navigation.goBack();
                    }} />
                </ScrollView>
              </KeyboardAvoidingView>}
    </View>
  </View>;
}
