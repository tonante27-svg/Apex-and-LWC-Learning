public with sharing class OrderMock {
  public static Decimal calculateTotal(Integer quantity, Decimal price) {
    return quantity * price;
  }
}
