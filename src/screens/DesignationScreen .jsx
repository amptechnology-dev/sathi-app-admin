import React, { useEffect, useState } from 'react';
import { View, StyleSheet, FlatList, Alert, KeyboardAvoidingView, ScrollView } from 'react-native';
import {
    Text,
    ActivityIndicator,
    Surface,
    IconButton,
    useTheme,
    Divider,
    Modal,
    Portal,
    TextInput,
    Button,
} from 'react-native-paper';
import { apiCall } from '../utils/api';
import Toast from 'react-native-toast-message';
import ConfirmModal from '../components/ConfirmModal';

const DesignationScreen = () => {
    const theme = useTheme();
    const [loading, setLoading] = useState(false);
    const [designations, setDesignations] = useState([]);

    const [modalVisible, setModalVisible] = useState(false);
    const [title, setTitle] = useState('');
    const [creating, setCreating] = useState(false);

    const [confirmVisible, setConfirmVisible] = useState(false);
    const [selectedDesignation, setSelectedDesignation] = useState(null);


    const [deletingId, setDeletingId] = useState(null); // 🔥 New

    const fetchDesignations = async () => {
        try {
            setLoading(true);
            const res = await apiCall('/api/designations/designationlist');
            setDesignations(res.designations || []);
        } catch (err) {
            Toast.show({
                type: 'error',
                text1: 'Failed to load designations',
                text2: err.message,
            });
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDesignations();
    }, []);

    const handleCreateDesignation = async () => {
        if (!title.trim()) {
            Toast.show({ type: 'error', text1: 'Title is required.' });
            return;
        }

        try {
            setCreating(true);
            const res = await apiCall('/api/designations/create', 'POST', { title });
            Toast.show({
                type: 'success',
                text1: 'Designation created',
                text2: res.message,
            });
            setTitle('');
            setModalVisible(false);
            fetchDesignations();
        } catch (err) {
            Toast.show({
                type: 'error',
                text1: 'Failed to create',
                text2: err.message,
            });
        } finally {
            setCreating(false);
        }
    };
    const confirmDelete = (designation) => {
        setSelectedDesignation(designation);
        setConfirmVisible(true);
    };

    const handleConfirmDelete = async () => {
        if (!selectedDesignation) return;

        try {
            setDeletingId(selectedDesignation._id);
            setConfirmVisible(false);

            const res = await apiCall('/api/designations/delete', 'DELETE', {
                id: selectedDesignation._id,
            });

            Toast.show({
                type: 'success',
                text1: 'Deleted',
                text2: res.message,
            });

            fetchDesignations();
        } catch (err) {
            Toast.show({
                type: 'error',
                text1: 'Delete failed',
                text2:
                    err?.message?.includes('assigned')
                        ? 'This designation is assigned to one or more officers.'
                        : err.message || 'Something went wrong.',
            });
        } finally {
            setDeletingId(null);
            setSelectedDesignation(null);
        }
    };


    const renderItem = ({ item }) => (
        <Surface style={styles.card} elevation={2}>
            <View style={styles.cardRow}>
                <Text style={styles.title}>{item.title}</Text>
                <IconButton
                    icon="delete-outline"
                    iconColor="red"
                    size={22}
                    onPress={() => confirmDelete(item)}
                    disabled={deletingId === item._id}
                />
            </View>
        </Surface>
    );

    return (
        <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
            <View style={styles.headerRow}>
                <Text style={styles.heading}>Designations</Text>
                <IconButton
                    icon="plus"
                    size={24}
                    onPress={() => setModalVisible(true)}
                    style={styles.addButton}
                />
            </View>

            {loading ? (
                <ActivityIndicator animating color={theme.colors.primary} />
            ) : designations.length === 0 ? (
                <Text style={styles.emptyText}>No designations found.</Text>
            ) : (
                <FlatList
                    data={designations}
                    keyExtractor={(item) => item._id}
                    renderItem={renderItem}
                    ItemSeparatorComponent={() => <Divider style={{ marginVertical: 8 }} />}
                    contentContainerStyle={{ paddingBottom: 20 }}
                />
            )}

            <Portal>
                <Modal
                    visible={modalVisible}
                    onDismiss={() => setModalVisible(false)}
                    contentContainerStyle={[styles.modalContainer, { backgroundColor: theme.colors.background }]}
                >
                    <KeyboardAvoidingView
                        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                        keyboardVerticalOffset={Platform.OS === 'ios' ? 64 : 20}
                    >
                        <ScrollView keyboardShouldPersistTaps="handled">
                            <Text style={styles.modalTitle}>Create Designation</Text>
                            <TextInput
                                label="Designation Title"
                                value={title}
                                onChangeText={setTitle}
                                style={styles.input}
                                mode="outlined"
                            />
                            <Button
                                mode="contained"
                                onPress={handleCreateDesignation}
                                loading={creating}
                                disabled={creating}
                                style={styles.button}
                            >
                                Create
                            </Button>
                        </ScrollView>
                    </KeyboardAvoidingView>
                </Modal>
            </Portal>

            <ConfirmModal
                visible={confirmVisible}
                title="Delete Designation"
                message={`Are you sure you want to delete "${selectedDesignation?.title}"?`}
                onCancel={() => setConfirmVisible(false)}
                onConfirm={handleConfirmDelete}
            />

        </View>
    );
};

export default DesignationScreen;

const styles = StyleSheet.create({
    container: {
        flex: 1,
        paddingTop: 40,
    },
    headerRow: {
        paddingHorizontal: 16,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    heading: {
        fontSize: 22,
        fontWeight: '700',
        color: '#1e293b',
    },
    addButton: {
        margin: 0,
    },
    card: {
        padding: 12,
        marginHorizontal: 12,
        borderRadius: 12,
        backgroundColor: '#fff',
    },
    cardRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    title: {
        fontSize: 18,
        fontWeight: '600',
        color: '#0f172a',
        textTransform: 'capitalize',
    },
    emptyText: {
        fontSize: 16,
        color: '#64748b',
        textAlign: 'center',
        marginTop: 32,
    },
    modalContainer: {
        margin: 20,
        borderRadius: 12,
        padding: 20,
    },
    modalTitle: {
        fontSize: 18,
        fontWeight: '600',
        marginBottom: 12,
    },
    input: {
        marginBottom: 16,
    },
    button: {
        marginTop: 8,
    },
});
