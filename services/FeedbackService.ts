import AsyncStorage from '@react-native-async-storage/async-storage';

export type FeedbackCategoria = 'sugestao' | 'problema' | 'elogio' | 'outro';

export interface Feedback {
  id: string;
  usuarioNome: string;
  usuarioMatricula: string;
  categoria: FeedbackCategoria;
  mensagem: string;
  dataEnvio: string; // ISO string
  lido: boolean;
}

const STORAGE_KEY = '@biblioteca_feedbacks';

export const CATEGORIAS: { value: FeedbackCategoria; label: string; icon: string; color: string }[] = [
  { value: 'sugestao', label: 'Sugestão', icon: 'bulb-outline', color: '#F59E0B' },
  { value: 'problema', label: 'Problema', icon: 'warning-outline', color: '#EF4444' },
  { value: 'elogio', label: 'Elogio', icon: 'heart-outline', color: '#22C55E' },
  { value: 'outro', label: 'Outro', icon: 'chatbubble-outline', color: '#6366F1' },
];

export async function getFeedbacks(): Promise<Feedback[]> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as Feedback[];
  } catch {
    return [];
  }
}

export async function addFeedback(
  feedback: Omit<Feedback, 'id' | 'dataEnvio' | 'lido'>
): Promise<Feedback> {
  const feedbacks = await getFeedbacks();
  const novo: Feedback = {
    ...feedback,
    id: `fb_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    dataEnvio: new Date().toISOString(),
    lido: false,
  };
  feedbacks.unshift(novo);
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(feedbacks));
  return novo;
}

export async function marcarComoLido(id: string): Promise<void> {
  const feedbacks = await getFeedbacks();
  const idx = feedbacks.findIndex((f) => f.id === id);
  if (idx !== -1) {
    feedbacks[idx].lido = true;
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(feedbacks));
  }
}

export async function marcarTodosComoLidos(): Promise<void> {
  const feedbacks = await getFeedbacks();
  const atualizados = feedbacks.map((f) => ({ ...f, lido: true }));
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(atualizados));
}

export async function deletarFeedback(id: string): Promise<void> {
  const feedbacks = await getFeedbacks();
  const filtrados = feedbacks.filter((f) => f.id !== id);
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(filtrados));
}

export async function contarNaoLidos(): Promise<number> {
  const feedbacks = await getFeedbacks();
  return feedbacks.filter((f) => !f.lido).length;
}
