public with sharing class ExpenseSharingService {
    
    public static void grantAccess(Id expenseId, Set<Id> userOrGroupIds, Map<Id,String> accessLevels, String reason){
        List<Expense__Share> expShrsList = new List<Expense__Share>();
        for(Id aUserOrGroupId : userOrGroupIds){
            Expense__Share expShr = new Expense__Share();
            expShr.ParentId = expenseId;
            expShr.UserOrGroupId = aUserOrGroupId;
            expShr.AccessLevel = accessLevels.get(aUserOrGroupId);
            expShr.RowCause = reason;
            expShrsList.add(expShr);
            System.debug('SHARING REASON: ' + reason);
            System.debug('RECIPIENT: ' + aUserOrGroupId);
        }
        if(!expShrsList.isEmpty()){
            System.debug('SHARES TO INSERT: ' + expShrsList);
            Database.insert(expShrsList, System.AccessLevel.USER_MODE);
        }
    }

    public static void revokeAccess(Id expenseId ,String reason ){
        List<Expense__Share> expShrsList = [Select RowCause from Expense__Share where ParentId =:expenseId AND RowCause =: reason WITH USER_MODE];
        if(!expShrsList.isEmpty()){
            Database.delete(expShrsList, System.AccessLevel.USER_MODE);
        }
    }
}