import React from 'react';
import { KeyboardAvoidingView, Modal, Platform, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { theme } from '../config/theme';
import { addressApi } from '../services/addressApi';
import type { Address } from '../types';
import { AddressForm } from './AddressForm';

export type AddressFormModalProps = {
  visible: boolean; initial?: Address; onClose: () => void;
  onSaved: (address: Address) => void;
};
export function AddressFormModal({ visible, initial, onClose, onSaved }: AddressFormModalProps) {
  return <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
    <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'flex-end' }}>
      <SafeAreaView edges={['bottom']} style={{ maxHeight: '92%', backgroundColor: theme.colors.background,
        borderTopLeftRadius: theme.radii.xl, borderTopRightRadius: theme.radii.xl, overflow: 'hidden' }}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: 16, paddingBottom: 30 }}>
            {visible ? <AddressForm key={initial?.id ?? 'new'} initial={initial}
              title={initial ? 'Edit address' : 'Add a new address'} onCancel={onClose}
              onSave={async input => {
                const saved = initial ? await addressApi.update(initial.id, input) : await addressApi.create(input);
                onSaved(saved);
                onClose();
              }} /> : null}
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  </Modal>;
}
