import { z } from "zod";
import { ORDER_STATUSES } from "@/db/schema";
import { normalizeBdPhone } from "./phone";
import { MAX_TRUCKS, parseTruckSizes } from "./trucks";

const emptyToUndef = (v: unknown) => (v === "" || v === null || v === undefined ? undefined : v);

const trimmed = (max: number) => z.string().trim().max(max, `Too long (max ${max} characters)`);

export const bdPhone = z
  .string({ required_error: "Phone number is required" })
  .trim()
  .transform((v, ctx) => {
    const n = normalizeBdPhone(v);
    if (!n) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: "Enter a valid Bangladeshi mobile number, e.g. 01712345678" });
      return z.NEVER;
    }
    return n;
  });

export const orderInputSchema = z.object({
  customerName: trimmed(80).min(2, "Please enter your name"),
  phone: bdPhone,
  productId: z.string().trim().min(1, "Please choose a product").max(64),
  sizeId: z.string().trim().max(64).optional().or(z.literal("")).transform((v) => v || undefined),
  orderUnit: z.enum(["cft", "truck"]).optional().default("cft"),
  quantityCft: z.preprocess(
    emptyToUndef,
    z.coerce
      .number({ invalid_type_error: "Enter quantity in CFT" })
      .int("Quantity must be a whole number")
      .min(10, "Minimum order is 10 CFT")
      .max(100000, "For very large orders please call us")
      .optional(),
  ),
  truckSizeCft: z.preprocess(emptyToUndef, z.coerce.number({ invalid_type_error: "Choose a truck size" }).int("Choose a truck size").positive("Choose a truck size").optional()),
  truckCount: z.preprocess(
    emptyToUndef,
    z.coerce
      .number({ invalid_type_error: "Enter number of trucks" })
      .int("Number of trucks must be a whole number")
      .min(1, "At least 1 truck")
      .max(MAX_TRUCKS, `For more than ${MAX_TRUCKS} trucks please call us`)
      .optional(),
  ),
  deliveryAddress: trimmed(300).min(5, "Please enter the delivery address / area"),
  preferredDate: z
    .string()
    .trim()
    .optional()
    .or(z.literal(""))
    .transform((v) => v || undefined)
    .refine((v) => !v || /^\d{4}-\d{2}-\d{2}$/.test(v), "Invalid date"),
  customerNote: trimmed(500).optional().or(z.literal("")).transform((v) => v || undefined),
  // anti-spam
  website: z.string().max(200).optional(), // honeypot: must stay empty
  startedAt: z.coerce.number().optional(), // ms timestamp when form was rendered
}).superRefine((v, ctx) => {
  if (v.orderUnit === "cft" && v.quantityCft === undefined) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["quantityCft"], message: "Enter quantity in CFT" });
  }
  if (v.orderUnit === "truck") {
    if (v.truckSizeCft === undefined) ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["truckSizeCft"], message: "Choose a truck size" });
    if (v.truckCount === undefined) ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["truckCount"], message: "Enter number of trucks" });
  }
});
export type OrderInput = z.input<typeof orderInputSchema>;

export const trackInputSchema = z.object({
  orderNumber: z
    .string({ required_error: "Enter your order number" })
    .trim()
    .toUpperCase()
    .regex(/^BSS-\d{6}-[A-Z0-9]{5}$/, "Order number looks like BSS-261128-AB12C"),
  phone: bdPhone,
});

export const statusSchema = z.enum(ORDER_STATUSES);

export const priceSchema = z
  .union([z.literal(""), z.coerce.number().int("Whole taka only").min(1, "Must be at least ৳1").max(1_000_000)])
  .transform((v) => (v === "" ? null : v));

export const settingsSchema = z.object({
  businessName: trimmed(80),
  tagline: trimmed(160),
  phone: z
    .string()
    .trim()
    .refine((v) => !v || normalizeBdPhone(v), "Enter a valid Bangladeshi mobile number")
    .transform((v) => (v ? normalizeBdPhone(v)! : "")),
  whatsapp: z
    .string()
    .trim()
    .refine((v) => !v || normalizeBdPhone(v), "Enter a valid Bangladeshi mobile number")
    .transform((v) => (v ? normalizeBdPhone(v)! : "")),
  email: z.string().trim().max(120).refine((v) => !v || z.string().email().safeParse(v).success, "Invalid email"),
  address: trimmed(200),
  deliveryAreas: trimmed(2000),
  businessHours: trimmed(120),
  facebookUrl: z
    .string()
    .trim()
    .max(300)
    .refine((v) => !v || /^https:\/\/(www\.|m\.|web\.)?(facebook\.com|fb\.com|fb\.me)\//i.test(v), "Enter a Facebook link starting with https://www.facebook.com/"),
  truckSizes: z
    .string()
    .trim()
    .max(100)
    .refine((v) => v.split(/[,\s]+/).filter(Boolean).every((p) => /^\d+$/.test(p) && Number(p) >= 10 && Number(p) <= 5000), "Enter truck sizes in CFT as whole numbers between 10 and 5000, separated by commas, e.g. 200, 400, 600")
    .transform((v) => (v ? parseTruckSizes(v).join(", ") : "")), // empty = use the default sizes
});

export function zodFieldErrors(err: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of err.issues) {
    const k = issue.path.join(".") || "_";
    if (!out[k]) out[k] = issue.message;
  }
  return out;
}
