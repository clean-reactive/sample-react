import { expect, type Page } from "@playwright/test";

const orderTestId = "orders-order-test-id";
const deleteOrderButtonTestId = "orders-delete-order-button-test-id";
const totalItemQuantityTestId = "orders-total-item-quantity-test-id";

export const parseList = (list: string): string[] =>
  list
    .split(",")
    .map((value) => value.trim())
    .filter(Boolean);

const orderCards = (page: Page) => page.getByTestId(orderTestId);

const displayedOrderIds = (page: Page): Promise<string[]> =>
  orderCards(page).evaluateAll((cards) =>
    cards.map((card) => card.querySelector("code")?.textContent ?? ""),
  );

export const deleteOrder = async (page: Page, orderId: string): Promise<void> => {
  const card = orderCards(page).filter({
    has: page.locator("code").getByText(orderId, { exact: true }),
  });
  await card.getByTestId(deleteOrderButtonTestId).click();
};

export const expectOrders = async (page: Page, orderIds: string): Promise<void> => {
  await expect.poll(() => displayedOrderIds(page)).toEqual(parseList(orderIds));
};

export const expectTotalQuantity = async (page: Page, quantity: number): Promise<void> => {
  await expect(page.getByTestId(totalItemQuantityTestId)).toHaveText(String(quantity));
};

export const expectStatus = async (page: Page, status: string): Promise<void> => {
  await expect(page.getByRole("status")).toHaveText(status);
};
