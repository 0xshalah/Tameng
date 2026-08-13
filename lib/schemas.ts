import { z } from "zod";

export const waitlistSchema = z.object({
  email: z.email().max(254),
  source: z.string().max(64),
});

export type WaitlistInput = z.infer<typeof waitlistSchema>;
