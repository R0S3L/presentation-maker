import type { z } from 'zod';
import type { PresentationSchema } from '../schemas/presentation';

export type Presentation = z.infer<typeof PresentationSchema>;
