import type { Presentation } from '../types/presentation';
import { validatePresentation } from '../utils/validate';
import { Button } from './Button';

type Props = {
  presentation: Presentation;
  notify: (message: string, type: 'success' | 'error') => void;
};

export function ExportButton({ presentation, notify }: Props) {
  function download() {
    const result = validatePresentation(presentation);
    if (!result.ok) {
      notify('Экспорт невозможен. ' + result.errors[0], 'error');
      return;
    }

    try {
      const json = JSON.stringify(result.data, null, 2);
      const url = URL.createObjectURL(new Blob([json], { type: 'application/json' }));
      const link = document.createElement('a');
      try {
        link.href = url;
        link.download = result.data.name.replace(/[<>:"/\\|?*]/g, '_') + '.json';
        document.body.appendChild(link);
        link.click();
        notify('Скачивание JSON началось', 'success');
      } finally {
        link.remove();
        window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      }
    } catch {
      notify('Не удалось скачать JSON.', 'error');
    }
  }

  return <Button text="Скачать JSON" variant="secondary" onClick={download} />;
}
