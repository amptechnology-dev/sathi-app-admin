import React from 'react';
import AppNavigator from './src/navigation/AppNavigator';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import Toast from 'react-native-toast-message';
import { NetworkProvider } from './src/context/NetworkProvider';

const App = () => {
  return (
    <NetworkProvider>
      <GestureHandlerRootView style={{ flex: 1 }}>
        <AppNavigator />
        <Toast position="bottom" />
      </GestureHandlerRootView>
    </NetworkProvider>
  );
};

export default App;
