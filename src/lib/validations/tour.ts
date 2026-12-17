import { z } from "zod";

export const tourInquirySchema = z.object({
  buyerName: z.string().trim().min(2, "Please enter your full name"),
  buyerEmail: z.string().trim().email("Please enter a valid email address"),
  buyerPhone: z
    .string()
    .trim()
    .min(8, "Please enter a valid phone number")
    .max(20, "Phone number is too long"),
  tourType: z.enum(["in_person", "video_chat"]),
  preferredDate: z.string().min(1, "Please select a preferred date"),
  preferredTimeSlot: z.string().min(1, "Please select a time slot"),
  message: z.string().trim().max(500, "Message must be under 500 characters").optional(),
});

export type TourInquiryValues = z.infer<typeof tourInquirySchema>;
