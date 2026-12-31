public with sharing class LookUpShipment {
  @InvocableMethod(
    label='GetShipment ID'
    description='Get Shipment ID frm Shipment Name'
    category='Logistics'
  )
  public static List<String> getShipmentIds(List<String> names) {
    List<String> shipmentIDs = new List<String>();
    List<TestShipment__c> shipments = [
      SELECT Id
      FROM TestShipment__c
      WHERE Name IN :names
    ];
    for (TestShipment__c ts : shipments) {
      shipmentIDs.add(ts.Id);
    }
    return shipmentIDs;
  }
}
