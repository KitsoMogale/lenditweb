import { z } from "zod";
export const credentialsSchema = z.object({
  email: z.string().trim().email().max(254).transform(value => value.toLowerCase()),
  password: z.string().min(12).max(72).refine(value => new TextEncoder().encode(value).length <= 72, "Password must be at most 72 UTF-8 bytes"),
});
export const registrationSchema = credentialsSchema.extend({ name: z.string().trim().min(1).max(100) });
