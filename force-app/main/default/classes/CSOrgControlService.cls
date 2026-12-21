/**
 * Customer Settings: Provides utilities for comparing the current user's organization control settings
 * with the default organization control settings - Utilizing Customer Settings 
 */
public with sharing class CSOrgControlService {

    /**
     * Compares the user's organization control settings with the default settings.
     */
    

    /**
     * Gets the organization control settings for the current user.
     *
     * @return The organization control settings for the current user.
     */
    public static Org_Controls__c getInstances(){
        return Org_Controls__c.getInstance(UserInfo.getUserId());
    }

    /**
     * Gets the default organization control settings.
     *
     * @return The default organization control settings.
     */
    public static Org_Controls__c getDefaults(){
        return Org_Controls__c.getOrgDefaults();
    }
}