import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import { ClientResponseError } from 'pocketbase';
import { slideImageTypes, uploadSlideImage } from '../services/storage';

export function useImageInput(onUploaded: (url: string) => void) {
  const inputRef = useRef<HTMLInputElement>(null);
  const mounted = useRef(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; };
  }, []);

  async function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = '';
    if (!file || uploading) return;
    setError('');
    setUploading(true);
    try {
      const url = await uploadSlideImage(file);
      if (mounted.current) onUploaded(url);
    } catch (err) {
      if (err instanceof ClientResponseError) {
        setError(err.status === 0
          ? 'Нет связи с PocketBase. Проверьте подключение и повторите загрузку.'
          : 'Сервер отклонил файл. Проверьте изображение и права доступа.');
      } else {
        setError(err instanceof Error ? err.message : 'Не удалось загрузить изображение.');
      }
    } finally {
      setUploading(false);
    }
  }

  return {
    inputRef, uploading, error, handleFileChange,
    accept: slideImageTypes.join(','),
    openFilePicker: () => inputRef.current?.click(),
  };
}
