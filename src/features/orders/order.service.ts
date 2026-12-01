import type { User } from "@prisma/client";
import { prismaClient } from "../../application/database";
import { ResponseError } from "../../error/responseError";
import { toOrderResponse, type CreateOrderRequest, type OrderResponse } from "./order.model";
import { OrderValidation } from "./order.validation";
import { Validation } from "../../validation/validation";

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

export class OrderService {
  static async create(user: User, request: CreateOrderRequest): Promise<OrderResponse> {
    const createRequest = Validation.validate(OrderValidation.CREATE, request);

    const productsId = createRequest.items.map((item) => item.product_id);
    const products = await prismaClient.product.findMany({
      where: {
        id: {
          in: productsId,
        },
      },
    });

    if (products.length !== productsId.length) {
      throw new ResponseError(404, "Beberapa produk tidak ditemukan");
    }

    let total = 0;

    const orderItemsData = createRequest.items.map((item) => {
      const product = products.find((p) => p.id === item.product_id);
      if (!product) {
        throw new ResponseError(404, `Produk dengan ID ${item.product_id} tidak ditemukan`);
      }

      const subTotal = product.price * item.quantity;
      total += subTotal;

      return {
        product_id: item.product_id,
        quantity: item.quantity,
        price: product.price,
      };
    });

    const order = await prismaClient.$transaction(async (tx) => {
      const newOrder = await tx.order.create({
        data: {
          username: user.username,
          customer_name: createRequest.customer_name,
          phone: createRequest.phone,
          shipping_address: createRequest.shipping_address,
          delivery_method: createRequest.delivery_method || "DELIVERY",
          payment_method: createRequest.payment_method || "COD",
          payment_channel: createRequest.payment_method === "TRANSFER" ? createRequest.payment_channel || "BCA" : null,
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
      throw new ResponseError(500, "Gagal membuat pesanan");
    }

    return toOrderResponse(order);
  }

  static async listByUser(user: User): Promise<OrderResponse[]> {
    const orders = await prismaClient.order.findMany({
      where: {
        username: user.username,
      },
      include: orderInclude,
      orderBy: {
        createdAt: "desc",
      },
    });

    return orders.map(toOrderResponse);
  }

  static async getByIdForUser(user: User, orderId: number): Promise<OrderResponse> {
    const order = await prismaClient.order.findUnique({
      where: { id: orderId },
      include: orderInclude,
    });

    if (!order) {
      throw new ResponseError(404, "Pesanan tidak ditemukan");
    }

    if (order.username !== user.username && user.role !== "ADMIN") {
      throw new ResponseError(403, "Anda tidak memiliki akses ke pesanan ini");
    }

    return toOrderResponse(order);
  }

  static async cancelByUser(user: User, orderId: number): Promise<OrderResponse> {
    const order = await prismaClient.order.findUnique({
      where: { id: orderId },
    });

    if (!order) {
      throw new ResponseError(404, "Pesanan tidak ditemukan");
    }

    if (order.username !== user.username && user.role !== "ADMIN") {
      throw new ResponseError(403, "Anda tidak memiliki izin membatalkan pesanan ini");
    }

    if (order.status !== "PENDING") {
      throw new ResponseError(400, "Hanya pesanan berstatus PENDING yang dapat dibatalkan");
    }

    const updated = await prismaClient.order.update({
      where: { id: orderId },
      data: { status: "CANCELLED" },
      include: orderInclude,
    });

    return toOrderResponse(updated);
  }
}
