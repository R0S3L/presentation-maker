import { PresentationSchema, type Presentation } from '../schemas/presentation';

type ValidationResult =
  | { ok: true; data: Presentation }
  | { ok: false; errors: string[] };

export function validatePresentation(data: unknown): ValidationResult {
  const result = PresentationSchema.safeParse(data);
  if (!result.success) {
    const errors = result.error.issues.map(issue => {
      const path = issue.path.join('.');
      return path ? path + ': ' + issue.message : issue.message;
    });
    return { ok: false, errors };
  }

  const { slides, activeSlideId } = result.data;
  if (slides.length && !slides.some(slide => slide.id === activeSlideId)) {
    return { ok: false, errors: ['Активный слайд отсутствует в презентации.'] };
  }
  if (new Set(slides.map(slide => slide.id)).size !== slides.length) {
    return { ok: false, errors: ['Идентификаторы слайдов повторяются.'] };
  }
  return { ok: true, data: result.data };
}

export function parsePresentationFile(text: string): ValidationResult {
  let data: unknown;
  try {
    data = JSON.parse(text.replace(/^\uFEFF/, ''));
  } catch {
    return { ok: false, errors: ['Файл содержит некорректный JSON.'] };
  }
  return validatePresentation(data);
}
