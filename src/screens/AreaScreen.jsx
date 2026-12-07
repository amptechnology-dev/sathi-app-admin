import React, { useEffect, useState } from 'react';
import { View, StyleSheet, FlatList } from 'react-native';
import {
    Text,
    ActivityIndicator,
    Surface,
    useTheme,
    Button,
    IconButton,
    Switch,
} from 'react-native-paper';
import Toast from 'react-native-toast-message';
import { apiCall } from '../utils/api';
import AreaCreateModal from '../components/AreaCreateModal';
import ConfirmModal from '../components/ConfirmModal';

const AreaScreen = () => {
    const theme = useTheme();
    const [loading, setLoading] = useState(false);
    const [refreshing, setRefreshing] = useState(false);
    const [areas, setAreas] = useState([]);
    const [modalVisible, setModalVisible] = useState(false);
    const [confirmVisible, setConfirmVisible] = useState(false);
    const [selectedAreaId, setSelectedAreaId] = useState(null);
    const [selectedArea, setSelectedArea] = useState(null);
    const [editMode, setEditMode] = useState(false);
    const [editArea, setEditArea] = useState(null);



    useEffect(() => {
        fetchAreaList();
    }, []);

    const fetchAreaList = async () => {
        setLoading(true);
        try {
            const res = await apiCall('/api/admin/area/list', 'GET');
            if (res?.areas) {
                setAreas(
                    Array.isArray(res.areas)
                        ? res.areas.filter(item => item && item._id)
                        : []
                );
            }
        } catch (error) {
            Toast.show({ type: 'error', text1: 'Failed to load areas' });
        } finally {
            setLoading(false);
        }
    };



    const handleRefresh = async () => {
        setRefreshing(true);
        try {
            const res = await apiCall('/api/admin/area/list', 'GET');
            if (res?.areas) {
                setAreas(
                    Array.isArray(res.areas)
                        ? res.areas.filter(item => item && item._id)
                        : []
                );
            }
        } catch (error) {
            Toast.show({ type: 'error', text1: 'Refresh failed' });
        } finally {
            setRefreshing(false);
        }
    };



    const handleNewAreaCreated = (newArea) => {
        setAreas((prev) => [newArea, ...prev]);
    };

    const handleConfirmDelete = (area) => {
        setSelectedArea(area);
        setConfirmVisible(true);
    };

    const handleAreaUpdated = (updatedArea) => {
        setAreas(prev =>
            prev.map(area => area._id === updatedArea._id ? updatedArea : area)
        );
    };

    const handleDelete = async () => {
        try {
            const res = await apiCall('/api/admin/area/delete', 'DELETE', {
                areaId: selectedArea?._id,
            });

            if (res?.success) {
                setAreas(prev => prev.filter(area => area._id !== selectedArea?._id));
                Toast.show({
                    type: 'success',
                    text1: res.message || 'Area deleted successfully',
                });
            } else {
                throw new Error(res?.message || 'Delete failed');
            }
        } catch (error) {
            Toast.show({
                type: 'error',
                text1: error.message || 'Something went wrong',
            });
        } finally {
            setConfirmVisible(false);
            setSelectedArea(null);
        }
    };



    const handleToggleActive = async (areaId, currentStatus) => {
        try {
            const res = await apiCall('/api/admin/area/status', 'PATCH', {
                areaId,
                isActive: !currentStatus,
            });

            if (res?.success) {
                setAreas(prev =>
                    prev.map(area =>
                        area._id === areaId ? { ...area, isActive: !currentStatus } : area
                    )
                );
                Toast.show({
                    type: 'success',
                    text1: res.message || 'Status updated successfully',
                });
            } else {
                throw new Error(res?.message || 'Failed to update status');
            }
        } catch (error) {
            Toast.show({
                type: 'error',
                text1: error.message,
            });
        }
    };


    const renderItem = ({ item }) => (
        <Surface style={styles.card} elevation={2}>
            <View style={styles.cardHeader}>
                <Text style={styles.areaName}>{item?.areaName}</Text>
                <IconButton
                    icon="pencil"
                    size={22}
                    iconColor="#1d4ed8"
                    onPress={() => {
                        setEditArea(item);
                        setEditMode(true);
                        setModalVisible(true);
                    }}
                />

                <IconButton
                    icon="delete"
                    size={24}
                    iconColor="#ef4444"
                    onPress={() => handleConfirmDelete(item)}
                />
            </View>

            <View style={styles.cardSubInfo}>
                <Text style={styles.areaCode}>Code: <Text style={{ textTransform: 'uppercase', fontWeight: '400' }}>{item?.areaCode}</Text></Text>

                <View style={styles.switchContainer}>
                    <Text
                        style={[
                            styles.statusText,
                            { marginLeft: 6, color: item?.isActive ? '#16a34a' : '#b91c1c' },
                        ]}
                    >
                        {item?.isActive ? 'Active' : 'Inactive'}
                    </Text>
                    <Switch
                        value={item?.isActive}
                        onValueChange={() => handleToggleActive(item?._id, item?.isActive)}
                        color={item?.isActive ? '#16a34a' : '#ef4444'}
                    />
                </View>
            </View>
        </Surface>
    );


    return (
        <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
            <View style={styles.header}>
                <Text style={styles.heading}>Area List</Text>
                <Button
                    icon="plus"
                    mode="contained"
                    onPress={() => setModalVisible(true)}
                    iconColor="#1d4ed8"
                    style={styles.createButton}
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
                    data={areas}
                    keyExtractor={(item, index) => item?._id ?? index.toString()}
                    renderItem={renderItem}
                    refreshing={refreshing}
                    onRefresh={handleRefresh}
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={{ paddingBottom: 100 }}
                />
            )}

            <AreaCreateModal
                visible={modalVisible}
                onClose={() => {
                    setModalVisible(false);
                    setEditMode(false);
                    setEditArea(null);
                }}
                onCreated={handleNewAreaCreated}
                onUpdated={handleAreaUpdated}
                defaultValue={editArea}
                mode={editMode ? 'edit' : 'create'}
            />


            <ConfirmModal
                visible={confirmVisible}
                onCancel={() => setConfirmVisible(false)}
                onConfirm={handleDelete}
                title="Delete Area"
                message={
                    <Text>
                        Are you sure to delete <Text style={{ fontWeight: 'bold', color: '#dc2626' }}>{selectedArea?.areaName}</Text>?
                    </Text>
                }
            />

        </View>
    );
};

export default AreaScreen;

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f1f5f9',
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
    createButton: {
        margin: 0,
    },
    loader: {
        marginTop: 60,
        alignItems: 'center',
    },
    card: {
        borderRadius: 16,
        backgroundColor: '#ffffff',
        padding: 14,
        marginVertical: 6,
        marginHorizontal: 16,
    },
    cardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    cardSubInfo: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    areaName: {
        fontSize: 18,
        flex: 1,
        fontWeight: '600',
        textTransform: 'capitalize',
        color: '#1e293b',
    },
    areaCode: {
        flex: 1,
        fontSize: 14,
        color: '#64748b',
    },
    statusPill: {
        borderWidth: 1,
        paddingHorizontal: 12,
        paddingVertical: 4,
        borderRadius: 20,
    },
    statusText: {
        fontSize: 13,
        fontWeight: '600',
    },
    switchContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
});
