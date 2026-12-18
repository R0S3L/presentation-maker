import { z } from 'zod';

// Поле type определяет, какие ещё поля нужны фону.
export const BackgroundSchema = z.discriminatedUnion('type', [
  z.object({ type: z.literal('none') }),
  z.object({ type: z.literal('color'), color: z.string() }),
  z.object({ type: z.literal('image'), imageUrl: z.string() }),
  z.object({
    type: z.literal('gradient'),
    colors: z.array(z.string()),
    angle: z.number().optional(),
  }),
]);

const BaseObjectSchema = z.object({
  id: z.string(),
  x_coord: z.number(),
  y_coord: z.number(),
  width: z.number(),
  height: z.number(),
});

export const TextObjectSchema = BaseObjectSchema.extend({
  name: z.string(),
  content: z.string(),
  fontFamily: z.string(),
  fontSize: z.number(),
  contentColor: z.string(),
});

export const ImageObjectSchema = BaseObjectSchema.extend({
  type: z.literal('image'),
  path: z.string(),
});

// У текста нет поля type, поэтому проверяем варианты через обычный union.
export const SlideObjectSchema = z.union([ImageObjectSchema, TextObjectSchema]);

export const SlideSchema = z.object({
  id: z.string(),
  name: z.string(),
  background: BackgroundSchema,
  objects: z.array(SlideObjectSchema),
});

export const PresentationSchema = z.object({
  id: z.string(),
  name: z.string().min(1).max(200),
  activeSlideId: z.string(),
  slides: z.array(SlideSchema),
});

export type Background = z.infer<typeof BackgroundSchema>;
export type TextObject = z.infer<typeof TextObjectSchema>;
export type ImageObject = z.infer<typeof ImageObjectSchema>;
export type SlideObject = z.infer<typeof SlideObjectSchema>;
export type Slide = z.infer<typeof SlideSchema>;
export type Presentation = z.infer<typeof PresentationSchema>;
