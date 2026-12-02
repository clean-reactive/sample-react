import { expect } from "@playwright/test";
import { serviceBridgeParam } from "../../src/utils/testing/serviceBridge/serviceBridge.constants";
import { Given, Then, When } from "../support/fixtures";
import { expectStatus, expectTotalQuantity } from "../support/ordersPage";
import { ServiceError } from "../support/ServiceBridge";

Given("I am on the orders page", async ({ page }) => {
  await page.goto(`/?${serviceBridgeParam}`);
  await expectStatus(page, "idle");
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
  await expectTotalQuantity(page, quantity);
});

Then("the orders are up to date", async ({ page }) => {
  await expectStatus(page, "idle");
});

Then("the orders are being updated", async ({ page }) => {
  await expectStatus(page, "mutating");
});
