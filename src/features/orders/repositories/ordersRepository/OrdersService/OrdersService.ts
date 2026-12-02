import { isBridgeServiceEnabled } from "../../../../../utils/testing";
import type { OrdersResource } from "../../../stores";
import type { OrdersGateway } from "../ordersRepository.types";
import { makeBridgedOrdersService } from "./BridgedOrdersService";
import { makeInMemoryOrdersService } from "./InMemoryOrdersService";
import { makeRemoteOrdersService } from "./RemoteOrdersService";

export const makeOrdersService = (resource: OrdersResource): OrdersGateway => {
  if (isBridgeServiceEnabled()) {
    return makeBridgedOrdersService();
  }
  return resource === "local" ? makeInMemoryOrdersService() : makeRemoteOrdersService();
};
