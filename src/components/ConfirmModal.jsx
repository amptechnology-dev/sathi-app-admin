import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Modal, Portal, Text, Button } from 'react-native-paper';

const ConfirmModal = ({ visible, onConfirm, onCancel, title = "Are you sure?", message = "" }) => {
    return (
        <Portal>
            <Modal visible={visible} onDismiss={onCancel} contentContainerStyle={styles.modal}>
                <Text style={styles.title}>{title}</Text>
                {message ? <Text style={styles.message}>{message}</Text> : null}
                <View style={styles.actions}>
                    <Button onPress={onCancel} mode="text">Cancel</Button>
                    <Button onPress={onConfirm} mode="contained" buttonColor="#dc2626" textColor="white">
                        Delete
                    </Button>
                </View>
            </Modal>
        </Portal>
    );
};

const styles = StyleSheet.create({
    modal: {
        backgroundColor: 'white',
        margin: 20,
        borderRadius: 10,
        padding: 20,
    },
    title: {
        fontSize: 18,
        fontWeight: 'bold',
        marginBottom: 10,
    },
    message: {
        fontSize: 14,
        marginBottom: 20,
        color: '#475569',
    },
    actions: {
        flexDirection: 'row',
        justifyContent: 'flex-end',
    },
});

export default ConfirmModal;
