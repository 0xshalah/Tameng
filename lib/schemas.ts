import { z } from "zod";

export const waitlistSchema = z.object({
  email: z.email().max(254),
  source: z.string().max(64),
});

export type WaitlistInput = z.infer<typeof waitlistSchema>;

export const ideaSchema = z.object({
  idea: z.string().trim().min(20, "Ide terlalu pendek").max(2000),
});

export const answersSchema = z.object({
  answers: z.array(z.string().trim().max(500)).max(8),
});

export const securityTogglesSchema = z.object({
  hasLogin: z.boolean(),
  hasPersonalData: z.boolean(),
  hasPayments: z.boolean(),
  hasFileUploads: z.boolean(),
});

export const prdSchema = z.object({
  title: z.string().min(3).max(160),
  summary: z.string().min(10),
  problem: z.string().min(10),
  targetUsers: z.array(z.string()).min(1).max(6),
  userStories: z
    .array(
      z.object({
        role: z.string(),
        want: z.string(),
        soThat: z.string(),
        priority: z.enum(["P1", "P2", "P3"]),
      }),
    )
    .min(1)
    .max(12),
  moscow: z.object({
    must: z.array(z.string()),
    should: z.array(z.string()),
    could: z.array(z.string()),
    wont: z.array(z.string()),
  }),
  dataAndPrivacy: z.string(),
  securityNotes: z.array(z.string()),
  nonGoals: z.array(z.string()),
});

export type PrdOutput = z.infer<typeof prdSchema>;
