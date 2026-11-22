 Map<String,Schema.SObjectType> globalDescribe = Schema.getGlobalDescribe();
 system.debug(globalDescribe);
 Schema.SObjectType objectType = Schema.getGlobalDescribe().get('Account');
 system.debug('OBJECT '+objectType);
 Map<String,Schema.SObjectField> fieldMap =  objectType.getDescribe().fields.getMap();
 system.debug('FIELD MAP: '+fieldMap);
List<String> fields = new List<String>{'accountnumber','annualrevenue','billingcity','billingpostalcode','billingpostalstate','accountname'};
Set<String>  validateFields = new Set<String>{'Id'};
for(String fieldName : fields){
    system.debug('Print the field name: '+fieldName);
    if(String.isNotBlank(fieldName)){
        String trimmed = fieldName.trim();
        if(fieldMap.containsKey(trimmed)){
            validateFields.add(fieldMap.get(trimmed).getDescribe().getName());
            System.debug(' VALIDATE STUFFING '+validateFields );
        }
    }
}
if(validateFields.size() > 0){
    System.debug('== VALIDATE ===>> +'+validateFields);
}
