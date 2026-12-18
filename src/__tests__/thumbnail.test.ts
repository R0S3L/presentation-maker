import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it } from 'vitest';
import { SlideThumbnail } from '../components/SlideThumbnail';
import { createTestPresentation } from '../data';
import type { Presentation } from '../types/presentation';

const sample = createTestPresentation();
function render(presentation: Presentation) {
  return renderToStaticMarkup(createElement(SlideThumbnail, { presentation }));
}

it('карточка показывает активный слайд, его фон и число остальных слайдов', () => {
  const html = render({ ...sample, activeSlideId: sample.slides[2].id });
  expect(html).toContain('Готово!');
  expect(html).toContain('#e8f5e9');
  expect(html).not.toContain('Добро пожаловать!');
  expect(html).toContain('+2');
});

it('при неизвестном ID показывает первый слайд, для одного слайда скрывает счётчик', () => {
  const html = render({ ...sample, activeSlideId: '', slides: [sample.slides[0]] });
  expect(html).toContain('Добро пожаловать!');
  expect(html).not.toContain('Всего слайдов');
});

it('оставляет карточку доступной для презентации без слайдов', () => {
  expect(render({ ...sample, activeSlideId: '', slides: [] })).toContain('Нет слайдов');
});
