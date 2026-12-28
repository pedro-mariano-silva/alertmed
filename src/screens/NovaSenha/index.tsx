import {
  View,
  Text,
  Image,
  TextInput,
  TouchableOpacity,
  Alert,
} from 'react-native';
import SimpleLineIcons from '@expo/vector-icons/SimpleLineIcons';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useState } from 'react';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../navigation/types';
import { supabase } from '../../lib/supabase';
import styles from './styles';

type NavigationProps = NativeStackNavigationProp<
  RootStackParamList,
  'criarNovaSenha'
>;

export default function NovaSenha() {
  const navigation = useNavigation<NavigationProps>();
  const [novaSenha, setNovaSenha] = useState('');
  const [repeteSenha, setRepeteSenha] = useState('');
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [mostrarRepeteSenha, setMostrarRepeteSenha] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleAtualizarSenha() {
    if (!novaSenha.trim() || !repeteSenha.trim()) {
      Alert.alert('Atenção', 'Preencha os dois campos de senha.');
      return;
    }

    if (novaSenha.length < 6) {
      Alert.alert('Atenção', 'A senha deve ter pelo menos 6 caracteres.');
      return;
    }

    if (novaSenha !== repeteSenha) {
      Alert.alert('Atenção', 'As senhas não coincidem.');
      return;
    }

    try {
      setLoading(true);

      const { error } = await supabase.auth.updateUser({
        password: novaSenha,
      });

      if (error) {
        Alert.alert('Erro', 'Não foi possível atualizar a senha. Solicite um novo link.');
        return;
      }

      // Encerra a sessão temporária de recuperação para o usuário logar com a nova senha
      await supabase.auth.signOut();

      Alert.alert('Sucesso', 'Sua senha foi atualizada com sucesso!', [
        {
          text: 'Ir para o login',
          onPress: () =>
            navigation.reset({
              index: 0,
              routes: [{ name: 'Login' }],
            }),
        },
      ]);
    } catch (error) {
      console.log('Erro ao atualizar senha:', error);
      Alert.alert('Erro', 'Ocorreu um erro ao atualizar sua senha.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <View style={styles.container}>
      <Image
        source={require('../../../assets/images/logo.png')}
        style={styles.logo}
        resizeMode="contain"
      />

      <Text style={styles.title}>NOVA SENHA</Text>

      <Text style={styles.subTitle}>
        Digite e confirme sua nova senha abaixo:
      </Text>

      <View style={styles.inputWrapper}>
        <SimpleLineIcons name="lock" size={20} color="black" style={styles.icon} />
        <TextInput
          placeholder="Nova senha"
          placeholderTextColor="#838282"
          style={styles.input}
          value={novaSenha}
          onChangeText={setNovaSenha}
          secureTextEntry={!mostrarSenha}
          autoCapitalize="none"
          autoCorrect={false}
          editable={!loading}
        />
        <TouchableOpacity
          onPress={() => setMostrarSenha(!mostrarSenha)}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Ionicons
            name={mostrarSenha ? 'eye-off-outline' : 'eye-outline'}
            size={22}
            color="black"
          />
        </TouchableOpacity>
      </View>

      <View style={styles.inputWrapper}>
        <SimpleLineIcons name="lock" size={20} color="black" style={styles.icon} />
        <TextInput
          placeholder="Repita a nova senha"
          placeholderTextColor="#838282"
          style={styles.input}
          value={repeteSenha}
          onChangeText={setRepeteSenha}
          secureTextEntry={!mostrarRepeteSenha}
          autoCapitalize="none"
          autoCorrect={false}
          editable={!loading}
        />
        <TouchableOpacity
          onPress={() => setMostrarRepeteSenha(!mostrarRepeteSenha)}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Ionicons
            name={mostrarRepeteSenha ? 'eye-off-outline' : 'eye-outline'}
            size={22}
            color="black"
          />
        </TouchableOpacity>
      </View>

      <TouchableOpacity
        style={[styles.button, loading && { opacity: 0.7 }]}
        onPress={handleAtualizarSenha}
        disabled={loading}
      >
        <Text style={styles.buttonText}>
          {loading ? 'Salvando...' : 'Salvar nova senha'}
        </Text>
      </TouchableOpacity>
    </View>
  );
}