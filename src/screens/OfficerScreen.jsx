import React, { useEffect, useState } from 'react';
import { View, StyleSheet, FlatList } from 'react-native';
import {
    Text,
    ActivityIndicator,
    Surface,
    useTheme,
    IconButton,
    Switch,
    Button,
} from 'react-native-paper';
import Toast from 'react-native-toast-message';
import { apiCall } from '../utils/api';



import ConfirmModal from '../components/ConfirmModal';
import OfficerCreateModal from '../components/OfficerCreateModal';
import OfficerEditModal from '../components/OfficerEditModal';

const OfficerScreen = () => {
    const theme = useTheme();
    const [loading, setLoading] = useState(false);
    const [refreshing, setRefreshing] = useState(false);
    const [officers, setOfficers] = useState([]);
    const [confirmVisible, setConfirmVisible] = useState(false);
    const [selectedOfficer, setSelectedOfficer] = useState(null);
    const [createModalVisible, setCreateModalVisible] = useState(false);
    const [editModalVisible, setEditModalVisible] = useState(false);
    const [editOfficerData, setEditOfficerData] = useState(null);

    useEffect(() => {
        fetchOfficerList();
    }, []);

    const fetchOfficerList = async () => {
        setLoading(true);
        try {
            const res = await apiCall('/api/officer/list', 'GET');
            if (res?.success && res?.data) {
                setOfficers(Array.isArray(res.data)
                    ? res.data.filter(item => item && item._id)
                    : []);
            }
        } catch (error) {
            Toast.show({ type: 'error', text1: 'Failed to load officers' });
        } finally {
            setLoading(false);
        }
    };

    const handleRefresh = async () => {
        setRefreshing(true);
        try {
            const res = await apiCall('/api/officer/list', 'GET');
            if (res?.success && res?.data) {
                setOfficers(Array.isArray(res.data)
                    ? res.data.filter(item => item && item._id)
                    : []);
            }
        } catch (error) {
            Toast.show({ type: 'error', text1: 'Refresh failed' });
        } finally {
            setRefreshing(false);
        }
    };

    const handleToggleActive = async (officerId, currentStatus) => {
        try {
            const res = await apiCall('/api/officer/update-status', 'PATCH', {
                id: officerId,
                isActive: !currentStatus,
            });

            if (res?.success && res?.data) {
                setOfficers(prev =>
                    prev.map(officer =>
                        officer._id === officerId
                            ? {
                                ...officer,
                                isActive: res.data.isActive,
                                AreaId: res.data.AreaId || officer.AreaId,
                            }
                            : officer
                    )
                );
                Toast.show({
                    type: 'success',
                    text1: res.message || 'Officer status updated successfully.',
                });
            } else {
                throw new Error(res?.message || 'Failed to update officer status');
            }
        } catch (error) {
            Toast.show({
                type: 'error',
                text1: error.message || 'Failed to update officer status.',
            });
        }
    };


    const handleConfirmDelete = (officer) => {
        setSelectedOfficer(officer);
        setConfirmVisible(true);
    };


    const handleDelete = async () => {
        try {
            const res = await apiCall('/api/officer/delete', 'DELETE', { id: selectedOfficer?._id });


            if (res?.success) {
                setOfficers(prev => prev.filter(officer => officer._id !== selectedOfficer?._id));
                Toast.show({
                    type: 'success',
                    text1: res.message || 'Officer deleted successfully.',
                });
            } else {
                // throw new Error(res?.message || 'Failed to delete officer');
                Toast.show({
                    type: 'error',
                    text1: res.message || 'Failed to delete officer.',
                });
            }
        } catch (error) {
            Toast.show({
                type: 'error',
                text1: error.message || 'Failed to delete officer.',
            });
        } finally {
            setConfirmVisible(false);
            setSelectedOfficer(null);

        }
    };


    const handleNewOfficerCreated = (newOfficer) => {
        setOfficers((prev) => [newOfficer, ...prev]);
    };

    const renderItem = ({ item }) => (
        <Surface style={styles.card} elevation={3}>
            <View style={styles.cardHeader}>
                {/* <View style={styles.avatarContainer}>
                    <Surface style={styles.avatar} elevation={2}>
                        <IconButton
                            icon="account-circle"
                            size={36}
                            iconColor={item.isActive ? '#2563eb' : '#64748b'}
                            style={{ margin: 0 }}
                        />
                    </Surface>
                </View> */}
                <View style={{ flex: 1, }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                        <Text style={styles.officerName}>{item?.officerName || '-'}</Text>
                        {item?.isActive && (
                            <IconButton icon="check-circle" size={18} iconColor="#16a34a" style={{ margin: 0, marginLeft: 2, }} />
                        )}
                    </View>
                    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: "flex-start" }}>
                        <IconButton icon="badge-account" size={16} iconColor="#64748b" style={{ marginRight: 2 }} />
                        <Text style={styles.designation}>{item?.designation || '-'}</Text>
                    </View>
                </View>
                <View style={styles.actionIcons}>
                    <IconButton
                        icon="pencil"
                        size={22}
                        iconColor="#0ea5e9"
                        onPress={() => {
                            setEditOfficerData(item);
                            setEditModalVisible(true);
                        }}
                        accessibilityLabel="Edit Officer"
                    />

                    <IconButton
                        icon="delete"
                        size={22}
                        iconColor="#ef4444"
                        onPress={() => handleConfirmDelete(item)}
                        style={{ marginLeft: 2 }}
                        accessibilityLabel="Delete Officer"
                    />

                </View>
            </View>
            <View style={styles.cardSubInfo}>
                <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}>
                    <IconButton icon="phone" size={16} iconColor="#2563eb" style={{ margin: 0, marginRight: 2 }} />
                    <Text style={styles.officerNumber}>{item?.officerNumber || '-'}</Text>
                </View>
                {/* <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}>
                    <IconButton icon="map-marker" size={16} iconColor="#f59e42" style={{ margin: 0, marginRight: 2 }} />
                    <Text style={styles.areaId}>
                        {typeof item.AreaId === 'object' && item.AreaId !== null
                            ? (item.AreaId.areaName || 'N/A')
                            : (item.AreaId || 'N/A')}
                    </Text>
                </View> */}
                <View style={styles.statusSwitchContainer}>
                    <Text
                        style={[
                            styles.statusText,
                            { color: item.isActive ? '#16a34a' : '#b91c1c', marginRight: 6 },
                        ]}
                    >
                        {item.isActive ? 'Active' : 'Inactive'}
                    </Text>
                    <Switch
                        value={item.isActive}
                        onValueChange={() => handleToggleActive(item._id, item.isActive)}
                        color={item.isActive ? '#16a34a' : '#ef4444'}
                    />
                </View>
            </View>
        </Surface>
    );

    return (
        <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
            <View style={styles.header}>
                <Text style={styles.heading}>Officer List</Text>
                <Button
                    icon="plus"
                    mode="contained"
                    onPress={() => setCreateModalVisible(true)}
                    iconColor="#1d4ed8"
                    style={styles.refreshButton}
                >
                    Create
                </Button>
            </View>

            {loading ? (
                <View style={styles.loader}>
                    <ActivityIndicator animating={true} size="large" />
                </View>
            ) : (
                <FlatList
                    data={officers}
                    keyExtractor={(item) => item._id}
                    renderItem={renderItem}
                    refreshing={refreshing}
                    onRefresh={handleRefresh}
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={{ paddingBottom: 100 }}
                    ListEmptyComponent={
                        <View style={styles.emptyContainer}>
                            <Text style={styles.emptyText}>No officers found.</Text>
                        </View>
                    }
                />
            )}

            <OfficerCreateModal
                visible={createModalVisible}
                onClose={() => setCreateModalVisible(false)}
                onCreated={handleNewOfficerCreated}
            />

            <ConfirmModal
                visible={confirmVisible}
                onCancel={() => setConfirmVisible(false)}
                onConfirm={handleDelete}
                title="Delete Officer"
                message={
                    <Text>
                        Are you sure to delete{' '}
                        <Text style={{ fontWeight: 'bold', color: '#dc2626' }}>
                            {selectedOfficer?.officerName}
                        </Text>
                        ?
                    </Text>
                }
            />
            <OfficerEditModal
                visible={editModalVisible}
                officer={editOfficerData}
                onClose={() => {
                    setEditModalVisible(false);
                    setEditOfficerData(null);
                }}
                onUpdated={(updatedOfficer) => {
                    setOfficers(prev =>
                        prev.map(o => o._id === updatedOfficer._id ? updatedOfficer : o)
                    );
                }}
            />
        </View>
    );
};

export default OfficerScreen;

const styles = StyleSheet.create({
    container: {
        flex: 1,
        paddingTop: 30,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginHorizontal: 16,
        marginVertical: 10,
    },
    heading: {
        fontSize: 26,
        fontWeight: 'bold',
        color: '#0f172a',
    },
    refreshButton: {
        margin: 0,
    },
    loader: {
        marginTop: 60,
        alignItems: 'center',
    },
    card: {
        borderRadius: 18,
        backgroundColor: '#fff',
        padding: 18,
        marginVertical: 8,
        marginHorizontal: 16,
        shadowColor: '#2563eb',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.10,
        shadowRadius: 8,
        elevation: 3,
        borderWidth: 1,
        borderColor: '#e0e7ef',
    },
    cardHeader: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    avatarContainer: {
        justifyContent: 'center',
        alignItems: 'center',
    },
    avatar: {
        borderRadius: 32,
        backgroundColor: '#e0e7ef',
        width: 48,
        height: 48,
        justifyContent: 'center',
        alignItems: 'center',
    },
    actionIcons: {
        flexDirection: 'row',
        alignItems: 'center',
        marginLeft: 8,
    },
    cardSubInfo: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 2,
        marginTop: 2,
    },
    statusSwitchContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    officerName: {
        fontSize: 18,
        fontWeight: '700',
        textTransform: 'capitalize',
        color: '#1e293b',
        marginRight: 2,
    },
    designation: {
        fontSize: 14,
        color: '#64748b',
        textTransform: 'capitalize',
    },
    officerNumber: {
        fontSize: 15,
        color: '#334155',
        fontWeight: '500',
    },
    areaId: {
        fontSize: 14,
        color: '#334155',
    },
    statusText: {
        fontSize: 13,
        fontWeight: '700',
    },
    switchContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    dateText: {
        fontSize: 12,
        color: '#64748b',
    },
    emptyContainer: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 60,
    },
    emptyText: {
        fontSize: 16,
        color: '#64748b',
    },
});