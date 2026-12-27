import { z } from "zod";
import { LEARNING_CATEGORIES } from "@/lib/data/types";

const optionalUrlSchema = z
  .string()
  .trim()
  .optional()
  .nullable()
  .transform((val) => (val && val.length > 0 ? val : null))
  .refine(
    (val) => {
      if (!val) return true;
      try {
        const parsed = new URL(val);
        return parsed.protocol === "http:" || parsed.protocol === "https:";
      } catch {
        return false;
      }
    },
    { message: "Please enter a valid http:// or https:// URL" }
  );

export const checkInSchema = z.object({
  category: z.enum(LEARNING_CATEGORIES),
  minutes_spent: z.coerce
    .number()
    .int("Minutes must be a whole number")
    .min(1, "Log at least 1 minute")
    .max(720, "Maximum 720 minutes (12 hours) per check-in"),
  description: z
    .string()
    .trim()
    .min(3, "Describe what you learned (at least 3 characters)")
    .max(280, "Description cannot exceed 280 characters"),
  image_url: optionalUrlSchema,
  code_snippet: z
    .string()
    .max(4000, "Code snippet cannot exceed 4,000 characters")
    .optional()
    .nullable()
    .transform((val) => (val && val.trim().length > 0 ? val : null)),
  github_url: optionalUrlSchema,
  resource_url: optionalUrlSchema,
});

export const profileEditSchema = z.object({
  username: z
    .string()
    .trim()
    .min(3, "Username must be at least 3 characters")
    .max(24, "Username must be 24 characters or less")
    .regex(
      /^[a-z0-9_]+$/,
      "Username may contain only lowercase letters, numbers, and underscores"
    ),
  full_name: z
    .string()
    .trim()
    .min(2, "Full name must be at least 2 characters")
    .max(60, "Full name is too long"),
  bio: z
    .string()
    .trim()
    .max(220, "Bio must be 220 characters or less")
    .default(""),
  location: z
    .string()
    .trim()
    .max(60, "Location is too long")
    .optional()
    .nullable()
    .transform((val) => (val && val.length > 0 ? val : null)),
  github_url: optionalUrlSchema,
  avatar_url: optionalUrlSchema,
  cover_url: optionalUrlSchema,
  timezone: z.string().trim().min(1).default("UTC"),
  daily_goal_minutes: z.coerce
    .number()
    .int()
    .min(10, "Minimum daily goal is 10 minutes")
    .max(480, "Maximum daily goal is 480 minutes"),
  learning_interests: z.array(z.string().trim().min(1)).max(12),
  skills: z.array(z.string().trim().min(1)).max(15),
});

export const commentSchema = z.object({
  content: z
    .string()
    .trim()
    .min(1, "Comment cannot be empty")
    .max(500, "Comment cannot exceed 500 characters"),
});

export const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export const signupSchema = z.object({
  full_name: z.string().trim().min(2, "Enter your full name").max(60),
  username: z
    .string()
    .trim()
    .min(3, "Username must be at least 3 characters")
    .max(24)
    .regex(/^[a-z0-9_]+$/, "Only lowercase letters, numbers, and underscores"),
  email: z.string().trim().email("Enter a valid email address"),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(72),
  referral_code: z.string().trim().optional().nullable(),
});

export const reportPostSchema = z.object({
  reason: z
    .string()
    .trim()
    .min(5, "Please explain why you are reporting this post")
    .max(500),
});
