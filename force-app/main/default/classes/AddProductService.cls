/**
 * Provides services for querying order line items.
 */
public with sharing class AddProductService {
    @AuraEnabled(cacheable=true)    
    public static List<PricebookEntry> getPriceBookEntries(String priceBook2Id){  
        if (String.isBlank(priceBook2Id)) {
            return new List<PricebookEntry>();
        }
        try{
            return [ SELECT Id, Name, IsActive, Product2Id, Pricebook2Id
                FROM PricebookEntry
                WHERE IsActive = true AND Pricebook2Id = :priceBook2Id
            ];

        }catch(exception e){
             AuraHandledException auraEx = new AuraHandledException('Unable to search for price book entries.'); 
                auraEx.setMessage('Unable to load price book entries.'); 
                throw auraEx;
        }
    }
    @AuraEnabled
    public static void  submitProducts(String objectApiName, String records) {
        
        if(String.isBlank(objectApiName) || records == null || String.isBlank(records)) {
            throw new AuraHandledException('Missing target object or records.');
        }
        if(!Schema.getGlobalDescribe().containsKey(objectApiName)) {
            throw new AuraHandledException('Unsupported object API name: ' + objectApiName);
        }
        try{       
                System.debug('==== OBJECT API NAME ==== ' + objectApiName);
                system.debug('==== RECORDS ===='+records);
                if(objectApiName == 'Opportunity'){
                    List<OpportunityLineItem> LineItems = (List<OpportunityLineItem>) JSON.deserialize(records, List<OpportunityLineItem>.class);

                }else if(objectApiName == 'Order'){
                    List<OrderItem> LineItems = (List<OrderItem>) JSON.deserialize(records, List<OrderItem>.class);
                }else if(objectApiName == 'Quote'){
                    List<QuoteLineItem> LineItems = (List<QuoteLineItem>) JSON.deserialize(records, List<QuoteLineItem>.class);
                }else{
                    throw new AuraHandledException('Unsupported object API name: ' + objectApiName);
                }

                //  Schema.SObjectType sObjType = Schema.getGlobalDescribe().get(objectApiName);
                //  SObject newSObjectRecord = sObjType.newSObject((Id) recordId);
                // Perform any necessary updates to the newSObjectRecord here
                // List<SObject> sObjectList = (List<SObject>) JSON.deserialize(records, List<SObject>.class);
                // Map<String,Object> product = (Map<String,Object>) sObj.getPopulatedFieldsAsMap();
                // for(SObject sObj : sObjectList) {

                //     //Now chck for existence of Id values for line item and product2. If both are null, then throw an exception to the user to select a product.
                //     Id lineItemId = product.get('Id') == null || String.valueOf(product.get('Id')) == ''
                //     ? null
                //     : (Id) product.get('Id');

                //     Id product2Id = product.get('Product2Id') == null || String.valueOf(product.get('Product2Id')) == ''
                //         ? null
                //         : (Id) product.get('Product2Id');

                //     if (lineItemId == null && product2Id == null) {
                //         // Skip or throw an AuraHandledException if a row has edits without a selected product
                //         throw new AuraHandledException('Please select a Product for each new line item before submitting.');
                //     }

                    
                //     Decimal quantity = (Decimal) product.get('Quantity') == null || String.valueOf(product.get('Quantity')).trim().equals('') ? null : (Decimal) product.get('Quantity');
                //     Integer unitPrice = (Integer) product.get('UnitPrice') == null || String.valueOf(product.get('UnitPrice')).trim().equals('') ? null : (Integer) product.get('UnitPrice');
                //     String description = (String) product.get('Description') == null || String.valueOf(product.get('Description')).trim().equals('') ? null : (String) product.get('Description');
                //     Date serviceDate = (Date) product.get('ServiceDate') == null || String.valueOf(product.get('ServiceDate')).trim().equals('') ? null : (Date) product.get('ServiceDate');
                    
                
                // 
            } catch (Exception e) {
                AuraHandledException auraEx = new AuraHandledException('Unable to submit record.'); 
                auraEx.setMessage('Unable to submit record.'); 
                throw auraEx;
            }
    }
    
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