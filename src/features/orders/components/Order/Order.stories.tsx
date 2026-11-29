import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { makeItemEntityId, makeOrderEntityId } from "../../repositories";
import { OrderItemStub } from "../OrderItem/OrderItem.mock";
import type { Presenter } from "./Order.types";
import { OrderIsolate } from "./Order.isolate";

const presenter: Presenter = {
  hasOrder: true,
  orderId: "1",
  userId: "17",
  itemIds: [makeItemEntityId("1"), makeItemEntityId("2"), makeItemEntityId("3")],
  summaryLabel: "3 items",
  isDeleteOrderButtonDisabled: false,
};

const meta = {
  title: "Orders/Order",
  component: OrderIsolate,
  args: {
    orderId: makeOrderEntityId("1"),
    presenter,
    controller: { deleteOrderButtonClicked: fn() },
    OrderItem: OrderItemStub,
  },
  argTypes: {
    OrderItem: { control: false },
  },
  decorators: [
    (Story) => (
      <div className="w-140 max-w-full">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof OrderIsolate>;

export default meta;

type Story = StoryObj<typeof meta>;

export const MultipleItems: Story = {};

/** Summary label uses the singular form. */
export const SingleItem: Story = {
  args: { presenter: { ...presenter, itemIds: [makeItemEntityId("1")], summaryLabel: "1 item" } },
};

/** Order without items: "0 items" and an empty list. */
export const NoItems: Story = {
  args: { presenter: { ...presenter, itemIds: [], summaryLabel: "0 items" } },
};

/** Long identifiers in the header. */
export const LongValues: Story = {
  args: {
    presenter: {
      ...presenter,
      orderId: "3b8e7c1d-5a4f-4b2e-9d6c-8f7e6d5c4b3a",
      userId: "user-0123456789-abcdefghijklmnopqrstuvwxyz",
    },
  },
};

/** A delete is pending: the Delete Order button is disabled. */
export const DeleteInProgress: Story = {
  args: { presenter: { ...presenter, isDeleteOrderButtonDisabled: true } },
};

/** Order is unavailable (not loaded yet or deleted): renders nothing. */
export const NotFound: Story = {
  args: {
    presenter: {
      hasOrder: false,
      orderId: "",
      userId: "",
      itemIds: [],
      summaryLabel: "",
      isDeleteOrderButtonDisabled: false,
    },
  },
};
