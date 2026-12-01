"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.OrderValidation = void 0;
const zod_1 = require("zod");
class OrderValidation {
    static CREATE = zod_1.z.object({
        items: zod_1.z
            .array(zod_1.z.object({
            product_id: zod_1.z.number().int().positive(),
            quantity: zod_1.z.number().int().positive(),
        }))
            .min(1, "Minimal harus ada 1 produk untuk checkout"),
        customer_name: zod_1.z
            .string()
            .trim()
            .min(2, "Nama penerima minimal 2 karakter")
            .max(100, "Nama penerima maksimal 100 karakter"),
        phone: zod_1.z
            .string()
            .trim()
            .min(6, "Nomor telepon minimal 6 karakter")
            .max(50, "Nomor telepon maksimal 50 karakter"),
        shipping_address: zod_1.z
            .string()
            .trim()
            .min(3, "Alamat pengiriman minimal 3 karakter")
            .max(500, "Alamat pengiriman maksimal 500 karakter"),
        delivery_method: zod_1.z.enum(["DELIVERY", "PICKUP"]).default("DELIVERY"),
        payment_method: zod_1.z.enum(["COD", "CASHIER", "TRANSFER"]).default("COD"),
        payment_channel: zod_1.z.enum(["BCA", "BNI", "DANA", "QRIS"]).optional().nullable(),
        notes: zod_1.z.string().trim().max(500, "Catatan maksimal 500 karakter").optional().nullable(),
    });
    static UPDATE = zod_1.z.object({
        status: zod_1.z.enum(["PENDING", "PAID", "CANCELLED"]),
    });
}
exports.OrderValidation = OrderValidation;
