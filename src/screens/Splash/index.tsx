import { useEffect } from 'react';
import { View, Text, Image } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import * as SplashScreenExpo from 'expo-splash-screen';
import { RootStackParamList } from '../../navigation/types';
import styles from './styles';

type NavigationProps = NativeStackNavigationProp<RootStackParamList, 'Splash'>;

export default function SplashScreen() {
  const navigation = useNavigation<NavigationProps>();

  useEffect(() => {
    SplashScreenExpo.hideAsync();

    const timer = setTimeout(() => {
      navigation.replace('Login');
    }, 2500);

    return () => clearTimeout(timer);
  }, [navigation]);

  return (
    <View style={styles.container}>
      <Image
        source={require('../../../assets/images/elipse.png')}
        style={styles.elipse}
        resizeMode="contain"
      />
      <Image
        source={require('../../../assets/images/logoSplash.png')}
        style={styles.logo}
        resizeMode="contain"
      />
      <Text style={styles.subtitle}>BOAS VINDAS!</Text>
      <Text style={styles.subtitle2}>DESENVOLVIDO POR PEDRO MARIANO</Text>
    </View>
  );
}