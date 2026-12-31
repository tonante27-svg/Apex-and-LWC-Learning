public with sharing class Calculator2 {
  public static Integer add(Integer a, Integer b) {
    return (a + b);
  }

  private Boolean isEven(Integer num) {
    return Math.mod(num, 2) == 0 ? true : false;
  }

  public List<Integer> getEvenNumbers(List<Integer> numbers) {
    List<Integer> evenNumbers = new List<Integer>();

    for (Integer someNum : numbers) {
      if (isEven(someNum)) {
        evenNumbers.add(someNum);
        printResult(someNum);
      }
    }
    return evenNumbers;
  }

  void printResult(Integer myNumber) {
    system.debug(' Number ' + myNumber + ' was an even number ');
  }
}
