Feature: US2 – Order item deletion
  As a shop manager
  I want to delete items from an order
  So that the order contains only what the customer wants

  Background:
    Given the following order items exist:
      | order | user  | item | quantity |
      | 1     | alice | 11   | 10       |
      | 1     | alice | 12   | 20       |
      | 2     | bob   | 21   | 5        |
    And I am on the orders page

  Rule: ACC2.1 – A deleted item is removed from its order and the statistics

    Scenario: Deleting an item
      When I delete item "12" from order "1"
      Then item "12" of order "1" is deleted
      And order "1" has items "11"
      And the total quantity is 15
      And the orders are up to date

  Rule: ACC2.2 – An item disappears as soon as its deletion starts

    Scenario: The item disappears while its deletion is in progress
      Given deleting an item takes a while
      When I delete item "11" from order "1"
      Then order "1" has items "12"
      And the orders are being updated
      When the deletion completes
      Then order "1" still has items "12"
      And the orders are up to date

  Rule: ACC2.3 – An item comes back when its deletion fails

    Scenario: The item comes back when its deletion fails
      Given deleting an item takes a while
      When I delete item "12" from order "1"
      Then order "1" has items "11"
      When the deletion fails
      Then order "1" has items "11, 12"
      And the total quantity is 35
      And the orders are up to date
