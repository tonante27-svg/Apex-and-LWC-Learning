//Breaking down a COuntry_Rule MDT map
List<Country_Rule__mdt> ccs= Country_Rule__mdt.getAll().values();
Map<String,Country_Rule__mdt> ccMap = Country_Rule__mdt.getAll();
Country_Rule__mdt cc  = Country_Rule__mdt.getInstance('US');
system.debug('CCs >>'+ccs );
system.debug('CCs KEY SET  >>'+ccMap.get('CACountry_Code') );
system.debug('CCs KEY CODE  >>'+ccMap.get('CACountry_Code').get('CCode__c') );
system.debug('CCs KEY SET 2 >>'+ccMap.get('USCountry_Code') );
system.debug('CCs KEY CODE 2 >>'+ccMap.get('USCountry_Code').get('CCode__c') );

String caCCode = (String)ccMap.get('CACountry_Code').get('CCode__c') ;
String usCCode = (String)ccMap.get('USCountry_Code').get('CCode__c') ;
Boolean caVAT = (Boolean)ccMap.get('CACountry_Code').get('Requires_VAT__c') ;
Boolean usVAT = (Boolean)ccMap.get('USCountry_Code').get('Requires_VAT__c') ;
String caId = (String)ccMap.get('CACountry_Code').get('Id');
Country_Rule__mdt mc = Country_Rule__mdt.getInstance(caId);
system.debug(mc.CCode__c);
Assert.areNotEqual(caVAT, usVAT);
String caDefCur = (String)ccMap.get('CACountry_Code').get('Default_Currency__c');
String usDefCur = (String)ccMap.get('USCountry_Code').get('Default_Currency__c');
String deDefCur = (String)ccMap.get('DECountry_Code').get('Default_Currency__c');

// Boolean hasCountryVAT = cc.Requires_VAT__c;
Assert.areNotEqual(usDefCur, deDefCur);