import { z } from 'zod';
import { Role } from './enums.js';

export const updateUserRoleSchema = z.object({
  params: z.object({
    id: z.string().uuid("Invalid user ID")
  }),
  body: z.object({
    role: z.nativeEnum(Role)
  })
});
