List<OpportunityLineItem> oppLineItem = [SELECT Id, OpportunityId, SortOrder, PricebookEntryId, Product2Id, ProductCode, 
                Name, Product2.Name, Quantity, TotalPrice, UnitPrice, ListPrice, ServiceDate, Description FROM OpportunityLineItem
                WHERE OpportunityId = '006VA00000ghmvdYAA'];

System.debug(' OPP Line Items: ' + oppLineItem);
Id product2Id = oppLineItem[0].Product2Id;
//Id pricebook2Id = oppLineItem[0].Pricebook2Id;
System.debug(' Product2Id: ' + product2Id); 
//System.debug(' Pricebook2Id: ' + pricebook2Id);

//  List<PricebookEntry> somePBE = [SELECT Id FROM PricebookEntry WHERE Product2Id = :product2Id AND Pricebook2Id = :pricebook2Id LIMIT 1];

//                 WHERE Id IN :oppLineItem[0].PricebookEntryId];
                
// System.debug(' Price BookEntry Id: ' + somePBE[0].Pricebook2Id);  
list<PricebookEntry> PBE = [SELECT Id,Pricebook2Id FROM PricebookEntry WHERE Product2Id = :product2Id and Id = :oppLineItem[0].PricebookEntryId]; 
System.debug(' Price Book 2Id: ' + PBE[0].Pricebook2Id);
//PricebookEntryId=01uVA00000PVUWtYAP