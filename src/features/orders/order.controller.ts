import type { NextFunction, Response } from "express";
import type { UserRequest } from "../../type/userRequest";
import type { CreateOrderRequest } from "./order.model";
import { OrderService } from "./order.service";

export class OrderController {
  static async create(req: UserRequest, res: Response, next: NextFunction) {
    try {
      const request: CreateOrderRequest = req.body as CreateOrderRequest;
      const response = await OrderService.create(req.user!, request);
      res.status(201).json({
        success: true,
        message: "Pesanan berhasil dibuat",
        data: response,
      });
    } catch (error) {
      next(error);
    }
  }

  static async listMyOrders(req: UserRequest, res: Response, next: NextFunction) {
    try {
      const response = await OrderService.listByUser(req.user!);
      res.status(200).json({
        success: true,
        message: "Berhasil mengambil daftar pesanan",
        data: response,
      });
    } catch (error) {
      next(error);
    }
  }

  static async getMyOrder(req: UserRequest, res: Response, next: NextFunction) {
    try {
      const orderId = Number(req.params.id);
      const response = await OrderService.getByIdForUser(req.user!, orderId);
      res.status(200).json({
        success: true,
        message: "Berhasil mengambil detail pesanan",
        data: response,
      });
    } catch (error) {
      next(error);
    }
  }

  static async cancelMyOrder(req: UserRequest, res: Response, next: NextFunction) {
    try {
      const orderId = Number(req.params.id);
      const response = await OrderService.cancelByUser(req.user!, orderId);
      res.status(200).json({
        success: true,
        message: "Pesanan berhasil dibatalkan",
        data: response,
      });
    } catch (error) {
      next(error);
    }
  }
}
