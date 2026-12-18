import { useRef, useState, type ChangeEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { parsePresentationFile } from '../utils/validate';
import { Button } from './Button';

type Props = {
  beforeLeave?: () => Promise<boolean>;
  onError: (message: string) => void;
};

export function ImportButton({ beforeLeave, onError }: Props) {
  const input = useRef<HTMLInputElement>(null);
  const [reading, setReading] = useState(false);
  const navigate = useNavigate();

  async function openFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = '';
    if (!file) return;
    setReading(true);
    try {
      const result = parsePresentationFile(await file.text());
      if (!input.current) return;
      if (!result.ok) {
        onError('Не удалось импортировать. ' + result.errors[0]);
        return;
      }
      if (beforeLeave && !(await beforeLeave())) return;
      if (input.current) navigate('/editor', { state: { imported: result.data } });
    } catch {
      onError('Не удалось открыть файл. Попробуйте выбрать его ещё раз.');
    } finally {
      setReading(false);
    }
  }

  return (
    <>
      <input hidden ref={input} type="file" accept=".json,application/json" onChange={openFile} />
      <Button text={reading ? 'Чтение…' : 'Загрузить JSON'} variant="secondary"
        disabled={reading} onClick={() => input.current?.click()} />
    </>
  );
}
