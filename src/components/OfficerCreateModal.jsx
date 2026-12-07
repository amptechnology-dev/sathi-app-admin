import React, { useState, useEffect } from 'react';
import {
    View,
    StyleSheet,
    Platform,
    KeyboardAvoidingView,
    ScrollView,
} from 'react-native';
import {
    Text,
    TextInput,
    Button,
    RadioButton,
    Portal,
    Modal,
    useTheme,
    HelperText,
    ActivityIndicator,
    Chip,
    Checkbox,
    List,
} from 'react-native-paper';
import { apiCall } from '../utils/api';
import Toast from 'react-native-toast-message';

const OfficerCreateModal = ({ visible, onClose, onCreated }) => {
    const theme = useTheme();

    const [areaIds, setAreaIds] = useState([]);
    const [officerName, setOfficerName] = useState('');
    const [officerNumber, setOfficerNumber] = useState('');
    const [designation, setDesignation] = useState('');
    const [isActive, setIsActive] = useState(true);
    const [loading, setLoading] = useState(false);
    const [areas, setAreas] = useState([]);
    const [areasLoading, setAreasLoading] = useState(false);
    const [error, setError] = useState('');
    const [areaSelectVisible, setAreaSelectVisible] = useState(false);
    const [designations, setDesignations] = useState([]);
    const [designationId, setDesignationId] = useState('');
    const [designationMenuVisible, setDesignationMenuVisible] = useState(false);

    useEffect(() => {
        if (visible) {
            fetchAreas();
            fetchDesignations();
        }
    }, [visible]);

    const fetchDesignations = async () => {
        try {
            const res = await apiCall('/api/designations/designationlist', 'GET');
            if (res?.designations?.length) {
                setDesignations(res.designations);
            }
        } catch (err) {
            Toast.show({ type: 'error', text1: 'Failed to fetch designations' });
        }
    };


    const fetchAreas = async () => {
        setAreasLoading(true);
        try {
            const res = await apiCall('/api/admin/area/list', 'GET');
            if (res?.areas?.length) {
                const mapped = res.areas
                    .filter(item => item && item._id && item.isActive)
                    .map(item => ({
                        ...item,
                        value: item._id,
                        label: `${item.areaName} (${item.areaCode})`,
                    }));
                setAreas(mapped);
            }
        } catch (err) {
            Toast.show({ type: 'error', text1: 'Failed to fetch areas' });
        } finally {
            setAreasLoading(false);
        }
    };

    const resetForm = () => {
        setAreaIds([]);
        setOfficerName('');
        setOfficerNumber('');
        setDesignationId('');
        setIsActive(true);
        setError('');
    };


    const handleAreaSelect = (id) => {
        setAreaIds(prev =>
            prev.includes(id) ? prev.filter(aid => aid !== id) : [...prev, id]
        );
    };

    const handleSelectAll = () => {
        if (areaIds.length === areas.length) {
            // Deselect all
            setAreaIds([]);
        } else {
            // Select all
            setAreaIds(areas.map(a => a.value));
        }
    };

    const handleCreate = async () => {
        setError('');
        if (!areaIds.length || !officerName || !officerNumber || !designationId) {
            const msg = 'All fields are required.';
            setError(msg);
            Toast.show({ type: 'error', text1: 'Validation Error', text2: msg });
            return;
        }

        setLoading(true);
        try {
            const res = await apiCall('/api/officer/create', 'POST', {
                areaIds,
                officerName,
                officerNumber,
                designationId
            });

            if (res?.success && res?.data) {
                Toast.show({
                    type: 'success',
                    text1: 'Success',
                    text2: res.message || 'Officer created successfully.',
                });
                onCreated(res.data);
                resetForm();
                onClose();
            } else {
                throw new Error(res?.message || 'Creation failed.');
            }
        } catch (err) {
            Toast.show({ type: 'error', text1: 'Error', text2: err.message });
        } finally {
            setLoading(false);
        }
    };


    return (
        <Portal>
            <Modal
                visible={visible}
                onDismiss={() => {
                    resetForm();
                    onClose();
                }}
                contentContainerStyle={[styles.modalContent, { flex: 1 }]} // allow full height
            >
                <KeyboardAvoidingView
                    style={{ flex: 1 }}
                    behavior={Platform.OS === 'ios' ? 'padding' : undefined}
                    keyboardVerticalOffset={Platform.OS === 'ios' ? 80 : 0}
                >
                    <ScrollView
                        keyboardShouldPersistTaps="handled"
                        contentContainerStyle={{ paddingBottom: 40 }}
                        showsVerticalScrollIndicator={false}
                    >
                        <Text style={styles.title}>Create Officer</Text>

                        {areasLoading ? (
                            <ActivityIndicator animating />
                        ) : (
                            <>
                                <Text style={styles.label}>Select Areas</Text>
                                <Button
                                    mode="outlined"
                                    onPress={() => setAreaSelectVisible(true)}
                                    style={styles.selectAreaButton}
                                    icon="map-marker"
                                >
                                    {areaIds.length > 0
                                        ? `Selected (${areaIds.length})`
                                        : 'Select Areas'}
                                </Button>
                                <HelperText type="info" visible>
                                    You can search and select multiple areas for this officer.
                                </HelperText>
                                <View style={styles.chipContainer}>
                                    {areaIds.map(id => {
                                        const areaObj = areas.find(a => a.value === id);
                                        const areaName = areaObj?.label.split(' (')[0] || id;
                                        return (
                                            <Chip
                                                key={id}
                                                mode="outlined"
                                                style={styles.chip}
                                                onClose={() =>
                                                    setAreaIds(prev => prev.filter(aid => aid !== id))
                                                }
                                            >
                                                {areaName}
                                            </Chip>
                                        );
                                    })}
                                </View>

                                <Portal>
                                    <Modal
                                        visible={areaSelectVisible}
                                        onDismiss={() => setAreaSelectVisible(false)}
                                        contentContainerStyle={styles.areaModal}
                                    >
                                        <View style={styles.areaModalHeader}>
                                            <Text style={styles.areaModalTitle}>Select Areas</Text>
                                            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                                                <Checkbox
                                                    status={areaIds.length === areas.length ? 'checked' : 'unchecked'}
                                                    onPress={handleSelectAll}
                                                />
                                                <Text
                                                    style={styles.selectAllText}
                                                    onPress={handleSelectAll}
                                                >
                                                    {areaIds.length === areas.length ? 'Deselect All' : 'Select All'}
                                                </Text>
                                            </View>
                                        </View>
                                        <ScrollView style={{ maxHeight: 350 }}>
                                            {areas.map(area => (
                                                <List.Item
                                                    key={area.value}
                                                    title={area.label}
                                                    left={() => (
                                                        <Checkbox
                                                            status={
                                                                areaIds.includes(area.value)
                                                                    ? 'checked'
                                                                    : 'unchecked'
                                                            }
                                                            onPress={() => handleAreaSelect(area.value)}
                                                        />
                                                    )}
                                                    onPress={() => handleAreaSelect(area.value)}
                                                />
                                            ))}
                                        </ScrollView>
                                        <Button
                                            mode="contained"
                                            onPress={() => setAreaSelectVisible(false)}
                                            style={{ marginTop: 12 }}
                                        >
                                            Done
                                        </Button>
                                    </Modal>
                                </Portal>
                            </>
                        )}

                        <TextInput
                            label="Officer Name"
                            value={officerName}
                            onChangeText={setOfficerName}
                            mode="outlined"
                            style={styles.input}
                            left={<TextInput.Icon icon="account" />}
                        />

                        <TextInput
                            label="Officer Number"
                            value={officerNumber}
                            onChangeText={setOfficerNumber}
                            mode="outlined"
                            keyboardType="phone-pad"
                            maxLength={10}
                            style={styles.input}
                            left={<TextInput.Icon icon="phone" />}
                        />

                        <Text style={styles.label}>Designation</Text>
                        <Button
                            mode="outlined"
                            onPress={() => setDesignationMenuVisible(true)}
                            style={styles.selectAreaButton}
                            icon="account-badge-outline"
                        >
                            {designationId
                                ? designations.find(d => d._id === designationId)?.title
                                : 'Select Designation'}
                        </Button>

                        <Portal>
                            <Modal
                                visible={designationMenuVisible}
                                onDismiss={() => setDesignationMenuVisible(false)}
                                contentContainerStyle={styles.areaModal}
                            >
                                <Text style={styles.areaModalTitle}>Select Designation</Text>
                                <ScrollView style={{ maxHeight: 300 }}>
                                    {designations.map(d => (
                                        <List.Item
                                            key={d._id}
                                            title={d.title}
                                            onPress={() => {
                                                setDesignationId(d._id);
                                                setDesignationMenuVisible(false);
                                            }}
                                            left={() => (
                                                <RadioButton
                                                    value={d._id}
                                                    status={designationId === d._id ? 'checked' : 'unchecked'}
                                                />
                                            )}
                                        />
                                    ))}
                                </ScrollView>
                                <Button mode="contained" onPress={() => setDesignationMenuVisible(false)}>
                                    Done
                                </Button>
                            </Modal>
                        </Portal>


                        {/* <RadioButton.Group
                            onValueChange={value => setIsActive(value === 'true')}
                            value={isActive ? 'true' : 'false'}
                        >
                            <View style={styles.radioRow}>
                                <RadioButton.Item label="Active" value="true" />
                                <RadioButton.Item label="Inactive" value="false" />
                            </View>
                        </RadioButton.Group> */}

                        {error ? (
                            <HelperText type="error" visible>
                                {error}
                            </HelperText>
                        ) : null}

                        <Button
                            mode="contained"
                            onPress={handleCreate}
                            loading={loading}
                            disabled={loading}
                            style={styles.createButton}
                            icon="plus"
                        >
                            Create Officer
                        </Button>
                    </ScrollView>
                </KeyboardAvoidingView>
            </Modal>
        </Portal>
    );
};

export default OfficerCreateModal;

const styles = StyleSheet.create({
    modalContent: {
        backgroundColor: '#fff',
        padding: 20,
        borderRadius: 16,
        width: '92%',
        maxHeight: '90%',
        alignSelf: 'center',
    },
    scrollWrapper: {
        maxHeight: 500,
    },
    title: {
        fontSize: 20,
        fontWeight: '700',
        marginBottom: 16,
        textAlign: 'center',
        color: '#0f172a',
    },
    label: {
        fontSize: 16,
        fontWeight: '500',
        marginBottom: 8,
        color: '#1e293b',
    },
    input: {
        marginBottom: 12,
    },
    radioRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 16,
    },
    createButton: {
        marginTop: 8,
        borderRadius: 8,
    },
    selectAreaButton: {
        marginBottom: 12,
        borderRadius: 8,
    },
    chipContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
        marginBottom: 16,
    },
    chip: {
        backgroundColor: '#f5f5f5',
        borderColor: '#ccc',
        borderRadius: 16,
        paddingHorizontal: 6,
        height: 32,
        elevation: 2,
    },
    areaModal: {
        backgroundColor: '#fff',
        padding: 20,
        borderRadius: 16,
        width: '90%',
        maxHeight: '80%',
        alignSelf: 'center',
    },
    areaModalTitle: {
        fontSize: 18,
        fontWeight: '600',
        marginBottom: 16,
        textAlign: 'center',
        color: '#0f172a',
    },
    areaModalHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 12,
    },
    areaModalTitle: {
        fontSize: 18,
        fontWeight: '600',
        color: '#0f172a',
    },
    selectAllText: {
        fontSize: 14,
        color: '#2563eb', // professional blue
        fontWeight: '500',
        marginLeft: 4,
    },

});
