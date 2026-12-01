"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.toOrderResponse = toOrderResponse;
function toOrderResponse(order) {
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
