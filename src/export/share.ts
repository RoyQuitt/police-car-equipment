import type { Form } from '../types';
import { buildSummary } from './summary';
import { imageBlob, imageFileName } from './image';
import { toast } from '../ui/feedback';

export const downloadBlob = (blob: Blob, name: string): void => {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
};

/** Shares the form as text via the Web Share API, or copies it to the clipboard. */
export const shareText = async (f: Form, copiedMessage: string): Promise<void> => {
  const text = buildSummary(f);
  try {
    if (navigator.share) await navigator.share({ text });
    else {
      await navigator.clipboard.writeText(text);
      toast(copiedMessage);
    }
  } catch {
    // share cancelled or clipboard unavailable
  }
};

export const downloadImage = async (f: Form): Promise<void> => {
  downloadBlob(await imageBlob(f), imageFileName(f));
  toast('התמונה ירדה למכשיר');
};

/** Shares the form as a PNG file when supported, otherwise downloads it. */
export const shareImage = async (f: Form): Promise<void> => {
  const blob = await imageBlob(f);
  const name = imageFileName(f);
  const file = new File([blob], name, { type: 'image/png' });
  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title: 'בדיקת ציוד ניידת' });
      return;
    } catch (e) {
      if (e instanceof Error && e.name === 'AbortError') return;
    }
  }
  downloadBlob(blob, name);
  toast('התמונה ירדה למכשיר');
};
