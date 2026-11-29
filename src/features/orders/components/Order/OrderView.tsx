import type { FC, ReactNode } from "react";
import type { Controller, Presenter } from "./Order.types";
import { deleteOrderButtonTestId, orderTestId } from "../../testIds";

export interface OrderViewProps {
  presenter: Presenter;
  controller: Controller;
  /** Item rows rendered inside the expandable items section. */
  children?: ReactNode;
}

/**
 * User interface unit of Order: renders the presenter's ViewModel and emits
 * controller events. Stateless; depends only on the Presenter and Controller
 * interfaces.
 */
export const OrderView: FC<OrderViewProps> = ({ presenter, controller, children }) => {
  if (!presenter.hasOrder) {
    return null;
  }

  return (
    <div className="card bg-base-200 shadow-md" data-testid={orderTestId}>
      <div className="card-body p-4 gap-3">
        <div className="flex items-start justify-between gap-4">
          <div className="flex flex-col gap-1">
            <div className="text-xs text-base-content/40 uppercase tracking-widest">Order</div>
            <code className="text-sm font-semibold">{presenter.orderId}</code>
            <div className="flex items-center gap-1 text-xs text-base-content/50">
              <span>User</span>
              <code>{presenter.userId}</code>
            </div>
          </div>
          <button
            className="btn btn-sm btn-error btn-outline shrink-0"
            data-testid={deleteOrderButtonTestId}
            disabled={presenter.isDeleteOrderButtonDisabled}
            onClick={controller.deleteOrderButtonClicked}
          >
            Delete Order
          </button>
        </div>
        <details className="group">
          <summary className="cursor-pointer select-none text-xs text-base-content/50 uppercase tracking-wider w-fit">
            {presenter.summaryLabel}
          </summary>
          <div className="mt-2 flex flex-col gap-1">{children}</div>
        </details>
      </div>
    </div>
  );
};
