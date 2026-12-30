import {
  View,
  Text,
  Image,
  TextInput,
  TouchableOpacity,
  Alert,
  Linking,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useState, useEffect } from 'react';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../navigation/types';
import Ionicons from '@expo/vector-icons/Ionicons';
import { supabase } from '../../lib/supabase';
import styles from './styles';

type NavigationProps = NativeStackNavigationProp<
  RootStackParamList,
  'Login'
>;

export default function Login() {
  const navigation = useNavigation<NavigationProps>();

  const [usuario, setUsuario] = useState('');
  const [senha, setSenha] = useState('');
  const [lembrar, setLembrar] = useState(false);
  const [mostrarCursor, setMostrarCursor] = useState(false);
  const [loading, setLoading] = useState(false);
  const [mostrarSenha, setMostrarSenha] = useState(false);

  const handleChangeUser = (text: string) => {
    setUsuario(text);

    if (text.length === 0) {
      setMostrarCursor(false);
    }
  };

  const handleChangeSenha = (text: string) => {
    setSenha(text);

    if (text.length === 0) {
      setMostrarCursor(false);
    }
  };

  useEffect(() => {
    carregarUsuario();
  }, []);

  async function carregarUsuario() {
    try {
      const usuarioSalvo = await AsyncStorage.getItem('usuario');

      if (usuarioSalvo) {
        setUsuario(usuarioSalvo);
        setLembrar(true);
      }
    } catch (error) {
      console.log('Erro ao carregar usuário salvo:', error);
    }
  }

  async function verificarAcessoComprador(email: string): Promise<boolean> {
    const { data, error } = await supabase
      .from('compradores')
      .select('ativo')
      .ilike('email', email.trim())
      .eq('ativo', true)
      .maybeSingle();

    if (error) {
      console.log('Erro ao verificar acesso:', error.message);
      return false;
    }

    return Boolean(data?.ativo);
  }

  async function fazerLogin() {
    if (!usuario.trim() || !senha.trim()) {
      Alert.alert('Atenção', 'Preencha e-mail e senha.');
      return;
    }

    try {
      setLoading(true);

      const { data, error } = await supabase.auth.signInWithPassword({
        email: usuario.trim(),
        password: senha,
      });

      if (error) {
        Alert.alert('Erro', error.message);
        return;
      }

      if (!data.user) {
        Alert.alert('Erro', 'Não foi possível realizar o login.');
        return;
      }

      const emailLogin = data.user.email ?? usuario.trim();
      const temAcesso = await verificarAcessoComprador(emailLogin);

      if (!temAcesso) {
        await supabase.auth.signOut();
        Alert.alert(
          'Acesso não encontrado',
          'Este e-mail ainda não possui uma compra ativa do AlertMed. Use o mesmo e-mail informado na compra ou adquira o acesso.',
          [
            { text: 'Fechar', style: 'cancel' },
            {
              text: 'Adquirir agora',
              onPress: () =>
                Linking.openURL('https://alertmed-site-venda.vercel.app/'),
            },
          ]
        );
        return;
      }

      if (lembrar) {
        await AsyncStorage.setItem('usuario', usuario.trim());
      } else {
        await AsyncStorage.removeItem('usuario');
      }

      navigation.navigate('Medicamento');
    } catch (error) {
      console.log('Erro no login:', error);
      Alert.alert('Erro', 'Ocorreu um erro ao tentar entrar.');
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

      <Text style={styles.title}>LOGIN</Text>

      <TextInput
        placeholder="E-mail"
        placeholderTextColor="#000000"
        style={styles.inputEmail}
        value={usuario}
        onChangeText={handleChangeUser}
        keyboardType="email-address"
        autoCapitalize="none"
        textAlign="center"
        selection={usuario.length === 0 ? { start: 0, end: 0 } : undefined}
        caretHidden={!mostrarCursor}
        onFocus={() => setMostrarCursor(true)}
        onBlur={() => setMostrarCursor(false)}
      />

      <View style={styles.senhaContainer}>
        <TextInput
          placeholder="Senha"
          placeholderTextColor="#000000"
          style={styles.inputSenha}
          value={senha}
          onChangeText={handleChangeSenha}
          secureTextEntry={!mostrarSenha}
          autoCapitalize="none"
          caretHidden={!mostrarCursor}
          onFocus={() => setMostrarCursor(true)}
          onBlur={() => setMostrarCursor(false)}
          selection={senha.length === 0 ? { start: 0, end: 0 } : undefined}
        />

        <TouchableOpacity
          onPress={() => setMostrarSenha(!mostrarSenha)}
          style={styles.eyeButton}
        >
          <Ionicons
            name={mostrarSenha ? 'eye-off-outline' : 'eye-outline'}
            size={28}
            color="#000"
          />
        </TouchableOpacity>
      </View>

      <TouchableOpacity
        style={styles.buttonLogin}
        onPress={fazerLogin}
        disabled={loading}
      >
        <Text style={styles.buttonText}>
          {loading ? 'Entrando...' : 'Logar'}
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.footer}
        onPress={() => navigation.navigate('Criarconta')}
        hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
      >
        <Text style={styles.textCriar}>Criar conta</Text>
      </TouchableOpacity>

      <Image
        source={require('../../../assets/images/line.png')}
        style={styles.line}
        resizeMode="contain"
        pointerEvents="none"
      />

      <Image
        source={require('../../../assets/images/line.png')}
        style={styles.line2}
        resizeMode="contain"
        pointerEvents="none"
      />

      <View style={styles.containerVersion} pointerEvents="none">
        <Text style={styles.versionText}>versão 1.0</Text>
      </View>

      <TouchableOpacity
        style={styles.footer}
        onPress={() => navigation.navigate('recuperaSenha')}
        hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
      >
        <Text style={styles.textForgetPassWord}>Esqueci minha senha</Text>
      </TouchableOpacity>

      <View style={styles.rememberContainer}>
        <TouchableOpacity
          style={[styles.checkbox, lembrar && styles.checkboxChecked]}
          onPress={() => setLembrar(!lembrar)}
        >
          {lembrar && <Text style={styles.check}>✓</Text>}
        </TouchableOpacity>

        <Text style={styles.rememberText}>Lembrar-me</Text>
      </View>
    </View>
  );
}