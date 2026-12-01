import type { Order, OrderStatus } from "@prisma/client";

export type DeliveryMethod = "DELIVERY" | "PICKUP";
export type PaymentMethod = "COD" | "CASHIER" | "TRANSFER";
export type PaymentChannel = "BCA" | "BNI" | "DANA" | "QRIS";

export type OrderWithItems = Order & {
  order_items: {
    product_id: number;
    quantity: number;
    price: number;
    product: {
      name: string;
      image?: string | null;
    };
  }[];
};

export type OrderResponse = {
  id: number;
  username: string;
  customer_name: string;
  phone: string;
  shipping_address: string;
  delivery_method: string;
  payment_method: string;
  payment_channel?: string | null;
  notes?: string | null;
  total: number;
  status: OrderStatus;
  createdAt: Date;
  items: {
    product_id: number;
    name: string;
    image?: string | null;
    quantity: number;
    price: number;
  }[];
};

export type CreateOrderRequest = {
  items: {
    product_id: number;
    quantity: number;
  }[];
  customer_name: string;
  phone: string;
  shipping_address: string;
  delivery_method?: DeliveryMethod;
  payment_method?: PaymentMethod;
  payment_channel?: PaymentChannel | null;
  notes?: string | null;
};

export type UpdateOrderRequest = {
  id: number;
  status: OrderStatus;
};

export function toOrderResponse(order: OrderWithItems): OrderResponse {
  return {
    id: order.id,
    username: order.username,
    customer_name: order.customer_name,
    phone: order.phone,
    shipping_address: order.shipping_address,
    delivery_method: order.delivery_method,
    payment_method: order.payment_method,
    payment_channel: order.payment_channel,
    notes: order.notes,
    total: order.total,
    status: order.status,
    createdAt: order.createdAt,
    items: order.order_items.map((item) => ({
      product_id: item.product_id,
      name: item.product.name,
      image: item.product.image,
      quantity: item.quantity,
      price: item.price,
    })),
  };
}
