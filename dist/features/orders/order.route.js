"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const order_controller_1 = require("./order.controller");
const routerOrder = express_1.default.Router();
routerOrder.post("/orders", order_controller_1.OrderController.create);
routerOrder.get("/orders", order_controller_1.OrderController.listMyOrders);
routerOrder.get("/orders/:id", order_controller_1.OrderController.getMyOrder);
routerOrder.patch("/orders/:id/cancel", order_controller_1.OrderController.cancelMyOrder);
exports.default = routerOrder;
