"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.OrderController = void 0;
const orderService_1 = require("../services/orderService");
class OrderController {
    static async create(req, res, next) {
        try {
            const request = req.body;
            const response = await orderService_1.OrderService.create(req.user, request);
            res.status(201).json({
                success: true,
                message: "Pesanan berhasil dibuat",
                data: response,
            });
        }
        catch (error) {
            next(error);
        }
    }
    static async listMyOrders(req, res, next) {
        try {
            const response = await orderService_1.OrderService.listByUser(req.user);
            res.status(200).json({
                success: true,
                message: "Berhasil mengambil daftar pesanan",
                data: response,
            });
        }
        catch (error) {
            next(error);
        }
    }
    static async getMyOrder(req, res, next) {
        try {
            const orderId = Number(req.params.id);
            const response = await orderService_1.OrderService.getByIdForUser(req.user, orderId);
            res.status(200).json({
                success: true,
                message: "Berhasil mengambil detail pesanan",
                data: response,
            });
        }
        catch (error) {
            next(error);
        }
    }
    static async cancelMyOrder(req, res, next) {
        try {
            const orderId = Number(req.params.id);
            const response = await orderService_1.OrderService.cancelByUser(req.user, orderId);
            res.status(200).json({
                success: true,
                message: "Pesanan berhasil dibatalkan",
                data: response,
            });
        }
        catch (error) {
            next(error);
        }
    }
}
exports.OrderController = OrderController;
