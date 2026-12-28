@IsTest
private with sharing class TestLookUpShipment {
   
    @TestSetup
    static void createData(){
        List<TestShipment__c> ts = TestDataFactory.createNewTShipments();
    }

    @IsTest
    static void testLookupShipments(){
        TestShipment__c ts = [SELECT Id, Name FROM TestShipment__c limit 1];
        List<String> nameList = new List<String>();
        nameList.add(ts.Name);
        LookUpShipment.getShipmentIds(nameList);
    }
}