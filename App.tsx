import { useEffect } from 'react';
import { useFonts } from 'expo-font';
import { Inter_400Regular, Inter_700Bold } from '@expo-google-fonts/inter';
import { View, ActivityIndicator, Linking } from 'react-native';
import {
  NavigationContainer,
  createNavigationContainerRef,
} from '@react-navigation/native';
import AppNavigator from './src/navigation/AppNavigator';
import { configurarNotificacoes } from './src/services/notifications';
import { RootStackParamList } from './src/navigation/types';
import { supabase } from './src/lib/supabase';

const navigationRef = createNavigationContainerRef<RootStackParamList>();

const linking = {
  prefixes: ['alertmed://'],
  config: {
    screens: {
      criarNovaSenha: 'reset-password',
    },
  },
};

export default function App() {
  const [fontsLoaded] = useFonts({
    Inter_400Regular,
    Inter_700Bold,
  });

  useEffect(() => {
    configurarNotificacoes();
  }, []);

  useEffect(() => {
async function processarLinkRecuperacao(url?: string | null) {
  if (!url || !url.includes('reset-password')) return;

      try {
        // Caso padrão (Implicit flow): tokens vêm após o "#"
        const fragmento = url.split('#')[1];
        if (fragmento) {
          const params = new URLSearchParams(fragmento);
          const access_token = params.get('access_token');
          const refresh_token = params.get('refresh_token');

          if (access_token && refresh_token) {
            const { error } = await supabase.auth.setSession({
              access_token,
              refresh_token,
            });

            if (!error && navigationRef.isReady()) {
              navigationRef.navigate('criarNovaSenha');
            }
            return;
          }
        }

        // Caso alternativo (PKCE): código vem após o "?"
        const query = url.split('?')[1]?.split('#')[0];
        if (query) {
          const params = new URLSearchParams(query);
          const code = params.get('code');

          if (code) {
            const { error } = await supabase.auth.exchangeCodeForSession(code);

            if (!error && navigationRef.isReady()) {
              navigationRef.navigate('criarNovaSenha');
            }
          }
        }
      } catch (err) {
        console.log('Erro ao processar link de recuperação:', err);
      }
    }

    Linking.getInitialURL().then(processarLinkRecuperacao);
    const subscription = Linking.addEventListener('url', ({ url }) => {
      processarLinkRecuperacao(url);
    });

    return () => subscription.remove();
  }, []);

  if (!fontsLoaded) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator />
      </View>
    );
  }

  return (
    <NavigationContainer ref={navigationRef} linking={linking}>
      <AppNavigator />
    </NavigationContainer>
  );
}