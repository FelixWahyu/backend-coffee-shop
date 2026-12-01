import { z, ZodType } from "zod";

export class OrderValidation {
  static readonly CREATE: ZodType = z.object({
    items: z
      .array(
        z.object({
          product_id: z.number().int().positive(),
          quantity: z.number().int().positive(),
        }),
      )
      .min(1, "Minimal harus ada 1 produk untuk checkout"),
    customer_name: z
      .string()
      .trim()
      .min(2, "Nama penerima minimal 2 karakter")
      .max(100, "Nama penerima maksimal 100 karakter"),
    phone: z
      .string()
      .trim()
      .min(6, "Nomor telepon minimal 6 karakter")
      .max(50, "Nomor telepon maksimal 50 karakter"),
    shipping_address: z
      .string()
      .trim()
      .min(3, "Alamat pengiriman minimal 3 karakter")
      .max(500, "Alamat pengiriman maksimal 500 karakter"),
    delivery_method: z.enum(["DELIVERY", "PICKUP"]).default("DELIVERY"),
    payment_method: z.enum(["COD", "CASHIER", "TRANSFER"]).default("COD"),
    payment_channel: z.enum(["BCA", "BNI", "DANA", "QRIS"]).optional().nullable(),
    notes: z.string().trim().max(500, "Catatan maksimal 500 karakter").optional().nullable(),
  });

  static readonly UPDATE: ZodType = z.object({
    status: z.enum(["PENDING", "PAID", "CANCELLED"]),
  });
}
