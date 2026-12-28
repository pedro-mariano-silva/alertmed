import { Alert, Platform } from 'react-native';
import * as Notifications from 'expo-notifications';

// Define como a notificação se comporta se disparar enquanto o app estiver aberto
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

const CHANNEL_ID = 'alertmed-lembretes';

// Antecedências em minutos: 10 min antes, 5 min antes e na hora exata
const ANTECEDENCIAS_MINUTOS = [10, 5, 0];

// No expo-notifications, weekday vai de 1 (Domingo) a 7 (Sábado)
const mapaSiglaParaExpoWeekday: Record<string, number> = {
  DOM: 1,
  SEG: 2,
  TER: 3,
  QUA: 4,
  QUI: 5,
  SEX: 6,
  SAB: 7,
};

function calcularHorarioComAntecedencia(
  weekday: number,
  hour: number,
  minute: number,
  minutosAntes: number
) {
  let totalMinutos = hour * 60 + minute - minutosAntes;
  let novoWeekday = weekday;

  if (totalMinutos < 0) {
    totalMinutos += 24 * 60;
    novoWeekday = weekday === 1 ? 7 : weekday - 1;
  }

  return {
    weekday: novoWeekday,
    hour: Math.floor(totalMinutos / 60),
    minute: totalMinutos % 60,
  };
}

export async function garantirPermissaoAlarmeExato(): Promise<boolean> {
  if (Platform.OS !== 'android') return true;

  try {
    const exactAlarm = await Notifications.getExactAlarmPermissionsAsync();
    if (exactAlarm.granted) return true;

    return await new Promise<boolean>((resolve) => {
      Alert.alert(
        'Permitir alarmes exatos',
        'Para que o AlertMed avise no minuto exato do seu remédio (sem atrasos), ative a permissão de "Alarmes e lembretes" na próxima tela.',
        [
          {
            text: 'Agora não',
            style: 'cancel',
            onPress: () => resolve(false),
          },
          {
            text: 'Ativar',
            onPress: async () => {
              try {
                const result =
                  await Notifications.requestExactAlarmPermissionsAsync();
                resolve(result.granted);
              } catch (e) {
                console.log('Erro ao solicitar alarme exato:', e);
                resolve(false);
              }
            },
          },
        ]
      );
    });
  } catch (e) {
    console.log('Aviso ao verificar permissão de alarme exato:', e);
    return false;
  }
}

export async function configurarNotificacoes(): Promise<boolean> {
  if (Platform.OS === 'android') {
    try {
      await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
        name: 'Lembretes de Medicamentos',
        importance: Notifications.AndroidImportance.MAX,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#FF8F00',
        sound: 'default',
        enableVibrate: true,
        lockscreenVisibility: Notifications.AndroidNotificationVisibility.PUBLIC,
      });
    } catch (e) {
      // Evita falha no Expo Go quando o canal nativo já existe ou não é suportado
      console.log('Aviso ao configurar canal de notificação:', e);
    }
  }

  const { status: statusAtual } = await Notifications.getPermissionsAsync();
  let statusFinal = statusAtual;

  if (statusAtual !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync();
    statusFinal = status;
  }

  if (statusFinal !== 'granted') {
    return false;
  }

  if (Platform.OS === 'android') {
    await garantirPermissaoAlarmeExato();
  }

  return true;
}

type AgendarParams = {
  medicamentoId: string;
  nome: string;
  dosagem: string;
  horarios: string[]; // Ex: ['08:00', '20:00']
  diasSelecionados: string[]; // Ex: ['SEG', 'QUA', 'SEX']
};

export async function agendarNotificacoesMedicamento({
  medicamentoId,
  nome,
  dosagem,
  horarios,
  diasSelecionados,
}: AgendarParams): Promise<void> {
  const permitido = await configurarNotificacoes();
  if (!permitido) {
    console.log('Permissão de notificação negada pelo usuário.');
    return;
  }

  // Remove agendamentos antigos deste medicamento para evitar duplicidade
  await cancelarNotificacoesMedicamento(medicamentoId);

  for (const diaSigla of diasSelecionados) {
    const weekday = mapaSiglaParaExpoWeekday[diaSigla];
    if (!weekday) continue;

    for (const horario of horarios) {
      const [hour, minute] = horario.split(':').map(Number);

      for (const minutosAntes of ANTECEDENCIAS_MINUTOS) {
        const ajustado = calcularHorarioComAntecedencia(
          weekday,
          hour,
          minute,
          minutosAntes
        );

        const title =
          minutosAntes === 0
            ? `Hora do remédio: ${nome}`
            : `Em ${minutosAntes} min: ${nome}`;

        const body =
          minutosAntes === 0
            ? `Tomar ${dosagem} (${horario})`
            : `Lembrete para tomar ${dosagem} às ${horario}`;

        await Notifications.scheduleNotificationAsync({
          content: {
            title,
            body,
            sound: 'default',
            priority: Notifications.AndroidNotificationPriority.MAX,
            data: {
              medicamentoId,
              minutosAntes,
              horarioOriginal: horario,
            },
          },
          trigger: {
            type: Notifications.SchedulableTriggerInputTypes.WEEKLY,
            weekday: ajustado.weekday,
            hour: ajustado.hour,
            minute: ajustado.minute,
            ...(Platform.OS === 'android'
              ? { channelId: CHANNEL_ID, delivery: 'alarmClock' }
              : {}),
          },
        });
      }
    }
  }

  // Exibe no terminal do VS Code os alarmes gravados para conferência
  const agendadas = await Notifications.getAllScheduledNotificationsAsync();
  console.log('Total de alarmes agendados no sistema:', agendadas.length);
  console.log(JSON.stringify(agendadas, null, 2));
}

export async function cancelarNotificacoesMedicamento(
  medicamentoId: string
): Promise<void> {
  const agendadas = await Notifications.getAllScheduledNotificationsAsync();

  for (const item of agendadas) {
    if (item.content.data?.medicamentoId === medicamentoId) {
      await Notifications.cancelScheduledNotificationAsync(item.identifier);
    }
  }
}