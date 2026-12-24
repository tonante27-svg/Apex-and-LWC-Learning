public with sharing class CountryStateController {
    List<String> countries = new List<String>();
    List<String> states = new List<String>();
    List<SelectOption> stateOptions = new  List<SelectOption>();

    public List<SelectOption> getcountryOptions(){
         List<SelectOption> options = new List<SelectOption>();
         for(CountryList__mdt cl : [Select CountryName__c FROM CountryList__mdt]){
            options.add(new SelectOption(cl.CountryName__c,cl.CountryName__c));
         }
         return options;
    }

    public void loadStates(){
        states.clear();
        stateOptions.clear();

        List<SelectOption> options = new List<SelectOption>();
        for(StateList__mdt sl : [Select StateName__c FROM StateList__mdt Where CountryName__c in: countries]){
            stateOptions.add(new SelectOption(sl.StateName__c,sl.StateName__c));
        }
        
    }

    public PageReference test(){
        return null;
    }

    public List<String> getCountries(){
        return countries;
    }
    public void setCountries(String[] countries) {
        //If multiselect is false, countries must be of type String
        this.countries = countries;
    }

     public List<SelectOption> getStateOptions(){
        return stateOptions;
    }
     public void setStates(List<String> states){
        this.states = states;
    }
     
    public List<String> getStates(){
        return states;
    }
}