import * as FileSystem from 'expo-file-system/legacy';

import { VoiceCapture } from '../types/capture';
import { getCurrentSession, getStorageUploadRequest } from './supabaseClient';

const AUDIO_BUCKET = 'voice-captures';

type UploadVoiceCaptureResponse = {
  remoteId: string;
  hubStatus: string;
};

type HubUploadResponse = {
  id?: string;
  status?: string;
};

type HubStatusResponse = {
  status?: string;
  aiExtractionStatus?: string;
  processingError?: string | null;
  suggestionsCount?: number;
};

export type HubCaptureStatus = {
  label: string;
  processed: boolean;
};

// O audio vai direto ao Supabase Storage: o Hub roda na Vercel, que recusa requisicoes acima de 4,5 MB.
export async function uploadVoiceCapture(
  fileUri: string,
  metadata: VoiceCapture,
): Promise<UploadVoiceCaptureResponse> {
  const baseUrl = getHubApiBaseUrl();
  const session = await getCurrentSession();
  const audioStoragePath = `${session.user.id}/${metadata.id}/${getFileName(fileUri)}`;

  await uploadAudio(fileUri, audioStoragePath, session.access_token);

  // Um envio longo pode atravessar a validade do token, entao a sessao e lida de novo.
  const { access_token: accessToken } = await getCurrentSession();
  const response = await fetch(`${baseUrl}/api/voice-captures`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      audioStoragePath,
      localId: metadata.id,
      createdAt: metadata.createdAt,
      durationSeconds: metadata.durationSeconds,
      targetDurationSeconds: metadata.targetDurationSeconds,
      source: 'vozetiv-capture-mobile',
    }),
  });

  if (!response.ok) {
    throw new Error(getErrorMessage(response.status, await response.text()));
  }

  const data = (await response.json()) as HubUploadResponse;

  if (!data.id) {
    throw new Error('O Hub respondeu sem id remoto da captura.');
  }

  return {
    remoteId: data.id,
    hubStatus: describeHubStatus({ status: data.status ?? 'received' }).label,
  };
}

export async function getVoiceCaptureStatus(id: string): Promise<HubCaptureStatus> {
  const baseUrl = getHubApiBaseUrl();
  const { access_token: accessToken } = await getCurrentSession();
  const response = await fetch(`${baseUrl}/api/voice-captures/${encodeURIComponent(id)}`, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  if (!response.ok) {
    throw new Error(getErrorMessage(response.status, await response.text()));
  }

  return describeHubStatus((await response.json()) as HubStatusResponse);
}

async function uploadAudio(fileUri: string, path: string, accessToken: string): Promise<void> {
  const { url, headers } = getStorageUploadRequest(AUDIO_BUCKET, path, accessToken);
  // uploadAsync le o arquivo do disco, sem carregar a gravacao inteira na memoria.
  const result = await FileSystem.uploadAsync(url, fileUri, {
    httpMethod: 'POST',
    uploadType: FileSystem.FileSystemUploadType.BINARY_CONTENT,
    headers: {
      ...headers,
      'Content-Type': getMimeType(fileUri),
      // Permite tentar de novo quando o audio chegou, mas o registro no Hub falhou.
      'x-upsert': 'true',
    },
  });

  if (result.status < 200 || result.status >= 300) {
    throw new Error(getErrorMessage(result.status, result.body));
  }
}

function describeHubStatus(data: HubStatusResponse): HubCaptureStatus {
  if (data.aiExtractionStatus === 'completed') {
    const count = data.suggestionsCount ?? 0;
    return {
      label: count === 1 ? 'Processada, 1 sugestao no Hub' : `Processada, ${count} sugestoes no Hub`,
      processed: true,
    };
  }

  if (data.status === 'failed' || data.aiExtractionStatus === 'failed') {
    return {
      label: `Falha no processamento${data.processingError ? `: ${data.processingError}` : ''}`,
      processed: false,
    };
  }

  const labels: Record<string, string> = {
    received: 'Recebida, aguardando processamento no Hub',
    transcription_pending: 'Na fila de transcricao',
    transcribing: 'Transcrevendo',
    transcribed: 'Transcrita, organizando sugestoes',
    archived: 'Arquivada no Hub',
  };

  return { label: labels[data.status ?? ''] ?? data.status ?? 'Desconhecido', processed: false };
}

function getHubApiBaseUrl(): string {
  const baseUrl = process.env.EXPO_PUBLIC_HUB_API_URL?.trim();

  if (!baseUrl) {
    throw new Error(
      'EXPO_PUBLIC_HUB_API_URL nao configurada. Defina a URL do Hub antes de enviar capturas.',
    );
  }

  return baseUrl.replace(/\/$/, '');
}

function getErrorMessage(status: number, body: string): string {
  if (status === 401) {
    return 'Sessao ausente ou expirada. Faca login novamente para enviar ao Hub.';
  }

  if (status === 413) {
    return 'O audio passa do limite de 50 MB por captura.';
  }

  try {
    const data = JSON.parse(body) as { message?: string; error?: string | { message?: string } };
    const error = typeof data.error === 'string' ? data.error : data.error?.message;
    const message = data.message ?? error;

    if (message) {
      return message;
    }
  } catch {
    // A resposta pode ser HTML de um proxy; o codigo HTTP abaixo diz mais ao usuario.
  }

  return `Falha na comunicacao com o Hub. HTTP ${status}.`;
}

function getFileName(fileUri: string): string {
  const rawName = fileUri.split('/').pop() || 'capture.m4a';
  const safeName = rawName.replace(/[^a-zA-Z0-9._-]+/g, '-');
  return safeName.includes('.') ? safeName : `${safeName}.m4a`;
}

function getMimeType(fileUri: string): string {
  const extension = getFileName(fileUri).split('.').pop()?.toLowerCase();

  if (extension === 'aac') {
    return 'audio/aac';
  }

  if (extension === 'wav') {
    return 'audio/wav';
  }

  if (extension === 'mp3') {
    return 'audio/mpeg';
  }

  if (extension === '3gp') {
    return 'audio/3gpp';
  }

  return 'audio/mp4';
}
