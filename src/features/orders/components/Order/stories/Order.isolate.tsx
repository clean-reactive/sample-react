import type { ComponentProps, ComponentType, FC } from "react";
import { Isolate } from "../../../../../../.storybook/isolate/runtime";
import type { OrderItem } from "../../OrderItem";
import type { Controller, Presenter } from "../Order.types";
// In Storybook this resolves to an isolated copy of Order (see .storybook/isolate).
import { Order } from "../Order";
import type { OrderEntityId } from "../../../repositories";

export type OrderIsolateProps = {
  orderId: OrderEntityId;
  presenter: Presenter;
  controller: Controller;
  /** Rendered in place of each OrderItem child. */
  OrderItem: ComponentType<ComponentProps<typeof OrderItem>>;
};

/**
 * Order in isolation: receives its props plus the values its hooks would
 * provide and the component its OrderItem children render as. No store involved.
 */
export const OrderIsolate: FC<OrderIsolateProps> = ({
  presenter,
  controller,
  OrderItem,
  ...props
}) => (
  <Isolate
    mocks={{
      usePresenter: () => presenter,
      useController: () => controller,
      OrderItem,
    }}
  >
    <Order {...props} />
  </Isolate>
);
