@IsTest
public with sharing class TestDataFactory {
    // 1. Create a test User
    public static void createUser(String profileName, Boolean doInsert) {
        Profile p = [SELECT Id FROM Profile WHERE Name = :profileName LIMIT 1];
        Integer count = 2;
        String uniqueKey = String.valueOf(System.currentTimeMillis()) + Math.abs(Crypto.getRandomInteger());
        List<User> userList = new  List<User>();
        for(Integer idx = 0; idx< count; idx++){
              User u = new User(
                    FirstName = 'Test',
                    LastName = 'User'+idx,
                    Email = 'testuser'+idx+uniqueKey + '@example.com',
                    Username = 'testuser'+idx+uniqueKey + '@example.com.test',
                    Alias = 'tuser'+idx,
                    TimeZoneSidKey = 'America/Chicago',
                    LocaleSidKey = 'en_US',
                    EmailEncodingKey = 'UTF-8',
                    ProfileId = p.Id,
                    LanguageLocaleKey = 'en_US'
                );
                userList.add(u);
        }
        if (doInsert && !userList.isEmpty()) {
            Database.insert(userList, System.AccessLevel.USER_MODE);
        }
    }

     public static List<Id> createExpenses(Id ownerId, String dept, String status, Boolean doInsert) {
        List<Expense__c> expenses = new List<Expense__c>();
        List<Id> expenseIdList =  new List<Id>();
        Integer count = 2;
        for (Integer i = 0; i < count; i++) {
            expenses.add(new Expense__c(
                Expense_Amount__c = 100.00,
                OwnerId = ownerId,
                Department__c = dept,
                Expense_Status__c = status,
                Submitted_By__c = ownerId
            ));
        }
        
        if (doInsert) {
            Database.insert(expenses, System.AccessLevel.USER_MODE);
            for(Expense__c exp : expenses){
                expenseIdList.add(exp.Id);
            }
        }
        return expenseIdList;
    }
    public static List<Account> createNewAccount() {
        String uniqueKey = String.valueOf(System.currentTimeMillis()) + Math.abs(Crypto.getRandomInteger());
        List<Account> acctList = new List<Account>();
        Integer count = 10;
        for(Integer idx = 0; idx < count; idx++){
            Account acc = new Account(
            name = 'Test Account'+uniqueKey,
            AnnualRevenue = 200000);
            acctList.add(acc);
        }
        if(!acctList.isEmpty()){

            Database.insert(acctList, System.AccessLevel.USER_MODE);
        }
        return acctList;
    }

    public static List<Order> createOrder(){
        List<Order> oList = new List<Order>();
        Order o = new Order(
            Name = 'Order Name',
            AccountId = createNewAccount()[0].Id
        );
        oList.add(o);
        if (!oList.isEmpty()) {
            Database.insert(oList, System.AccessLevel.USER_MODE);
        }

        return oLIst;
    }

    // 1. Create a test User
    public static List<TestShipment__c> createNewTShipments() {
        List<TestShipment__c> tsList= new List<TestShipment__c>();
            TestShipment__c ts = new TestShipment__c(
                Order__c = createOrder()[0].Id,
                Shipment_Status__c = 'Draft',
                Tracking_Number__c = 'TSN'+String.valueOf(System.currentTimeMillis()) + Math.abs(Crypto.getRandomInteger()),
                Ship_Date__c=  System.today(),
                Delivery_Date__c = System.today()
            );
            tsList.add(ts);
                if (!tsList.isEmpty()) {
                Database.insert(tsList, System.AccessLevel.USER_MODE);
            }
            return tsList;
    }
}