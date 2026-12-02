import { expect, type Page } from "@playwright/test";
import {
  deleteItemButtonTestId,
  deleteOrderButtonTestId,
  orderItemTestId,
  orderTestId,
  totalItemQuantityTestId,
} from "../../src/features/orders/testIds";

export const parseList = (list: string): string[] =>
  list
    .split(",")
    .map((value) => value.trim())
    .filter(Boolean);

const orderCards = (page: Page) => page.getByTestId(orderTestId);

/** The card whose first `<code>` (the order id) matches exactly. */
const orderCard = (page: Page, orderId: string) =>
  orderCards(page).filter({ has: page.locator("code").getByText(orderId, { exact: true }) });

/** Ids are the first `<code>` in each order card or item row. */
const firstCodeTexts = (elements: Element[]): string[] =>
  elements.map((element) => element.querySelector("code")?.textContent ?? "");

export const deleteOrder = async (page: Page, orderId: string): Promise<void> => {
  await orderCard(page, orderId).getByTestId(deleteOrderButtonTestId).click();
};

/** Opens the order's item list (a collapsed `<details>`) and deletes the item from it. */
export const deleteItem = async (page: Page, orderId: string, itemId: string): Promise<void> => {
  const card = orderCard(page, orderId);
  const items = card.locator("details");
  if (!(await items.evaluate((details: HTMLDetailsElement) => details.open))) {
    await items.locator("summary").click();
  }
  const item = card
    .getByTestId(orderItemTestId)
    .filter({ has: page.locator("code").getByText(itemId, { exact: true }) });
  await item.getByTestId(deleteItemButtonTestId).click();
};

export const expectOrders = async (page: Page, orderIds: string): Promise<void> => {
  await expect
    .poll(() => orderCards(page).evaluateAll(firstCodeTexts))
    .toEqual(parseList(orderIds));
};

export const expectOrderItems = async (
  page: Page,
  orderId: string,
  itemIds: string,
): Promise<void> => {
  const items = orderCard(page, orderId).getByTestId(orderItemTestId);
  await expect.poll(() => items.evaluateAll(firstCodeTexts)).toEqual(parseList(itemIds));
};

export const expectTotalQuantity = async (page: Page, quantity: number): Promise<void> => {
  await expect(page.getByTestId(totalItemQuantityTestId)).toHaveText(String(quantity));
};

export const expectStatus = async (page: Page, status: string): Promise<void> => {
  await expect(page.getByRole("status")).toHaveText(status);
};
