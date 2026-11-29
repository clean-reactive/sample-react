import { memo, type FC } from "react";
import type { OrderParams } from "./Order.types";
import { OrderItem } from "../OrderItem";
import { useController, usePresenter } from "./hooks";
import { OrderView } from "./OrderView";

export const Order: FC<OrderParams> = memo((props) => {
  // presenter
  const presenter = usePresenter(props);

  // controller
  const controller = useController(props);

  // user interface
  return (
    <OrderView presenter={presenter} controller={controller}>
      {presenter.itemIds.map((itemId) => (
        <OrderItem key={itemId} orderId={props.orderId} itemId={itemId} />
      ))}
    </OrderView>
  );
});

Order.displayName = "Order";
