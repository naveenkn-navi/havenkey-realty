import { z } from "zod";

export const contactInquirySchema = z.object({
  fullName: z.string().trim().min(2, "Please enter your full name"),
  email: z.string().trim().email("Please enter a valid email address"),
  phone: z
    .string()
    .trim()
    .min(8, "Please enter a valid phone number")
    .max(20, "Phone number is too long"),
  inquiryType: z.enum(["buying", "leasing", "nri_advisory", "general"]),
  message: z
    .string()
    .trim()
    .min(10, "Please share a few details (at least 10 characters)")
    .max(1000, "Message must be under 1000 characters"),
});

export type ContactInquiryValues = z.infer<typeof contactInquirySchema>;
