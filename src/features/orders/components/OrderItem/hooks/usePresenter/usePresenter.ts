import type { OrderItemParams, Presenter } from "../../OrderItem.types";
import { useOrderByIdSelector } from "../../../../hooks";
import {
  useDeleteOrderMutation,
  useDeleteOrderItemMutation,
  makeDeleteOrderFixedCacheKey,
  makeDeleteOrderItemFixedCacheKey,
} from "../../../../repositories";

/**
 * Converts selector and mutation state into JSX-ready values. The presenter
 * performs no mutations and returns safe defaults while the item is unavailable.
 */
export const usePresenter = ({ orderId, itemId }: OrderItemParams): Presenter => {
  const order = useOrderByIdSelector(orderId);
  const [, { isLoading: isDeletingOrder }] = useDeleteOrderMutation({
    fixedCacheKey: makeDeleteOrderFixedCacheKey(orderId),
  });
  const [, { isLoading: isDeletingItem }] = useDeleteOrderItemMutation({
    fixedCacheKey: makeDeleteOrderItemFixedCacheKey(orderId, itemId),
  });

  const item = order?.itemEntities.find((candidate) => candidate.id === itemId);

  if (!item) {
    return {
      hasItem: false,
      itemId: "",
      productId: "",
      quantity: 0,
      isDeleteItemButtonDisabled: false,
    };
  }

  return {
    hasItem: true,
    itemId: item.id,
    productId: item.productId,
    quantity: item.quantity,
    isDeleteItemButtonDisabled: isDeletingOrder || isDeletingItem,
  };
};
