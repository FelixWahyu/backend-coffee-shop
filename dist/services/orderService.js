"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.OrderService = void 0;
const database_1 = require("../application/database");
const responseError_1 = require("../error/responseError");
const orderModel_1 = require("../model/orderModel");
const orderValidation_1 = require("../validation/orderValidation");
const validation_1 = require("../validation/validation");
const orderInclude = {
    order_items: {
        include: {
            product: {
                select: {
                    name: true,
                    image: true,
                },
            },
        },
    },
};
class OrderService {
    static async create(user, request) {
        const createRequest = validation_1.Validation.validate(orderValidation_1.OrderValidation.CREATE, request);
        const productsId = createRequest.items.map((item) => item.product_id);
        const products = await database_1.prismaClient.product.findMany({
            where: {
                id: {
                    in: productsId,
                },
            },
        });
        if (products.length !== productsId.length) {
            throw new responseError_1.ResponseError(404, "Beberapa produk tidak ditemukan");
        }
        let total = 0;
        const orderItemsData = createRequest.items.map((item) => {
            const product = products.find((p) => p.id === item.product_id);
            if (!product) {
                throw new responseError_1.ResponseError(404, `Produk dengan ID ${item.product_id} tidak ditemukan`);
            }
            const subTotal = product.price * item.quantity;
            total += subTotal;
            return {
                product_id: item.product_id,
                quantity: item.quantity,
                price: product.price,
            };
        });
        const order = await database_1.prismaClient.$transaction(async (tx) => {
            const newOrder = await tx.order.create({
                data: {
                    username: user.username,
                    customer_name: createRequest.customer_name,
                    phone: createRequest.phone,
                    shipping_address: createRequest.shipping_address,
                    delivery_method: createRequest.delivery_method || "DELIVERY",
                    payment_method: createRequest.payment_method || "COD",
                    payment_channel: createRequest.payment_method === "TRANSFER"
                        ? createRequest.payment_channel || "BCA"
                        : null,
                    notes: createRequest.notes || null,
                    total,
                    status: "PENDING",
                },
            });
            await tx.orderItem.createMany({
                data: orderItemsData.map((item) => ({
                    ...item,
                    order_id: newOrder.id,
                })),
            });
            return tx.order.findUnique({
                where: {
                    id: newOrder.id,
                },
                include: orderInclude,
            });
        });
        if (!order) {
            throw new responseError_1.ResponseError(500, "Gagal membuat pesanan");
        }
        return (0, orderModel_1.toOrderResponse)(order);
    }
    static async listByUser(user) {
        const orders = await database_1.prismaClient.order.findMany({
            where: {
                username: user.username,
            },
            include: orderInclude,
            orderBy: {
                createdAt: "desc",
            },
        });
        return orders.map(orderModel_1.toOrderResponse);
    }
    static async getByIdForUser(user, orderId) {
        const order = await database_1.prismaClient.order.findUnique({
            where: { id: orderId },
            include: orderInclude,
        });
        if (!order) {
            throw new responseError_1.ResponseError(404, "Pesanan tidak ditemukan");
        }
        if (order.username !== user.username && user.role !== "ADMIN") {
            throw new responseError_1.ResponseError(403, "Anda tidak memiliki akses ke pesanan ini");
        }
        return (0, orderModel_1.toOrderResponse)(order);
    }
    static async cancelByUser(user, orderId) {
        const order = await database_1.prismaClient.order.findUnique({
            where: { id: orderId },
        });
        if (!order) {
            throw new responseError_1.ResponseError(404, "Pesanan tidak ditemukan");
        }
        if (order.username !== user.username && user.role !== "ADMIN") {
            throw new responseError_1.ResponseError(403, "Anda tidak memiliki izin membatalkan pesanan ini");
        }
        if (order.status !== "PENDING") {
            throw new responseError_1.ResponseError(400, "Hanya pesanan berstatus PENDING yang dapat dibatalkan");
        }
        const updated = await database_1.prismaClient.order.update({
            where: { id: orderId },
            data: { status: "CANCELLED" },
            include: orderInclude,
        });
        return (0, orderModel_1.toOrderResponse)(updated);
    }
}
exports.OrderService = OrderService;
