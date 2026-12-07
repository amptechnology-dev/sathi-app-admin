import React, { useContext, useEffect } from 'react';
import { NavigationContainer, useNavigationContainerRef } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { View, ActivityIndicator, StatusBar } from 'react-native';
import { Provider as PaperProvider } from 'react-native-paper';
import Toast from 'react-native-toast-message';
import { AuthContext, AuthProvider } from '../context/AuthContext';
import LoginScreen from '../screens/LoginScreen';
import Dashboard from '../screens/Dashboard';
import { AppTheme } from '../constant/theme';
import AreaScreen from '../screens/AreaScreen';
import OfficerScreen from '../screens/OfficerScreen';
import NoInternetBanner from '../components/NoInternetBanner';
import ResetPassword from '../screens/ResetPassword';
import Feedback from '../screens/Feedback';
import DesignationScreen from '../screens/DesignationScreen ';

const Stack = createNativeStackNavigator();

const InnerNavigation = ({ navigationRef }) => {
  const { isAuthenticated, isLoading } = useContext(AuthContext);

  // Navigation reset once loading finishes
  useEffect(() => {
    if (!isLoading && navigationRef.isReady()) {
      navigationRef.reset({
        index: 0,
        routes: [{ name: isAuthenticated ? 'Dashboard' : 'LoginScreen' }],
      });
    }
  }, [isLoading, isAuthenticated, navigationRef]);

  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color={AppTheme.colors.primary} />
      </View>
    );
  }

  return (
    <NavigationContainer ref={navigationRef} theme={AppTheme}>
      <StatusBar barStyle="dark-content" backgroundColor={AppTheme.colors.background} />
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="LoginScreen" component={LoginScreen} />
        <Stack.Screen name="Dashboard" component={Dashboard} />
        <Stack.Screen name="AreaScreen" component={AreaScreen} />
        <Stack.Screen name="OfficerScreen" component={OfficerScreen} />
        <Stack.Screen name="DesignationScreen" component={DesignationScreen} />
        <Stack.Screen name="ResetPassword" component={ResetPassword} />
        <Stack.Screen name="Feedback" component={Feedback} />
      </Stack.Navigator>
      <NoInternetBanner />
    </NavigationContainer>
  );
};

const AppNavigation = () => {
  const navigationRef = useNavigationContainerRef();

  return (
    <PaperProvider theme={AppTheme}>
      <AuthProvider>
        <InnerNavigation navigationRef={navigationRef} />
      </AuthProvider>
    </PaperProvider>
  );
};

export default AppNavigation;
