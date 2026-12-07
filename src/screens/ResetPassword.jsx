import React, { useState } from 'react';
import { View, StyleSheet, ImageBackground, KeyboardAvoidingView, Platform, ScrollView, Linking } from 'react-native';
import { Text, TextInput, Button, useTheme, HelperText } from 'react-native-paper';
import Toast from 'react-native-toast-message';
import { apiCall } from '../utils/api';
import { useNavigation } from '@react-navigation/native';

const ResetPassword = () => {
    const { colors } = useTheme();
    const navigation = useNavigation();

    const [identifier, setIdentifier] = useState('');
    const [oldPassword, setOldPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');

    const [showOld, setShowOld] = useState(false);
    const [showNew, setShowNew] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);
    const [loading, setLoading] = useState(false);
    const [errors, setErrors] = useState({});

    const validate = () => {
        const newErrors = {};
        if (!identifier) newErrors.identifier = 'Contact number is required.';
        else if (!/^\d{10}$/.test(identifier)) newErrors.identifier = 'Enter valid 10-digit contact number.';
        if (!oldPassword) newErrors.oldPassword = 'Old password is required.';
        if (!newPassword) newErrors.newPassword = 'New password is required.';
        else if (newPassword.length < 6) newErrors.newPassword = 'Password must be at least 6 characters.';
        if (newPassword !== confirmPassword) newErrors.confirmPassword = 'Passwords do not match.';
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleReset = async () => {
        if (!validate()) return;

        setLoading(true);
        try {
            const res = await apiCall('/api/admin/reset-password', 'POST', {
                identifier,
                oldPassword,
                newPassword,
            });

            // Clear fields and navigate to login
            setTimeout(() => {
                setIdentifier('');
                setOldPassword('');
                setNewPassword('');
                setConfirmPassword('');
            }, 500);

            Toast.show({
                type: 'success',
                text1: 'Password reset successful!',
                text2: 'You can now login with your new password',
            });

            navigation.reset({
                index: 0,
                routes: [{ name: 'LoginScreen' }],
            });

        } catch (error) {
            Toast.show({
                type: 'error',
                text1: 'Reset Failed',
                text2: error.message || 'Something went wrong.',
            });
        } finally {
            setLoading(false);
        }
    };

    return (
        <ImageBackground
            source={require('../assets/gradient-bg.jpg')}
            style={styles.background}
            resizeMode="cover"
        >
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={styles.flex}
            >
                <ScrollView
                    contentContainerStyle={styles.scrollContainer}
                    keyboardShouldPersistTaps="handled"
                >
                    <View style={styles.overlay}>
                        <View style={[styles.card, { backgroundColor: colors.background }]}>
                            <Text variant="headlineSmall" style={[styles.title, { color: colors.primary }]}>
                                Reset Your Password
                            </Text>

                            <TextInput
                                label="Registration Code / Mobile"
                                value={identifier}
                                onChangeText={setIdentifier}
                                keyboardType="phone-pad"
                                style={styles.input}
                                error={!!errors.identifier}
                                mode="outlined"
                                left={<TextInput.Icon icon="account" />}
                                outlineColor={colors.outline}
                                activeOutlineColor={colors.primary}
                                theme={{ roundness: 12 }}
                            />
                            <HelperText type="error" visible={!!errors.identifier}>
                                {errors.identifier}
                            </HelperText>

                            <TextInput
                                label="Old Password"
                                value={oldPassword}
                                onChangeText={setOldPassword}
                                secureTextEntry={!showOld}
                                style={styles.input}
                                error={!!errors.oldPassword}
                                mode="outlined"
                                left={<TextInput.Icon icon="lock" />}
                                outlineColor={colors.outline}
                                activeOutlineColor={colors.primary}
                                right={
                                    <TextInput.Icon
                                        icon={showOld ? 'eye-off' : 'eye'}
                                        onPress={() => setShowOld(!showOld)}
                                    />
                                }
                                theme={{ roundness: 12 }}
                            />
                            <HelperText type="error" visible={!!errors.oldPassword}>
                                {errors.oldPassword}
                            </HelperText>

                            <TextInput
                                label="New Password"
                                value={newPassword}
                                onChangeText={setNewPassword}
                                secureTextEntry={!showNew}
                                style={styles.input}
                                error={!!errors.newPassword}
                                mode="outlined"
                                left={<TextInput.Icon icon="lock-reset" />}
                                outlineColor={colors.outline}
                                activeOutlineColor={colors.primary}
                                right={
                                    <TextInput.Icon
                                        icon={showNew ? 'eye-off' : 'eye'}
                                        onPress={() => setShowNew(!showNew)}
                                    />
                                }
                                theme={{ roundness: 12 }}
                            />
                            <HelperText type="error" visible={!!errors.newPassword}>
                                {errors.newPassword}
                            </HelperText>

                            <TextInput
                                label="Confirm New Password"
                                value={confirmPassword}
                                onChangeText={setConfirmPassword}
                                secureTextEntry={!showConfirm}
                                style={styles.input}
                                error={!!errors.confirmPassword}
                                mode="outlined"
                                left={<TextInput.Icon icon="lock-check" />}
                                outlineColor={colors.outline}
                                activeOutlineColor={colors.primary}
                                right={
                                    <TextInput.Icon
                                        icon={showConfirm ? 'eye-off' : 'eye'}
                                        onPress={() => setShowConfirm(!showConfirm)}
                                    />
                                }
                                theme={{ roundness: 12 }}
                            />
                            <HelperText type="error" visible={!!errors.confirmPassword}>
                                {errors.confirmPassword}
                            </HelperText>

                            <Button
                                mode="contained"
                                onPress={handleReset}
                                loading={loading}
                                disabled={loading}
                                style={styles.button}
                                contentStyle={{ height: 48 }}
                                labelStyle={{ fontSize: 16 }}
                            >
                                Reset Password
                            </Button>
                        </View>
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>
            <View style={{ alignItems: 'center', justifyContent: 'center', marginBottom: 50 }}>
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
        </ImageBackground>
    );
};

export default ResetPassword;

const styles = StyleSheet.create({
    background: {
        flex: 1,
    },
    flex: {
        flex: 1,
    },
    scrollContainer: {
        flexGrow: 1,
        justifyContent: 'center',
    },
    overlay: {
        flex: 1,
        // backgroundColor: 'rgba(0,0,0,0.3)',
        justifyContent: 'center',
        padding: 20,
    },
    card: {
        borderRadius: 16,
        padding: 24,
        elevation: 4,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
    },
    title: {
        textAlign: 'center',
        marginBottom: 24,
        fontWeight: '600',
    },
    input: {
        marginBottom: 4,
        backgroundColor: 'transparent',
    },
    button: {
        marginTop: 16,
        borderRadius: 8,
    },
});