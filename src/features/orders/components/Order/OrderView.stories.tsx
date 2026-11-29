import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { makeItemEntityId } from "../../repositories";
import type { Presenter } from "./Order.types";
import { OrderView } from "./OrderView";

const presenter: Presenter = {
  hasOrder: true,
  orderId: "1",
  userId: "17",
  itemIds: [makeItemEntityId("1"), makeItemEntityId("2"), makeItemEntityId("3")],
  summaryLabel: "3 items",
  isDeleteOrderButtonDisabled: false,
};

const meta = {
  title: "Orders/OrderView",
  component: OrderView,
  args: {
    presenter,
    controller: { deleteOrderButtonClicked: fn() },
  },
  // Item rows are placeholders, one per presenter itemId; OrderItem is reviewed
  // in its own stories.
  render: ({ presenter, controller }) => (
    <div className="w-140 max-w-full">
      <OrderView presenter={presenter} controller={controller}>
        {presenter.itemIds.map((itemId) => (
          <div
            key={itemId}
            className="px-4 py-2 rounded-lg border border-dashed border-base-content/30 text-xs text-base-content/50"
          >
            OrderItem itemId={itemId}
          </div>
        ))}
      </OrderView>
    </div>
  ),
} satisfies Meta<typeof OrderView>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Order with several items. */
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
