import type { OrdersGateway } from "../../src/features/orders/repositories/ordersRepository/ordersRepository.types";
import type { ordersGatewayName } from "../../src/features/orders/repositories/ordersRepository/ordersRepository.utils";

/** Services an e2e test can answer through the bridge, keyed by their bridge name. */
export type BridgedServices = Record<typeof ordersGatewayName, OrdersGateway>;

export type BridgedServiceName = keyof BridgedServices;
