import { z } from "zod";

export const guardianSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  phone: z.string().regex(/^\+?[1-9]\d{1,14}$/, "Invalid phone number"),
  email: z.string().email("Invalid email address"),
  address: z.string().min(5, "Address must be at least 5 characters"),
  city: z.string().min(2, "City is required"),
  nationalId: z.string().min(5, "National ID is required"),
  relationshipType: z.string().min(1, "Relationship type is required"),
});

export const orphanSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  age: z.number().min(0).max(18, "Age must be between 0 and 18"),
  gender: z.enum(["male", "female"]),
  guardianId: z.string().min(1, "Guardian is required"),
  educationLevel: z.string().min(1, "Education level is required"),
  healthStatus: z.enum(["good", "needs_attention", "critical"]),
  city: z.string().min(2, "City is required"),
});

export const sponsorSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
  phone: z.string().regex(/^\+?[1-9]\d{1,14}$/, "Invalid phone number"),
  city: z.string().min(2, "City is required"),
  preferredPayment: z.string().min(1, "Payment method is required"),
});

export const sponsorshipSchema = z.object({
  sponsorId: z.string().min(1, "Sponsor is required"),
  orphanId: z.string().min(1, "Orphan is required"),
  monthlyAmount: z.number().min(1, "Amount must be greater than 0"),
  paymentFrequency: z.enum(["monthly", "quarterly", "annual"]),
  startDate: z.string().min(1, "Start date is required"),
});

export type GuardianFormData = z.infer<typeof guardianSchema>;
export type OrphanFormData = z.infer<typeof orphanSchema>;
export type SponsorFormData = z.infer<typeof sponsorSchema>;
export type SponsorshipFormData = z.infer<typeof sponsorshipSchema>;
