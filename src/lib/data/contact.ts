import { createClient } from "@/lib/supabase/client";
import type { ContactInquiryValues } from "@/lib/validations/contact";

export type ContactStatus = "new" | "contacted" | "resolved";

export interface ContactInquiryRecord {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  inquiryType: ContactInquiryValues["inquiryType"];
  message: string;
  status: ContactStatus;
  createdAt: string;
}

export async function submitContactInquiry(
  values: ContactInquiryValues
): Promise<{ ok: boolean; error?: string }> {
  const supabase = createClient();

  const { error } = await supabase.from("contact_inquiries").insert({
    full_name: values.fullName,
    email: values.email,
    phone: values.phone,
    inquiry_type: values.inquiryType,
    message: values.message,
    status: "new",
  });

  if (error) {
    return { ok: false, error: error.message };
  }
  return { ok: true };
}

export async function fetchAllAdminContacts(): Promise<ContactInquiryRecord[]> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("contact_inquiries")
    .select("*")
    .order("created_at", { ascending: false });

  if (error || !data) return [];

  return data.map((row: Record<string, unknown>) => ({
    id: String(row.id),
    fullName: String(row.full_name),
    email: String(row.email),
    phone: String(row.phone),
    inquiryType: row.inquiry_type as ContactInquiryValues["inquiryType"],
    message: String(row.message),
    status: row.status as ContactStatus,
    createdAt: String(row.created_at),
  }));
}

export async function updateAdminContactStatus(
  id: string,
  status: ContactStatus
): Promise<{ ok: boolean; error?: string }> {
  const supabase = createClient();
  const { error } = await supabase
    .from("contact_inquiries")
    .update({ status })
    .eq("id", id);

  if (error) return { ok: false, error: error.message };
  return { ok: true };
}
