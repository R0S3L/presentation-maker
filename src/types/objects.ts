import type { z } from 'zod';
import type { SlideObjectSchema, TextObjectSchema, ImageObjectSchema } from '../schemas/presentation';

export type SlideObject = z.infer<typeof SlideObjectSchema>;
export type TextObject = z.infer<typeof TextObjectSchema>;
export type ImageObject = z.infer<typeof ImageObjectSchema>;
