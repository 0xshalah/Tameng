import { z } from "zod";

export const waitlistSchema = z.object({
  email: z.email().max(254),
  source: z.string().max(64),
});

export type WaitlistInput = z.infer<typeof waitlistSchema>;

export const authCredentialsSchema = z.object({
  email: z.email().max(254),
  password: z.string().min(8).max(72),
});

export const emailOnlySchema = z.object({
  email: z.email().max(254),
});

export const resetPasswordSchema = z.object({
  password: z.string().min(8).max(72),
  confirmPassword: z.string().min(8).max(72),
}).refine((d) => d.password === d.confirmPassword, {
  message: "Konfirmasi password tidak sama.",
  path: ["confirmPassword"],
});

export const ideaSchema = z.object({
  idea: z.string().trim().min(20, "Ide terlalu pendek").max(2000),
});

export const answersSchema = z.object({
  answers: z.array(z.string().trim().max(500)).max(8),
});

export const documentContextSchema = z
  .string()
  .trim()
  .min(40)
  .max(12000)
  .optional();

export const securityTogglesSchema = z.object({
  hasLogin: z.boolean(),
  hasPersonalData: z.boolean(),
  hasPayments: z.boolean(),
  hasFileUploads: z.boolean(),
  hasRoles: z.boolean(),
});

export const prdSchema = z.object({
  title: z.string().min(3).max(160),
  summary: z.string().min(10),
  problem: z.string().min(10),
  targetUsers: z.array(z.string()).min(1).max(6),
  successMetrics: z.array(z.string()).min(1).max(8),
  functionalRequirements: z
    .array(
      z.object({
        id: z.string().min(2).max(12),
        statement: z.string().min(10),
        acceptance: z.array(z.string()).min(1).max(8),
        priority: z.enum(["P1", "P2", "P3"]),
      }),
    )
    .min(1)
    .max(15),
  dataModel: z
    .array(
      z.object({
        entity: z.string(),
        keyFields: z.string(),
        access: z.string(),
      }),
    )
    .max(12),
  nonFunctional: z.object({
    performance: z.array(z.string()),
    security: z.array(z.string()),
    privacy: z.string(),
  }),
  accessibility: z.array(z.string()).min(1).max(8),
  milestones: z
    .array(
      z.object({
        name: z.string(),
        goal: z.string(),
        items: z.array(z.string()).min(1),
      }),
    )
    .min(1)
    .max(6),
  openQuestions: z.array(z.string()).max(10),
  nonGoals: z.array(z.string()),
});

export type PrdOutput = z.infer<typeof prdSchema>;
