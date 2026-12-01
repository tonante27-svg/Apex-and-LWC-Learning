/**
 * Provides services for querying order line items.
 */
public with sharing class AddProductService {

    
     @AuraEnabled()
     public static void updatePriceBook2(String pricebook2Id, string objectApiName, String recordId){
       try {
            if (String.isBlank(objectApiName) || String.isBlank(recordId)) {
                throw new AuraHandledException('Missing target object or record ID.');
            }

            Schema.SObjectType sObjType = Schema.getGlobalDescribe().get(objectApiName);
            if (sObjType == null) {
                throw new AuraHandledException('Unsupported object API name: ' + objectApiName);
            }

            SObject newSObjectRecord = sObjType.newSObject((Id) recordId);
            Id pbId = String.isBlank(pricebook2Id) ? null : (Id) pricebook2Id;
            newSObjectRecord.put('Pricebook2Id', pbId);

            update newSObjectRecord;
        } catch (AuraHandledException ahe) {
            throw ahe;
        } catch (Exception e) {
            throw new AuraHandledException(e.getMessage());
        }
    }
    
    @AuraEnabled(cacheable=true)
     public static List<sObject> getPricebookId(String query){
        try {
              return Database.query(query);
        } catch (Exception e) {
            throw new AuraHandledException(e.getMessage());
        }
    }
    /**
     * Queries order line items with the supplied SOQL query.
     *
     * @param query SOQL query used to retrieve the records
     * @return matching order line item records
     */
    @AuraEnabled(cacheable=true)
    public static List<sObject>  queryLineItemRecords(String query) {
        try{
            return Database.query(query);
        }catch(exception e){
            throw new AuraHandledException(e.getMessage());
        }
    }
}