import "./zod-config";
import { z } from "zod";

/** Shared by the browser form and the API route, so both enforce identical rules. */
export const enquirySchema = z.object({
  name: z.string().trim().min(2, "Please enter your name.").max(100),
  phone: z
    .string()
    .trim()
    .transform((v) => v.replace(/[\s\-()]/g, ""))
    .refine((v) => /^\+?\d{10,13}$/.test(v), "Enter a valid phone number (10 digits)."),
  email: z.string().trim().max(120).refine((v) => v === "" || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v), "Enter a valid email.").optional().default(""),
  device: z.string().trim().min(1, "Please select your device.").max(80),
  serviceMode: z.string().trim().max(100).optional().default(""),
  message: z.string().trim().min(5, "Please describe the issue (a few words is fine).").max(1000),
  /** Honeypot: real users never fill this. */
  website: z.string().max(0).optional().default(""),
  startedAt: z.number().optional(),
  sourcePage: z.string().max(300).optional().default(""),
  utm: z.record(z.string().max(200), z.string().max(300)).optional().default({}),
});
export type EnquiryInput = z.input<typeof enquirySchema>;
export type EnquiryData = z.output<typeof enquirySchema>;
