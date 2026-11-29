import type { FC } from "react";
import type { ItemEntityId, OrderEntityId } from "../../../repositories";

/** Stand-in for OrderItem in isolated parents: renders its identity props only. */
export const OrderItemStub: FC<{ orderId: OrderEntityId; itemId: ItemEntityId }> = ({
  orderId,
  itemId,
}) => (
  <div className="px-4 py-2 rounded-lg border border-dashed border-base-content/30 text-xs text-base-content/50">
    OrderItem orderId={orderId} itemId={itemId}
  </div>
);
