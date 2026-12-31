import { VoiceModelInfo } from '../types';

export const VOICE_MODELS: VoiceModelInfo[] = [
  {
    id: 'vosk-small-ru',
    name: 'Vosk Small RU (v0.22)',
    language: 'Русский',
    sizeMB: 45,
    description: 'Быстрый офлайн-распознаватель русской речи для телефона и ПК.',
    url: 'https://alphacephei.com/vosk/models/vosk-model-small-ru-0.22.zip',
  },
  {
    id: 'vosk-small-uk-nano',
    name: 'Vosk Small UK Nano (v3)',
    language: 'Українська',
    sizeMB: 73,
    description: 'Компактная офлайн-модель распознавания украинской речи.',
    url: 'https://alphacephei.com/vosk/models/vosk-model-small-uk-v3-nano.zip',
  },
  {
    id: 'whisper-tiny-int8',
    name: 'Whisper Tiny INT8 ONNX',
    language: 'RU / UK / EN',
    sizeMB: 41,
    description: 'Мультиязычный Whisper Tiny, понимает смешанную речь и сленг.',
    url: 'https://huggingface.co/onnx-community/whisper-tiny',
  },
  {
    id: 'whisper-base-int8',
    name: 'Whisper Base INT8 ONNX',
    language: 'RU / UK / EN',
    sizeMB: 77,
    description: 'Выше точность распознавания русских и украинских слов.',
    url: 'https://huggingface.co/onnx-community/whisper-base',
  },
];

export function isSpeechRecognitionSupported(): boolean {
  if (typeof window === 'undefined') return false;
  return Boolean((window as any).SpeechRecognition || (window as any).webkitSpeechRecognition);
}

export function startVoiceCapture(
  onResult: (text: string) => void,
  onError: (msg: string) => void,
  onEnd?: () => void,
  lang = 'ru-RU'
): () => void {
  const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
  if (!SR) {
    onError('Браузер не поддерживает голосовой ввод. На Android/Chrome всё работает автоматически.');
    onEnd?.();
    return () => {};
  }
  try {
    const rec = new SR();
    rec.lang = lang;
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    rec.onresult = (e: any) => {
      const text = e.results?.[0]?.[0]?.transcript ?? '';
      if (text) onResult(text);
    };
    rec.onerror = (e: any) => {
      onError(`Ошибка голоса: ${e.error || 'нет доступа к микрофону'}`);
    };
    rec.onend = () => onEnd?.();
    rec.start();
    return () => {
      try { rec.stop(); } catch {}
    };
  } catch (err: any) {
    onError(err?.message || 'Не удалось запустить микрофон');
    onEnd?.();
    return () => {};
  }
}
