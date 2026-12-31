@IsTest
private with sharing class CSOrgControlServiceTest {
  @TestSetup
  static void setupTestOrgData() {
    insert new Org_Controls__c(
      SetupOwnerId = UserInfo.getOrganizationId(),
      Max_Batch_Size__c = 200,
      Disable_Auto_Sync__c = false
    );
    insert new Org_Controls__c(
      SetupOwnerId = UserInfo.getUserId(),
      Max_Batch_Size__c = 10,
      Disable_Auto_Sync__c = true
    );
  }

  @IsTest
  static void testGetInstancesAndDefaults() {
    Org_Controls__c myInstance = CSOrgControlService.getInstances();
    Org_Controls__c orgDefault = CSOrgControlService.getDefaults();

    Assert.isTrue(
      myInstance.Disable_Auto_Sync__c,
      'User Override should disbale Auto Sych'
    );
    Assert.areEqual(
      10,
      (Integer) myInstance.Max_Batch_Size__c,
      'User Override Batch Size'
    );
    Assert.isFalse(
      orgDefault.Disable_Auto_Sync__c,
      'User Override should disbale Auto Sych'
    );
    Assert.areEqual(
      200,
      (Integer) orgDefault.Max_Batch_Size__c,
      'User Override Batch Size'
    );

    // System.debug('*** myInstance.Disable_Auto_Sync__c >>> '+myInstance.Disable_Auto_Sync__c);
    // System.debug('*** myInstance.Max_Batch_Size__c >>> '+myInstance.Max_Batch_Size__c);
    // System.debug('*** orgDefault.Disable_Auto_Sync__c >>> '+orgDefault.Disable_Auto_Sync__c);
    // System.debug('*** orgDefault.Max_Batch_Size__c >>> '+orgDefault.Max_Batch_Size__c);
    Assert.areNotEqual(
      myInstance.Disable_Auto_Sync__c,
      orgDefault.Disable_Auto_Sync__c,
      'For Disable Auto Synch: Defaults and Profile values should not be equal'
    );
    Assert.areNotEqual(
      myInstance.Max_Batch_Size__c,
      orgDefault.Max_Batch_Size__c,
      'For Max Batch Size: Defaults and Profile values should not be equal'
    );
  }
}
