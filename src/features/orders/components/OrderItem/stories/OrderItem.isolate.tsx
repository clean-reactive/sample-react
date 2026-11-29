import type { FC } from "react";
import { Isolate } from "../../../../../../.storybook/isolate/runtime";
import type { Controller, OrderItemParams, Presenter } from "../OrderItem.types";
// In Storybook this resolves to an isolated copy of OrderItem (see .storybook/isolate).
import { OrderItem } from "../OrderItem";

export type OrderItemIsolateProps = OrderItemParams & {
  presenter: Presenter;
  controller: Controller;
};

/**
 * OrderItem in isolation: receives its props plus the values its presenter
 * and controller hooks would provide. No store involved.
 */
export const OrderItemIsolate: FC<OrderItemIsolateProps> = ({
  presenter,
  controller,
  ...props
}) => (
  <Isolate
    mocks={{
      usePresenter: () => presenter,
      useController: () => controller,
    }}
  >
    <OrderItem {...props} />
  </Isolate>
);
