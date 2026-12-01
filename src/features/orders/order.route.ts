import express from "express";
import { OrderController } from "./order.controller";

const routerOrder = express.Router();

routerOrder.post("/orders", OrderController.create);
routerOrder.get("/orders", OrderController.listMyOrders);
routerOrder.get("/orders/:id", OrderController.getMyOrder);
routerOrder.patch("/orders/:id/cancel", OrderController.cancelMyOrder);

export default routerOrder;
