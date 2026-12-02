import preview from "#.storybook/preview";
import { fn } from "storybook/test";
import { makeItemEntityId, makeOrderEntityId } from "../../../repositories";
import type { Presenter } from "../OrderItem.types";
import { OrderItemIsolate } from "./OrderItem.isolate";

const presenter: Presenter = {
  hasItem: true,
  itemId: "1",
  productId: "42",
  quantity: 1,
  isDeleteItemButtonDisabled: false,
};

const meta = preview.meta({
  title: "Orders/OrderItem",
  component: OrderItemIsolate,
  args: {
    orderId: makeOrderEntityId("1"),
    itemId: makeItemEntityId("1"),
    presenter,
    controller: { deleteItemButtonClicked: fn() },
  },
  decorators: [
    (Story) => (
      <div className="w-140 max-w-full">
        <Story />
      </div>
    ),
  ],
});

export const Default = meta.story();

export const LargeQuantity = meta.story({
  args: { presenter: { ...presenter, quantity: 99999 } },
});

/** Long identifiers wrap within the row. */
export const LongValues = meta.story({
  args: {
    presenter: {
      ...presenter,
      itemId: "9f1c2e4a-7b3d-4e8f-a6c5-1d2e3f4a5b6c",
      productId: "product-0123456789-abcdefghijklmnopqrstuvwxyz",
    },
  },
});

/** The item or its order is being deleted: the Delete Item button is disabled. */
export const DeleteInProgress = meta.story({
  args: { presenter: { ...presenter, isDeleteItemButtonDisabled: true } },
});

/** Item is unavailable: renders nothing. */
export const NotFound = meta.story({
  args: {
    presenter: {
      hasItem: false,
      itemId: "",
      productId: "",
      quantity: 0,
      isDeleteItemButtonDisabled: false,
    },
  },
});
