import React, { useEffect, useState } from 'react';
import { View, StyleSheet } from 'react-native';
import {
  Text,
  TextInput,
  Button,
  Portal,
  Modal,
  useTheme,
} from 'react-native-paper';
import { apiCall } from '../utils/api';
import Toast from 'react-native-toast-message';

const AreaCreateModal = ({
  visible,
  onClose,
  onCreated,
  onUpdated,
  defaultValue = null,
  mode = 'create',
}) => {
  const theme = useTheme();
  const [areaName, setAreaName] = useState('');
  const [loading, setLoading] = useState(false);

  // Populate input field if editing
  useEffect(() => {
    if (mode === 'edit' && defaultValue?.areaName) {
      setAreaName(defaultValue.areaName);
    } else {
      setAreaName('');
    }
  }, [defaultValue, mode]);

  const handleSubmit = async () => {
    if (!areaName.trim()) {
      Toast.show({
        type: 'error',
        text1: 'Validation Error',
        text2: 'Area name is required.',
      });
      return;
    }

    setLoading(true);

    try {
      if (mode === 'edit') {
        const res = await apiCall('/api/admin/area/edit', 'PATCH', {
          areaId: defaultValue?._id,
          newAreaName: areaName.trim(),
        });

        if (res?.success) {
          Toast.show({
            type: 'success',
            text1: 'Success',
            text2: res.message || 'Area updated successfully.',
          });
          onUpdated?.({ ...defaultValue, areaName: areaName.trim() });
          onClose();
        } else {
          throw new Error(res?.message || 'Update failed.');
        }
      } else {
        const res = await apiCall('/api/admin/area/create', 'POST', {
          areaName: areaName.trim(),
        });

        if (res?.success) {
          Toast.show({
            type: 'success',
            text1: 'Success',
            text2: res.message || 'Area created successfully.',
          });
          onCreated?.(res.area);
          onClose();
        } else {
          throw new Error(res?.message || 'Create failed.');
        }
      }
    } catch (err) {
      console.log('Error:', err);
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: err.message || 'Something went wrong. Please try again.',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Portal>
      <Modal
        visible={visible}
        onDismiss={onClose}
        contentContainerStyle={styles.modalContent}
      >
        <Text style={styles.title}>
          {mode === 'edit' ? 'Edit Area' : 'Create New Area'}
        </Text>

        <TextInput
          label="Area Name"
          value={areaName}
          onChangeText={setAreaName}
          mode="outlined"
          style={styles.input}
        />

        <Button
          mode="contained"
          onPress={handleSubmit}
          loading={loading}
          disabled={loading}
          style={styles.createButton}
        >
          {mode === 'edit' ? 'Update Area' : 'Create Area'}
        </Button>
      </Modal>
    </Portal>
  );
};

export default AreaCreateModal;

const styles = StyleSheet.create({
  modalContent: {
    backgroundColor: '#ffffff',
    padding: 24,
    borderRadius: 16,
    width: '90%',
    alignSelf: 'center',
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 16,
    textAlign: 'center',
    color: '#0f172a',
  },
  input: {
    marginBottom: 16,
  },
  createButton: {
    borderRadius: 8,
  },
});
