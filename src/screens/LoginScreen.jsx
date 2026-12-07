import React, { useContext, useState } from 'react';
import {
  View,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  TouchableWithoutFeedback,
  Keyboard,
  ImageBackground,
  Image,
  Linking,
} from 'react-native';
import {
  Text,
  TextInput,
  Button,
  HelperText,
  useTheme,
  Card,
  Divider,
} from 'react-native-paper';
import Toast from 'react-native-toast-message';
import { useNavigation } from '@react-navigation/native';
import { apiCall } from '../utils/api';
import { storeSession } from '../utils/storage';
import { AuthContext } from '../context/AuthContext';

const LoginScreen = () => {
  const { login } = useContext(AuthContext);
  const navigation = useNavigation();
  const theme = useTheme();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const validate = () => {
    if (!identifier.trim() || !password) {
      setError('Registration code/contact number and password are required.');
      return false;
    }
    setError('');
    return true;
  };

  const handleLogin = async () => {
    if (!validate()) return;
    setLoading(true);

    try {
      const res = await apiCall('/api/admin/login', 'POST', {
        identifier: identifier.trim(),
        password,
      });

      const token = res?.loginToken;
      const user = res?.user;

      if (token && user) {
        await login(token, user);   // ✅ call AuthProvider login
        Toast.show({ type: 'success', text1: 'Login Successful' });

        navigation.reset({
          index: 0,
          routes: [{ name: 'Dashboard' }],
        });
      } else {
        setError('Login failed: Token or user not found.');
      }
    } catch (err) {
      Toast.show({ type: 'error', text1: 'Login Error', text2: err.message });
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ImageBackground
      source={require('../assets/gradient-bg.jpg')} // Replace with your own background image
      style={styles.background}
      blurRadius={2}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.container}
      >
        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
          <View style={styles.innerContainer}>
            <Card style={[styles.card, { backgroundColor: theme.colors.background, }]} elevation={5}>
              <Card.Content style={{ backgroundColor: theme.colors.background }}>
                <View style={styles.logoContainer}>
                  {/* Replace with your logo */}
                  <Image
                    source={require('../assets/icon.png')}
                    style={styles.logo}
                    resizeMode='contain'
                  />
                  <Text style={styles.title}>Admin Portal</Text>
                  <Text style={styles.subtitle}>Sign in to continue</Text>
                </View>

                <TextInput
                  label="Registration Code / Mobile"
                  value={identifier}
                  onChangeText={setIdentifier}
                  autoCapitalize="characters"
                  autoCorrect={false}
                  style={styles.input}
                  keyboardType="default"
                  mode="outlined"
                  left={<TextInput.Icon icon="account" color={theme.colors.primary} />}
                  returnKeyType="next"
                  outlineColor={theme.colors.primary}
                  activeOutlineColor={theme.colors.primary}
                  theme={{ roundness: 12 }}
                  maxLength={10}
                />

                <TextInput
                  label="Password"
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry={!showPassword}
                  style={styles.input}
                  mode="outlined"
                  left={<TextInput.Icon icon="lock" color={theme.colors.primary} />}
                  right={
                    <TextInput.Icon
                      icon={showPassword ? 'eye-off' : 'eye'}
                      onPress={() => setShowPassword(!showPassword)}
                      forceTextInputFocus={false}
                      color={theme.colors.primary}
                    />
                  }
                  returnKeyType="done"
                  onSubmitEditing={handleLogin}
                  outlineColor={theme.colors.primary}
                  activeOutlineColor={theme.colors.primary}
                  theme={{ roundness: 12 }}
                />

                {error ? (
                  <HelperText type="error" visible={!!error} style={styles.errorText}>
                    {error}
                  </HelperText>
                ) : null}

                <Button
                  mode="contained"
                  onPress={handleLogin}
                  loading={loading}
                  disabled={loading}
                  style={styles.button}
                  contentStyle={{ height: 50 }}
                  labelStyle={styles.buttonLabel}
                  theme={{ roundness: 12 }}
                >
                  {loading ? 'Signing in...' : 'Sign In'}
                </Button>

                <View style={styles.footer}>
                  <Text style={styles.footerText}>Forgot/Change password?</Text>
                  <Button
                    compact
                    mode="text"
                    onPress={() => { navigation.navigate('ResetPassword') }}
                    labelStyle={styles.footerButton}
                  >
                    Reset here
                  </Button>
                </View>
              </Card.Content>
            </Card>
          </View>
        </TouchableWithoutFeedback>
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

const styles = StyleSheet.create({
  background: {
    flex: 1,
    resizeMode: 'cover',
  },
  container: {
    flex: 1,
  },
  innerContainer: {
    flex: 1,
    justifyContent: 'center',
    padding: 24,
  },
  card: {
    borderRadius: 24,
    paddingVertical: 32,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.2,
    shadowRadius: 10,
    elevation: 8,
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: 32,
  },
  logo: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#6200ee',
    marginBottom: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#333',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
  },
  input: {
    marginBottom: 16,
    backgroundColor: 'transparent',
  },
  button: {
    marginTop: 24,
    borderRadius: 12,
    shadowColor: '#6200ee',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  buttonLabel: {
    fontSize: 16,
    fontWeight: '600',
  },
  errorText: {
    fontSize: 14,
    textAlign: 'center',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 24,
  },
  footerText: {
    color: '#666',
    fontSize: 14,
  },
  footerButton: {
    fontSize: 14,
    fontWeight: '600',
  },
  divider: {
    marginVertical: 24,
    height: 1,
    backgroundColor: '#eee',
  },
});

export default LoginScreen;