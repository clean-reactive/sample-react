import { useCallback } from "react";
import type { Controller, OrderItemParams } from "../OrderItem.types";
import { useOrderByIdSelector } from "../../../hooks";
import {
  useDeleteOrderMutation,
  useDeleteOrderItemMutation,
  makeDeleteOrderFixedCacheKey,
  makeDeleteOrderItemFixedCacheKey,
} from "../../../repositories";

/**
 * Adapts UI events with an inline use case; decisions read entities, not
 * display values. Deleting the last item deletes the whole order.
 */
export const useController = ({ orderId, itemId }: OrderItemParams): Controller => {
  const order = useOrderByIdSelector(orderId);
  const [deleteOrder] = useDeleteOrderMutation({
    fixedCacheKey: makeDeleteOrderFixedCacheKey(orderId),
  });
  const [deleteItem] = useDeleteOrderItemMutation({
    fixedCacheKey: makeDeleteOrderItemFixedCacheKey(orderId, itemId),
  });
  const isLastItem = order?.itemEntities.length === 1;

  const deleteItemButtonClicked = useCallback(async () => {
    try {
      if (isLastItem) {
        await deleteOrder({ orderId }).unwrap();
      } else {
        await deleteItem({ orderId, itemId }).unwrap();
      }
    } catch (error: unknown) {
      console.error(error);
    }
  }, [isLastItem, deleteOrder, deleteItem, orderId, itemId]);

  return { deleteItemButtonClicked };
};
