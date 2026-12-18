@IsTest
private  class ExpenseSharingServiceTest {
   @TestSetup
   static void makeTestData(){
     TestDataFactory.createUser('Standard User' ,true);
   }
   @IsTest
    static void testGrantAccess(){
        //Initilaizeation
        Set<Id> setMgrIds = new Set<Id>();
        List<Id> expIds = new List<Id>();
        Map<Id, String> accessLevelsMap = new  Map<Id, String>();
        setMgrIds = buildManagerIdList();
        Assert.isTrue(setMgrIds.size() > 0);
        accessLevelsMap = buildAccessMap();
        System.debug('*** BELOW IS THE Access LEvel Map size >> '+accessLevelsMap.size() );
        Assert.isTrue(accessLevelsMap.size() > 0);
        Assert.areEqual(2, accessLevelsMap.size());
        expIds = buildExpenseIdList();
        String reason;
        //Test empty expenses
        
            reason = Expense__Share.RowCause.Department_Manager_Access__c;
            Assert.areEqual(setMgrIds.size(), accessLevelsMap.size());
            Assert.isFalse(expIds.isEmpty(), 'Expected at least one Expense record.');
            ExpenseSharingService.grantAccess(expIds[0], setMgrIds, accessLevelsMap,reason);
            List<Expense__Share> expenseShares = [
                SELECT Id, ParentId, UserOrGroupId, AccessLevel, RowCause
                FROM Expense__Share
                WHERE ParentId = :expIds[0]
                AND RowCause = :reason
            ];
            Assert.isTrue(!expenseShares.isEmpty(),'Expected test expense shares to exist.' );
    }

     private static Set<Id> buildManagerIdList(){
        Set<Id> setMgrIds = new Set<Id>();
        for( User manager : [Select Id from User WHERE Firstname Like 'Test%' and Lastname LIKE 'User%' LIMIT 2]){
            setMgrIds.add(manager.Id);
        }
        return setMgrIds;
    }
   
    private static List<Id> buildExpenseIdList(){
        List<Id> expIds = new List<Id>();
         Set<Id> setMgrIds = buildManagerIdList();
         List<Id> lstMgrIds = new List<Id>(setMgrIds);
        expIds = TestDataFactory.createExpenses(UserInfo.getUserId(), 'IT', 'Submitted', true);
        Assert.isTrue(!lstMgrIds.isEmpty(),'Expected test managers to exist.');
        return expIds;
    }
    private static Map<Id, String> buildAccessMap() {
        Map<Id, String> accessLevelsMap = new Map<Id, String>();

        List<User> managers = [
        SELECT Id
        FROM User
        WHERE FirstName LIKE 'Test%' AND LastName LIKE 'User%'
        ORDER BY CreatedDate
        LIMIT 2
        ];

        if (managers.size() == 2) {
            accessLevelsMap.put(managers[0].Id, 'Read');
            accessLevelsMap.put(managers[1].Id, 'Edit');
        }
        return accessLevelsMap;
    }
}