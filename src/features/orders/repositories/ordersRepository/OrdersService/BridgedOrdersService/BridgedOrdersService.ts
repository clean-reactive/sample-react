import { makeBridgedService, type BridgedServiceMethods } from "../../../../../../utils/testing";
import type { OrdersGateway } from "../../ordersRepository.types";
import { ordersGatewayName } from "../../ordersRepository.utils";

const bridgedOrdersServiceMethods: BridgedServiceMethods<OrdersGateway> = {
  getOrders: true,
  deleteOrder: true,
  deleteItem: true,
};

/** Orders gateway answered by an e2e test through the gateway bridge. */
export const makeBridgedOrdersService = (): OrdersGateway =>
  makeBridgedService<OrdersGateway>(ordersGatewayName, bridgedOrdersServiceMethods);
