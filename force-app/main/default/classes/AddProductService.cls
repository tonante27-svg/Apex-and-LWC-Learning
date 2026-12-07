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
    public static void  submitProducts(String objectApiName, String records, String recordId, String pricebook2Id) {
system.debug('====objectApiName===='+objectApiName );
system.debug('====records===='+records );
system.debug('====recordId===='+recordId );
system.debug('====pricebook2Id===='+pricebook2Id );
        if(String.isBlank(objectApiName) || records == null || String.isBlank(records)) {
            throw new AuraHandledException('Missing target object or records.');
        }
        if(!Schema.getGlobalDescribe().containsKey(objectApiName)) {
            throw new AuraHandledException('Unsupported object API name: ' + objectApiName);
        }
        List<OpportunityLineItem> oppLineItems = new List<OpportunityLineItem>();
        List<OrderItem> orderLineItems = new List<OrderItem>() ;
        List<QuoteLineItem> quoteLineItems = new List<QuoteLineItem>(); 
        try{   
            Id parentId = (Id) recordId;
            Set<Id> products2Ids = new Set<Id>();
            List<Object> rawRows = (List<Object>) JSON.deserializeUntyped(records);
            products2Ids = buildProduct2IdListToGetPricebookEntry(rawRows);
            if(products2Ids.isEmpty()){
                throw new AuraHandledException('No Product2Id found in the submitted records.');
            }
            // Call getPricebookEntryMapByProductId to map the product2IDs of each row with the parent PriceBookId2 of the parent object to get itmes PBEntry
            Map<Id,Id> priceBookEntryMap = getPricebookEntryMapByProductId(pricebook2Id,Products2Ids);
            if(priceBookEntryMap.isEmpty()){
                throw new AuraHandledException('Price Book Entry could not be found for product');
            }
            //List<Object> rawRows = (List<Object>) JSON.deserializeUntyped(records);
System.debug('====rawRows===='+rawRows );
            for (Object rawRow : rawRows) {
                Map<String, Object> rowMap = (Map<String, Object>) rawRow;

                String idStr = rowMap.get('Id') == null ? null : String.valueOf(rowMap.get('Id')).trim();
                String prodStr = rowMap.get('Product2Id') == null ? null : String.valueOf(rowMap.get('Product2Id')).trim();

                Id lineItemId = String.isBlank(idStr) ? null : (Id) idStr;
                Id product2Id = String.isBlank(prodStr) ? null : (Id) prodStr;

                if (lineItemId == null && product2Id == null) {
                    AuraHandledException auraEx = new AuraHandledException('Please select a Product for each new line item before submitting.');
                    auraEx.setMessage('Please select a Product for each new line item before submitting.');
                    throw auraEx;
                }

                String qtyRaw = rowMap.get('Quantity') == null ? '' : String.valueOf(rowMap.get('Quantity')).trim();
                String priceRaw = rowMap.get('UnitPrice') == null ? '' : String.valueOf(rowMap.get('UnitPrice')).trim();
                String descRaw = rowMap.get('Description') == null ? null : String.valueOf(rowMap.get('Description'));
                String dateRaw = rowMap.get('ServiceDate') == null ? '' : String.valueOf(rowMap.get('ServiceDate')).trim();
System.debug('====qtyRaw===='+qtyRaw );
System.debug('====priceRaw===='+priceRaw );
System.debug('====descRaw===='+descRaw );
System.debug('====dateRaw===='+dateRaw );
                Decimal quantity = String.isBlank(qtyRaw) ? null : Decimal.valueOf(qtyRaw);
                Decimal unitPrice = String.isBlank(priceRaw) ? null : Decimal.valueOf(priceRaw);
                String description = String.isBlank(descRaw) ? null : descRaw;
                Date serviceDate = String.isBlank(dateRaw) ? null : Date.valueOf(dateRaw);
System.debug('====quantity===='+quantity );
System.debug('====unitPrice===='+unitPrice );
System.debug('====description===='+description );
System.debug('====serviceDate===='+serviceDate );

                Id pricebookEntryId = priceBookEntryMap.get(product2Id);
System.debug('====pricebookEntryId===='+pricebookEntryId );
                if (pricebookEntryId == null) {
                    AuraHandledException auraEx = new AuraHandledException('Price Book Entry could not be found for product: ' + product2Id);
                    auraEx.setMessage('Price Book Entry could not be found for product: ' + product2Id);
                    throw auraEx;
                }
                // Build OpportunityLineItem, OrderItem, or QuoteLineItem from these parsed values
                if(objectApiName == 'Opportunity'){
                    OpportunityLineItem lineItem = (OpportunityLineItem)buildLineItemRecord(objectApiName, parentId, lineItemId, pricebookEntryId, quantity, unitPrice, serviceDate, description);                  
System.debug('====OpportunityLineItem===='+lineItem );
                    oppLineItems.add(lineItem);
                } else if(objectApiName == 'Order'){
                    OrderItem lineItem = (OrderItem)buildLineItemRecord(objectApiName, parentId, lineItemId, pricebookEntryId, quantity, unitPrice, serviceDate, description);
                    orderLineItems.add(lineItem);
                } else if(objectApiName == 'Quote'){
                    QuoteLineItem lineItem = (QuoteLineItem)buildLineItemRecord(objectApiName,  parentId,lineItemId, pricebookEntryId, quantity, unitPrice, serviceDate, description);
                    quoteLineItems.add(lineItem);
                } else {
                    throw new AuraHandledException('Unsupported object API name: ' + objectApiName);
                }
               
            }//FOR
            dmlDMAO(oppLineItems, orderLineItems, quoteLineItems);
          
        } catch (Exception e) {
            throw new AuraHandledException(e.getMessage());
        } 
    }

    //Creates the Map of Product2Id to PricebookEntryId for the given Pricebook2Id and Set of Product2Ids
    private static Map<Id, Id> getPricebookEntryMapByProductId(Id pricebook2Id, Set<Id> productIds) {
 system.debug('==ENTRYMAP==pricebook2Id===='+pricebook2Id );
 system.debug('==ENTRYMAP ==productIds===='+productIds );
        Map<Id, Id> entryByProductId = new Map<Id, Id>();
        if (pricebook2Id == null || productIds == null || productIds.isEmpty()) {
            return entryByProductId;
        }

        for (PricebookEntry pbe : [
            SELECT Id, Product2Id
            FROM PricebookEntry
            WHERE IsActive = true
            AND Pricebook2Id = :pricebook2Id
            AND Product2Id IN :productIds
        ]) {
            entryByProductId.put(pbe.Product2Id, pbe.Id);
        }
system.debug('==ENTRYMAP==entryByProductId===='+entryByProductId );
        return entryByProductId;
    }
    
    //Maps each product's PricebookEntryId to the corresponding line item record based on the object type
    private static Set<Id> buildProduct2IdListToGetPricebookEntry(List<Object> rawRows){
        Set<Id> productsIds = new Set<Id>();
        // List<Object> rawRows = (List<Object>) JSON.deserializeUntyped(records);
        for (Object rawRow : rawRows) {
            Map<String, Object> rowMap = (Map<String, Object>) rawRow;
            String idStr = rowMap.get('Product2Id') == null ? null : String.valueOf(rowMap.get('Product2Id')).trim();
            if(idStr != null){
                productsIds.add(idStr);
            }
        }
system.debug('==BP2==productsIds===='+productsIds );
        return productsIds;

    }

    //Building Lineitem records for Order, Opportunity, and Quote based on the object type
    private static SObject buildLineItemRecord(
        String objectApiName,
        Id parentId,
        Id lineItemId,
        Id pricebookEntryId,
        Decimal quantity,
        Decimal unitPrice,
        Date serviceDate,
        String description)
    {
System.debug('==BLIR==objectApiName===='+objectApiName );
System.debug('==BLIR==parentId===='+parentId );
System.debug('==BLIR==lineItemId===='+lineItemId );
System.debug('==BLIR==pricebookEntryId===='+pricebookEntryId );
System.debug('==BLIR==quantity===='+quantity );
System.debug('==BLIR==unitPrice===='+unitPrice );
System.debug('==BLIR==serviceDate===='+serviceDate );
System.debug('==BLIR==description===='+description );

        if (objectApiName == 'Opportunity') {
                OpportunityLineItem item = new OpportunityLineItem(
                Quantity = quantity,
                UnitPrice = unitPrice,
                ServiceDate = serviceDate,
                Description = description
            );
            if (lineItemId != null) {
                item.Id = lineItemId;
            } else {
system.debug('==BLI==parentId===='+parentId );
system.debug('==BLI==pricebookEntryId===='+pricebookEntryId );
                item.OpportunityId = parentId;
                item.PricebookEntryId = pricebookEntryId;
            }
             return item;
        }

        if (objectApiName == 'Order') {
            OrderItem item =  new OrderItem(
                Quantity = quantity,
                UnitPrice = unitPrice,
                ServiceDate = serviceDate,
                Description = description
            );
            if (lineItemId != null) {
                item.Id = lineItemId;
            } else {
//system.debug('==BLIR==parentId===='+parentId );
system.debug('==BLIR==pricebookEntryId===='+pricebookEntryId );
                item.OrderId = parentId;
                item.PricebookEntryId = pricebookEntryId;
            }
             return item;
        }

        if (objectApiName == 'Quote') {
             QuoteLineItem item = new QuoteLineItem(
                Quantity = quantity,
                UnitPrice = unitPrice,
                ServiceDate = serviceDate,
                Description = description
            );
            if (lineItemId != null) {
                item.Id = lineItemId;
            } else {
system.debug('==BLIR==parentId===='+parentId );
system.debug('==BLIR==pricebookEntryId===='+pricebookEntryId );
                item.QuoteId = parentId;
                item.PricebookEntryId = pricebookEntryId;
            }
           return item;
        }
        AuraHandledException auraEx = new AuraHandledException('Unsupported object API name: ' + objectApiName);
        auraEx.setMessage('Unsupported object API name: ' + objectApiName);
        throw auraEx;
    }
    
    // Attached the correct pricebook to the record based on the object type and record ID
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
            
          
system.debug(newSObjectRecord.getSObjectType().getDescribe().getName() + ' record to update: ' + newSObjectRecord);
            update newSObjectRecord;
        } catch (AuraHandledException ahe) {
            throw ahe;
        } catch (Exception e) {
            throw new AuraHandledException(e.getMessage());
        }
    }
    
    @AuraEnabled(cacheable=true)
     public static List<SObject> getPricebookId(String objectApiName, String recordId) {
        try {
            if(objectApiName == 'Opportunity'){
                List<Opportunity> opp = [SELECT Id, Pricebook2Id
                    FROM Opportunity
                    WHERE Id =: recordId WITH USER_MODE LIMIT 1];

                return opp.isEmpty() ? null : opp;

                }else if(objectApiName == 'Order'){
                    List<Order> ord = [SELECT Id, Pricebook2Id
                        FROM Order
                        WHERE Id =: recordId WITH USER_MODE LIMIT 1];

                    return ord.isEmpty() ? null : ord;
                     
                }else if(objectApiName == 'Quote'){
                    List<Quote> quote = [SELECT Id, Pricebook2Id
                    FROM Quote
                    WHERE Id =: recordId WITH USER_MODE LIMIT 1];

                return quote.isEmpty() ? null : quote;
               }
            throw new AuraHandledException('Unsupported object API name: ' + objectApiName);
          
        } catch (AuraHandledException ahe) {
            throw ahe;
        }catch (Exception e) {
            throw new AuraHandledException('Unable to retrieve the Pricebook: '+e.getMessage());
        }
    }
    /**
     * Queries order line items with the supplied SOQL query.
     *
     * @param query SOQL query used to retrieve the records
     * @return matching order line item records
     */
    @AuraEnabled(cacheable=true)
    public static List<sObject>  queryLineItemRecords(String objectApiName, String recordId) {
        try{
            if(objectApiName == 'Opportunity'){
                List<OpportunityLineItem> oppLI =  [SELECT Id, OpportunityId, SortOrder, PricebookEntryId, Product2Id, ProductCode, 
                            Name, Product2.Name, Quantity, TotalPrice, UnitPrice, ListPrice, ServiceDate, Description FROM OpportunityLineItem
                            WHERE OpportunityId =: recordId];
                return oppLI.isEmpty() ?null : oppLI;

            }else if(objectApiName == 'Order'){

                List<OrderItem> ordLI =  [SELECT Id, Product2Id, Product2.Name, OrderId, PricebookEntryId,
                            Quantity, UnitPrice, ListPrice, TotalPrice, ServiceDate, Description FROM OrderItem
                            WHERE OrderId =: recordId];
                return ordLI.isEmpty() ?null : ordLI;
            }else if(objectApiName == 'Quote'){
                List<QuoteLineItem> quoteLI = [SELECT Id, IsDeleted, LineNumber,QuoteId,
                            PricebookEntryId,Quantity,UnitPrice,Product2Id, Product2.Name,
                            Description, ServiceDate, ListPrice, TotalPrice FROM QuoteLineItem
                            WHERE QuoteId =: recordId];
                return quoteLI.isEmpty() ?null : quoteLI;
            }
            throw new AuraHandledException('Unsupported object API name: ' + objectApiName);
        }catch(AuraHandledException ahe){
            throw ahe;
        }catch(exception e){
            throw new AuraHandledException('Unable to retrieve the line items: '+e.getMessage());
        }
    }

    static void dmlDMAO(List<OpportunityLineItem> oppLineItems, List<OrderItem> orderLineItems, List<QuoteLineItem> quoteLineItems){
        try{
            if(oppLineItems.size() > 0){
                Database.upsert(oppLineItems,AccessLevel.USER_MODE);
            }else if(orderLineItems.size() > 0){
                Database.upsert(orderLineItems,AccessLevel.USER_MODE);
            }else if(quoteLineItems.size() > 0){
                Database.upsert(quoteLineItems,AccessLevel.USER_MODE);
            }else{
                throw new AuraHandledException('No line items to upsert.');
            }
        }catch(exception e){
            throw new AuraHandledException(e.getMessage());
        }
    }
   
}//Class