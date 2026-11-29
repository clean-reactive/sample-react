import type { Meta, StoryObj } from "@storybook/react-vite";
import { createContext, useContext, type FC } from "react";
import { fn } from "storybook/test";
import { makeItemEntityId, makeOrderEntityId } from "../../../repositories";
import { OrderItemIsolate } from "../../OrderItem/stories/OrderItem.isolate";
import type {
  Controller as OrderItemController,
  OrderItemParams,
  Presenter as OrderItemPresenter,
} from "../../OrderItem/OrderItem.types";
import { OrderIsolate, type OrderIsolateProps } from "./Order.isolate";

type StoryArgs = Omit<OrderIsolateProps, "OrderItem"> & {
  /** Presenters of the OrderItem rows, matched by `itemId`. */
  orderItems: OrderItemPresenter[];
  orderItemController: OrderItemController;
};

const notFound: OrderItemPresenter = {
  hasItem: false,
  itemId: "",
  productId: "",
  quantity: 0,
  isDeleteItemButtonDisabled: false,
};

// Carries the item args to the rows rendered inside the isolated Order.
const OrderItemArgs = createContext<Pick<StoryArgs, "orderItems" | "orderItemController">>({
  orderItems: [],
  orderItemController: { deleteItemButtonClicked: () => {} },
});

const IsolatedOrderItem: FC<OrderItemParams> = (props) => {
  const { orderItems, orderItemController } = useContext(OrderItemArgs);
  return (
    <OrderItemIsolate
      {...props}
      presenter={orderItems.find((item) => item.itemId === props.itemId) ?? notFound}
      controller={orderItemController}
    />
  );
};

/**
 * Order with its OrderItem rows rendered as isolated OrderItems. Rows come from
 * `presenter.itemIds`; each row's data comes from `orderItems` (editable in Controls).
 */
const meta = {
  title: "Orders/Order/With Items",
  args: {
    orderId: makeOrderEntityId("1"),
    presenter: {
      hasOrder: true,
      orderId: "1",
      userId: "17",
      itemIds: [makeItemEntityId("1"), makeItemEntityId("2"), makeItemEntityId("3")],
      summaryLabel: "3 items",
      isDeleteOrderButtonDisabled: false,
    },
    controller: { deleteOrderButtonClicked: fn() },
    orderItems: [
      {
        hasItem: true,
        itemId: "1",
        productId: "42",
        quantity: 1,
        isDeleteItemButtonDisabled: false,
      },
      {
        hasItem: true,
        itemId: "2",
        productId: "57",
        quantity: 2,
        isDeleteItemButtonDisabled: false,
      },
      {
        hasItem: true,
        itemId: "3",
        productId: "63",
        quantity: 3,
        isDeleteItemButtonDisabled: false,
      },
    ],
    orderItemController: { deleteItemButtonClicked: fn() },
  },
  render: ({ orderItems, orderItemController, ...args }) => (
    <OrderItemArgs.Provider value={{ orderItems, orderItemController }}>
      <OrderIsolate {...args} OrderItem={IsolatedOrderItem} />
    </OrderItemArgs.Provider>
  ),
  decorators: [
    (Story) => (
      <div className="w-140 max-w-full">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<StoryArgs>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};
