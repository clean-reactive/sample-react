import type { ItemEntityId, OrderEntityId } from "../../repositories";

export interface OrderItemParams {
  orderId: OrderEntityId;
  itemId: ItemEntityId;
}

/**
 * Presenter contract consumed by OrderItem's JSX. Each property is a
 * behaviorless ViewModel value.
 */
export interface Presenter {
  hasItem: boolean;
  itemId: string;
  productId: string;
  quantity: number;
  isDeleteItemButtonDisabled: boolean;
}

/** User interactions emitted by OrderItem's JSX. */
export interface Controller {
  deleteItemButtonClicked: () => void;
}
