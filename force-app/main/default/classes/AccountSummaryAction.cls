public with sharing class AccountSummaryAction {
    //Request Wrapper
    public class Request {
        @InvocableVariable(label='Account ID' required=true)
        public Id accountId;
    }
    //Result Wrapper with summary
    public class Result {
        @InvocableVariable(label='Summary Message')
        public String summary;
    }

    @InvocableMethod(label='Build Account Summary' description='Returns a formatted summary for each Account ID')
    public static List<Result> execute(List<Request> requests) {
        Set<Id> accountIds = new Set<Id>();
        for (Request req : requests) {
            if (req.accountId != null) {
                accountIds.add(req.accountId);
            }
        }

        Map<Id, Account> accountsById = new Map<Id, Account>([
            SELECT Id, Name, Industry
            FROM Account
            WHERE Id IN :accountIds
        ]);

        List<Result> results = new List<Result>();
        for (Request req : requests) {
            Result res = new Result();
            Account acct = accountsById.get(req.accountId);
            res.summary = acct != null
                ? acct.Name + ' (' + String.valueOf(acct.Industry) + ')'
                : 'Account not found';
            results.add(res);
        }
        return results;
    }
}