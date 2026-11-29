import { MiddlewareRoute } from "@medusajs/framework";
import { requestsMiddlewares } from "./requests/middlewares";
import { returnRequestMiddlewares } from "./return-request/middlewares";

export const adminMiddlewares: MiddlewareRoute[] = [
  ...requestsMiddlewares,
  ...returnRequestMiddlewares
];
