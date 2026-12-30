import {
  View,
  Text,
  Image,
  TextInput,
  TouchableOpacity,
  Alert,
  Linking,
} from 'react-native';
import Feather from '@expo/vector-icons/Feather';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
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
  'Criarconta'
>;

function traduzirErroCadastro(mensagem: string): string {
  const msg = mensagem.toLowerCase();

  if (msg.includes('already registered') || msg.includes('already exists')) {
    return 'Este e-mail já está cadastrado.';
  }
  if (msg.includes('invalid email') || msg.includes('validate email')) {
    return 'Informe um endereço de e-mail válido.';
  }
  if (msg.includes('password should be at least')) {
    return 'A senha deve ter pelo menos 6 caracteres.';
  }
  if (msg.includes('rate limit')) {
    return 'Muitas tentativas em pouco tempo. Aguarde um instante e tente novamente.';
  }

  return mensagem;
}

export default function Criarconta() {
  const navigation = useNavigation<NavigationProps>();

  const [usuario, setUsuario] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [repeteSenha, setRepeteSenha] = useState('');
  const [loading, setLoading] = useState(false);
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [mostrarRepeteSenha, setMostrarRepeteSenha] = useState(false);

  async function criarConta() {
    const nomeLimpo = usuario.trim();
    const emailLimpo = email.trim().toLowerCase();

    if (!nomeLimpo || !emailLimpo || !senha.trim() || !repeteSenha.trim()) {
      Alert.alert('Atenção', 'Preencha todos os campos.');
      return;
    }

    const emailValido = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailLimpo);
    if (!emailValido) {
      Alert.alert('Atenção', 'Informe um endereço de e-mail válido.');
      return;
    }

    if (senha.length < 6) {
      Alert.alert('Atenção', 'A senha deve ter pelo menos 6 caracteres.');
      return;
    }

    if (senha !== repeteSenha) {
      Alert.alert('Atenção', 'As senhas não coincidem.');
      return;
    }

    try {
      setLoading(true);

      const { data: comprou, error: erroCompra } = await supabase.rpc(
        'verificar_compra_ativa',
        { email_informado: emailLimpo }
      );

      if (erroCompra) {
        console.log('Erro ao verificar compra:', erroCompra.message);
        Alert.alert(
          'Erro',
          'Não foi possível validar sua compra agora. Tente novamente.'
        );
        return;
      }

      if (!comprou) {
        Alert.alert(
          'Compra não encontrada',
          'Use o mesmo e-mail informado na compra do AlertMed ou adquira o acesso para criar sua conta.',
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

      const { data, error } = await supabase.auth.signUp({
        email: emailLimpo,
        password: senha,
        options: {
          data: {
            nome: nomeLimpo,
          },
        },
      });

      if (error) {
        Alert.alert('Erro', traduzirErroCadastro(error.message));
        return;
      }

      if (!data.user) {
        Alert.alert('Erro', 'Não foi possível criar a conta.');
        return;
      }

      // Quando o Confirm email está ativado no Supabase, e-mail duplicado
      // retorna usuário sem identities em vez de lançar erro.
      if (data.user.identities && data.user.identities.length === 0) {
        Alert.alert('Atenção', 'Este e-mail já está cadastrado.');
        return;
      }

      Alert.alert(
        'Parabéns!',
        'Seu cadastro no AlertMed foi criado com sucesso. Você já pode fazer login!',
        [
          {
            text: 'Ir para o login',
            onPress: () => navigation.navigate('Login'),
          },
        ]
      );
    } catch (error) {
      console.log('Erro ao criar conta:', error);
      Alert.alert('Erro', 'Ocorreu um erro ao criar a conta.');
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

      <Text style={styles.title}>Crie sua conta</Text>

      <TextInput
        placeholder="Nome completo"
        placeholderTextColor="#838282"
        style={styles.inputNome}
        value={usuario}
        onChangeText={setUsuario}
        autoCapitalize="words"
        autoCorrect={false}
        editable={!loading}
      />
      <Feather
        name="user"
        size={20}
        color="black"
        style={styles.iconUser}
      />

      <TextInput
        placeholder="E-mail"
        placeholderTextColor="#838282"
        style={styles.inputCadEmail}
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
        editable={!loading}
      />
      <MaterialIcons
        name="alternate-email"
        size={20}
        color="black"
        style={styles.iconEmail}
      />

      <View style={styles.senhaContainer}>
        <TextInput
          placeholder="Senha"
          placeholderTextColor="#838282"
          style={styles.inputCadSenha}
          value={senha}
          onChangeText={setSenha}
          secureTextEntry={!mostrarSenha}
          autoCapitalize="none"
          autoCorrect={false}
          editable={!loading}
        />
        <TouchableOpacity
          onPress={() => setMostrarSenha(!mostrarSenha)}
          style={styles.eyeButtonSenha}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Ionicons
            name={mostrarSenha ? 'eye-off-outline' : 'eye-outline'}
            size={22}
            color="black"
          />
        </TouchableOpacity>
      </View>

      <SimpleLineIcons
        name="lock"
        size={20}
        color="black"
        style={styles.iconSenha}
      />

      <View style={styles.senhaContainer}>
        <TextInput
          placeholder="Repita a senha"
          placeholderTextColor="#838282"
          style={styles.inputCadSenha}
          value={repeteSenha}
          onChangeText={setRepeteSenha}
          secureTextEntry={!mostrarRepeteSenha}
          autoCapitalize="none"
          autoCorrect={false}
          editable={!loading}
        />
        <TouchableOpacity
          onPress={() => setMostrarRepeteSenha(!mostrarRepeteSenha)}
          style={styles.eyeButtonRepeteSenha}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Ionicons
            name={mostrarRepeteSenha ? 'eye-off-outline' : 'eye-outline'}
            size={22}
            color="black"
          />
        </TouchableOpacity>
      </View>

      <SimpleLineIcons
        name="lock"
        size={20}
        color="black"
        style={styles.iconRepeteSenha}
      />

      <TouchableOpacity
        style={[styles.buttonLogin, loading && { opacity: 0.7 }]}
        onPress={criarConta}
        disabled={loading}
      >
        <Text style={styles.buttonText}>
          {loading ? 'Criando conta...' : 'Criar conta'}
        </Text>
      </TouchableOpacity>
    </View>
  );
}