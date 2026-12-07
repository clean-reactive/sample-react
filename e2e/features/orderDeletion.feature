Feature: US1 – Order deletion
  As a shop manager
  I want to delete orders
  So that the list contains only relevant orders

  Background:
    Given the following orders exist:
      | order | user  | quantities |
      | 1     | alice | 10, 20     |
      | 2     | bob   | 5          |
      | 3     | carol | 1, 2, 3    |
    And I am on the orders page

  Rule: ACC1.1 – A deleted order is removed from the list and the statistics

    Scenario: Deleting an order
      When I delete order "2"
      Then order "2" is deleted
      And I see orders "1, 3"
      And the total quantity is 36
      And the orders are up to date

  Rule: ACC1.2 – An order disappears as soon as its deletion starts

    Scenario: The order disappears while its deletion is in progress
      Given deleting an order takes a while
      When I delete order "1"
      Then I see orders "2, 3"
      And the orders are being updated
      When the deletion completes
      Then I see orders "2, 3"
      And the orders are up to date

  Rule: ACC1.3 – An order comes back when its deletion fails

    Scenario: The order comes back when its deletion fails
      Given deleting an order takes a while
      When I delete order "3"
      Then I see orders "1, 2"
      When the deletion fails
      Then I see orders "1, 2, 3"
      And the total quantity is 41
      And the orders are up to date
