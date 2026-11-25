/**
 * Provides services for querying order line items.
 */
public with sharing class AddProductService {
    /**
     * Queries order line items with the supplied SOQL query.
     *
     * @param query SOQL query used to retrieve the records
     * @return matching order line item records
     */
    @AuraEnabled(cacheable=true)
    public static List<OrderItem>  queryLineItemRecords(String query) {
        try{
            return Database.query(query);
        }catch(exception e){
            throw new AuraHandledException(e.getMessage());
        }
    }
}