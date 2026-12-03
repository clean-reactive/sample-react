import { expect } from "@playwright/test";
import { ordersStatusTestId, totalItemQuantityTestId } from "../../src/features/orders/testIds";
import { serviceBridgeParam } from "../../src/utils/testing/serviceBridge/serviceBridge.constants";
import { Given, Then, When } from "../support/fixtures";
import { ServiceError } from "../support/ServiceBridge";

Given("I am on the orders page", async ({ page }) => {
  await page.goto(`/?${serviceBridgeParam}`);
  await expect(page.getByTestId(ordersStatusTestId)).toHaveText("idle");
});

When("the deletion completes", async ({ orders }) => {
  await expect.poll(() => orders.pendingDeletion).toBeDefined();
  orders.pendingDeletion!.resolve();
});

When("the deletion fails", async ({ orders }) => {
  await expect.poll(() => orders.pendingDeletion).toBeDefined();
  orders.pendingDeletion!.reject(new ServiceError("Deletion failed"));
});

Then("the total quantity is {int}", async ({ page }, quantity: number) => {
  await expect(page.getByTestId(totalItemQuantityTestId)).toHaveText(String(quantity));
});

Then("the orders are up to date", async ({ page }) => {
  await expect(page.getByTestId(ordersStatusTestId)).toHaveText("idle");
});

Then("the orders are being updated", async ({ page }) => {
  await expect(page.getByTestId(ordersStatusTestId)).toHaveText("mutating");
});
