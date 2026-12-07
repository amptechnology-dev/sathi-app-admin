import { useNavigation } from '@react-navigation/native';
import React, { useContext, useEffect, useState } from 'react';
import { View, StyleSheet, Linking } from 'react-native';
import {
    Text,
    Button,
    Surface,
    Divider,
    useTheme,
    IconButton,
} from 'react-native-paper';
import AreaCreateModal from '../components/AreaCreateModal';
import OfficerCreateModal from '../components/OfficerCreateModal';
import { getUser, removeSession } from '../utils/storage';
import Toast from 'react-native-toast-message';
import { AuthContext } from '../context/AuthContext';

const Dashboard = () => {

    const { logout } = useContext(AuthContext)
    const navigation = useNavigation();
    const theme = useTheme();
    const [modalVisible, setModalVisible] = useState(false);
    const [createModalVisible, setCreateModalVisible] = useState(false);
    const [username, setUsername] = useState('');

    useEffect(() => {
        (async () => {
            const user = await getUser();
            if (user?.officerName) {
                setUsername(user.officerName);
            }
        })();
    }, []);

    const handleLogout = async () => {
        await logout();
        Toast.show({
            type: 'success',
            text1: 'Logged out successfully',
        });
        navigation.reset({
            index: 0,
            routes: [{ name: 'LoginScreen' }],
        });
    };
    const handlefeedback = () => {
        navigation.navigate("Feedback")
    };

    return (
        <View style={styles.container}>
            {/* Top Bar with improved styling */}
            <View style={styles.topBar}>
                <View>
                    <Text style={styles.greeting}>Welcome back</Text>
                    <Text
                        style={styles.title}
                        numberOfLines={2}
                        ellipsizeMode="tail"
                    >
                        {username}
                    </Text>
                </View>
                <View style={{ flexDirection: 'row', gap: 12 }}>
                    <IconButton
                        icon="comment-quote"
                        mode="contained"
                        size={24}
                        onPress={handlefeedback}
                        iconColor={theme.colors.primary}
                        style={styles.logoutButton}
                        containerColor={theme.colors.surface}
                    />
                    <IconButton
                        icon="power"
                        mode="contained"
                        size={24}
                        onPress={handleLogout}
                        iconColor={theme.colors.error}
                        style={styles.logoutButton}
                    />
                </View>
            </View>

            {/* Main Card with shadow and better spacing */}
            <Surface style={[styles.card, styles.cardElevation]}>
                <Text style={styles.sectionTitle}>Quick Actions</Text>

                {/* Action Buttons with consistent styling */}
                <View style={styles.actionsRow}>
                    <Button
                        icon="badge-account"
                        mode="contained"
                        onPress={() => navigation.navigate('DesignationScreen')}
                        style={[styles.actionButton, { backgroundColor: '#4f46e5' }]}
                        labelStyle={styles.actionLabel}
                        contentStyle={styles.buttonContent}
                    >
                        Create Designations
                    </Button>
                    <Button
                        icon="map-marker-plus"
                        mode="contained"
                        onPress={() => setModalVisible(true)}
                        style={[styles.actionButton, { backgroundColor: '#10b981' }]}
                        labelStyle={styles.actionLabel}
                        contentStyle={styles.buttonContent}
                    >
                        Create Area
                    </Button>
                    <Button
                        icon="account-plus"
                        mode="contained"
                        onPress={() => setCreateModalVisible(true)}
                        style={[styles.actionButton, { backgroundColor: '#f59e0b' }]}
                        labelStyle={styles.actionLabel}
                        contentStyle={styles.buttonContent}
                    >
                        Create Officer
                    </Button>
                </View>

                <Divider style={styles.divider} />

                {/* Navigation Buttons with improved styling */}
                <View style={styles.actionsColumn}>
                    <Button
                        icon="map-marker"
                        mode="outlined"
                        onPress={() => navigation.navigate('AreaScreen')}
                        style={styles.navButton}
                        labelStyle={styles.navLabel}
                        contentStyle={styles.buttonContent}
                    >
                        View Areas
                    </Button>
                    <Button
                        icon="account-group"
                        mode="outlined"
                        onPress={() => navigation.navigate('OfficerScreen')}
                        style={styles.navButton}
                        labelStyle={styles.navLabel}
                        contentStyle={styles.buttonContent}
                    >
                        View Officers
                    </Button>
                </View>
            </Surface>
            <View style={{ flex: 1, flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'center', }}>
                <Text style={{ fontStyle: 'italic', textAlign: 'center' }}>
                    Powered by{' '}
                    <Text
                        style={{ fontWeight: 'bold', textDecorationLine: 'underline' }}
                        onPress={() => Linking.openURL('https://amptechnology.in/')}
                    >
                        AMP Technology
                    </Text>
                </Text>

            </View>

            <AreaCreateModal
                visible={modalVisible}
                onClose={() => setModalVisible(false)}
                onCreated={(newArea) => console.log('Area created:', newArea)}
            />
            <OfficerCreateModal
                visible={createModalVisible}
                onClose={() => setCreateModalVisible(false)}
                onCreated={() => setCreateModalVisible(false)}
            />
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f8fafc',
        padding: 24,
    },
    topBar: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingTop: 10,
        marginBottom: 24,
    },
    greeting: {
        fontSize: 14,
        color: '#64748b',
    },
    title: {
        width: '75%',
        flexWrap: 'wrap',
        fontSize: 22,
        fontWeight: '700',
        color: '#0f172a',
        textTransform: 'capitalize',
    },
    logoutButton: {
        margin: 0,
    },
    card: {
        borderRadius: 16,
        padding: 24,
        backgroundColor: '#ffffff',
    },
    cardElevation: {
        elevation: 3,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 6,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: '600',
        color: '#1e293b',
        marginBottom: 20,
    },
    actionsRow: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 12,
        marginBottom: 12,
    },
    actionButton: {
        flex: 1,
        minWidth: '48%',
        borderRadius: 10,
        height: 48,
    },
    buttonContent: {
        height: '100%',
    },
    actionLabel: {
        color: '#ffffff',
        fontSize: 14,
        fontWeight: '500',
        letterSpacing: 0.5,
    },
    divider: {
        marginVertical: 20,
        backgroundColor: '#e2e8f0',
    },
    actionsColumn: {
        gap: 12,
    },
    navButton: {
        borderRadius: 10,
        borderColor: '#e2e8f0',
        borderWidth: 1.5,
        height: 48,
    },
    navLabel: {
        fontSize: 14,
        fontWeight: '500',
        color: '#334155',
    },
});

export default Dashboard;