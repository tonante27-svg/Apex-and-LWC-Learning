// Dynamic Creation of. any object record  incuding picklist handling.

import { LightningElement,wire,track,api } from 'lwc';
import { CloseActionScreenEvent } from 'lightning/actions';
import upsertToDoItem from '@salesforce/apex/ReminderService.upsertToDoItem';
import fetchPickListValues from '@salesforce/apex/ReminderService.fetchPickListValues';
import Toast from 'lightning/toast';

export default class CreateTaskComponent extends LightningElement {

    subjectValue;
    dateValue;
    statusValue='This ismy subject';
    priorityValue='';
    commentValue;
    isLoading=false;
    objApiName;

    @api recordId;
    _recordToCreate ={
        "Status":"",
        "ActivityDate":null,
        "Subject":"",
        "Description":"",
        "Priority":""
    }

    @track statusOptions = [];
    @track priorityOptions = [];

    @api
    get recordToCreate() {
        return this._recordToCreate;
    }

    set recordToCreate(value) {
        this._recordToCreate = value
            ? { ...value }
            : {
                Status: "",
                ActivityDate: null,
                Subject: "",
                Description: "",
                Priority: ""
            };

        console.log('=== RECEIVED TASK RECORD === ',
            JSON.stringify(this._recordToCreate));
    }


    //picklists - Status
    @wire(fetchPickListValues,{objApiName:"Task",fieldApiName:"Status"})
    wirePicklistStatus({data,error}){
        if(data){
            this.statusOptions = data;
        }else if(error){
            console.error(error);
        }
    }

    //picklists - Status
    @wire(fetchPickListValues,{objApiName:"Task",fieldApiName:"Priority"})
    wirePicklistPriority({data,error}){
        if(data){
             this.priorityOptions = data;
        }else if(error){
            console.error(error);
        }
    }

    handleOnChange(event) {
        event.preventDefault();
        const fieldName = event.target.name;
        const fieldValue = event.detail?.value ?? event.target.value;

       // this.recordToCreate[fieldName] = fieldValue;
        this._recordToCreate = {
        ...this._recordToCreate,
        [fieldName]: fieldValue
    };
    }   

    handleSubmit(event){
        event.preventDefault();
        
        if(event.currentTarget.name === 'create'){
            // Validate all lightning input and combo boxes that are reuired
            const allValid  = this.validateRequiedInputTypes();
            if(!allValid){
                this.callToast('Order Entry Error','Please update the invalid form entries and try again','error');
                return;
            }else{
                //Need to make this dynamic by passing objApiName and recordToCreate to another Apex Method called CreateRecord
                if(!this.objApiName){
                        this.objApiName = 'Task';
                }
               
                this.isLoading = true;
                this.upsertRecord();
                        
            }
        }else if(event.currentTarget.name === 'cancel'){
            this.dispatchEvent(new CloseActionScreenEvent());
            this.subjectValue = '';
            this.dateValue = '';
            this.statusValue ='';
            this.priorityValue = '';
            this.commentValue = '';
        }
    }
    //Validate all required input types - inputs or comboboxes
    validateRequiedInputTypes(){
        const allValid = [
            ...this.template.querySelectorAll('lightning-input, lightning-combobox' ),
            ].reduce((validSoFar, inputCmp)=>{
                inputCmp.reportValidity();
                return validSoFar && inputCmp.checkValidity();
            }, true);
            console.log('INside validateRequiedInputTypes: ===> '+allValid);
            return allValid;
    }   
    async upsertRecord(){
        console.log('=== IN UPSERT RECORD ===');
        try{
             const taskFields = {
                Subject: this.recordToCreate.Subject,
                ActivityDate: this.recordToCreate.ActivityDate,
                Status: this.recordToCreate.Status,
                Priority: this.recordToCreate.Priority,
                Description: this.recordToCreate.Description
            };

            if (this.recordId) {
                taskFields.Id = this.recordId;
            }
            let resultId = await upsertToDoItem({
                                        objApiName:this.objApiName,
                                        fieldValues:this.recordToCreate
            });
            this.callToast('Successfully Created A Record','A New '+this.objApiName+' was created.','success');
            this.dispatchEvent(
                new CustomEvent('success')
            );
        }catch(error){
            this.callToast('Exception Thrown',error.body.message,'error');
        }finally{
            this.isLoading = false;
        }
    }
    callToast(lab,msg,btype){
        Toast.show({
            label:lab,
            message:msg,
            variant:btype,
            dismissible:true,
        },this);

    }
}