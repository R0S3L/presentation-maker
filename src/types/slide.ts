import type { z } from 'zod';
import type { SlideSchema, BackgroundSchema } from '../schemas/presentation';

export type Slide = z.infer<typeof SlideSchema>;
export type Background = z.infer<typeof BackgroundSchema>;
