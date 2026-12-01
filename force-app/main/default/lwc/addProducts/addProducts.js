import { LightningElement,api,track,wire } from 'lwc';
import listLineItems from '@salesforce/apex/AddProductService.queryLineItemRecords';
import getPriceBook from '@salesforce/apex/AddProductService.getPricebookId';
import {deleteRecord} from  'lightning/uiRecordApi';
import updatePriceBook2 from '@salesforce/apex/AddProductService.updatePriceBook2';
import Toast from 'lightning/toast';
export default class AddProducts extends LightningElement {

    @api recordId;
    @api objectApiName;
    @track records = [];
    priceBookQuery = '';
    pricebook2Id;
    isLoading = false;
    showModal = false;
    fields = ["Name","ProductCode","Family"];
    displayFields = 'Name, ProductCode, Family';
    query='';

    connectedCallback(){
        this.isLoading = true;
        this.priceBookQuery = `SELECT Pricebook2Id FROM ${this.objectApiName}
            WHERE Id = '${this.recordId}' LIMIT 1`;
        if (this.objectApiName === 'Opportunity'){
            this.query=`SELECT Id, OpportunityId, SortOrder, PricebookEntryId, Product2Id, ProductCode, 
                Name, Product2.Name, Quantity, TotalPrice, UnitPrice, ListPrice, ServiceDate, Description FROM OpportunityLineItem
                WHERE OpportunityId = '${this.recordId}'`;
               
        }else if(this.objectApiName ==='Order'){
            this.query = `SELECT Id, Product2Id, Product2.Name, OrderId, PricebookEntryId,
                Quantity, UnitPrice, ListPrice, TotalPrice, ServiceDate, Description FROM OrderItem
                WHERE OrderId = '${this.recordId}'`;
            
        }else if(this.objectApiName ==='Quote'){
            this.query= `SELECT Id, IsDeleted, LineNumber,QuoteId,
                PricebookEntryId,Quantity,UnitPrice,Product2Id, Product2.Name,
                Description, ServiceDate, ListPrice, TotalPrice FROM QuoteLineItem
                WHERE QuoteId = '${this.recordId}'`;
        }else if(this.objectApiName ==='PriceBook2'){
            this.query= `SELECT Id, Pricebook2Id, Pricebook2.Name
                FROM Opportunity
                WHERE Id = '${this.recordId}'`;
        }

        console.log(this.query);
       
    }

    resolvePriceBookId(record) {
        return record?.Pricebook2Id ?? record?.pricebook2Id ?? null;
    }

    @wire(getPriceBook, { query: '$priceBookQuery' })
    wiredPriceBook2Id({ data, error }) {
        if (data) {
            this.pricebook2Id = data.length > 0 ? this.resolvePriceBookId(data[0]) : null;
            // Keep showModal false on load; handleChoosePriceBook() sets showModal = true on click.
        } else if (error) {
            console.error('Error while fetching PriceBook data from ', this.objectApiName, error);
        }
        this.isLoading = false;
    }

    @wire(listLineItems,{query:'$query'})
    wiredLineItems({data,error}){
        if(data){
           console.log(data);
           this.records = JSON.parse(JSON.stringify(data));
        }else if(error){
            console.error(error);
        }
        this.isLoading = false;
        this.addRow();
    }

    handleChoosePriceBook(){
        this.showModal = true;
    }

    handleLookup(event) {
        let detail = event.detail;
        // This line is used to get the Product2Id for this row index: which is also Parent of OppLineItem, OrderItem and Quotes too.
        this.records[detail.data.index][detail.data.parentAPIName] = detail.data.recordId;
        console.log(JSON.stringify(this.records));

        const { record, index } = event.detail.data;

        this.records = this.records.map((item, i) => {
            if (i === Number(index)) {
                return {
                    ...item,
                    Product2Id: record.Id,
                    Name: record.Name,
                    ProductCode: record.ProductCode
                };
            }

            return item;
        });
    }

    handleCancel(){
        this.showModal = false;
    }

    handleSave(event){
        this.showModal = false;
        const selectedPriceBookId = event?.detail?.pricebook2Id;
        if (selectedPriceBookId) {
            this.pricebook2Id = selectedPriceBookId;
            this.handleUpdateRecord();
             this.isLoading = true;
        }
    }

    async handleUpdateRecord(){
        try{
            await updatePriceBook2({pricebook2Id:this.pricebook2Id,objectApiName:this.objectApiName,recordId:this.recordId});
            this.displayToast('Success updating record','Opportunity Update Was Suuccessful','success');
        }catch(error){
            console.error('Error updating Price Book:', error);
            this.displayToast(
                'Error updating record',
                error?.body?.message || 'Record update failed.',
                'error'
            );
        }finally{
            this.isLoading = false;
        }
    }
    
    handleDetailPage(event){
        event.preventDefault();
        let recordId = event.currentTarget.dataset.recordId;
        if(recordId){
            let recordUrl = 'https://'+location.host+'/lightning/r/'+this.objectApiName+'/'+recordId+'/view';
            location.href = recordUrl; // This is the < href> tag  in the html but you could use NavigateMixin'
        }
    }
    
    handleChange(event){
        event.target.value;
        let index = event.currentTarget.dataset.index;
        let name = event.currentTarget.dataset.name;
        let value = event.currentTarget.value;
        this.records[index][name] = value;
        console.log(this.records);
    }
    nextRowId = 0;

    addRow() {
        
        this.records.push(
            {
                Quantity: null,
                Description: '',
                UnitPrice: null,
                ServiceDate: null
            });
    }

    deleteRow(event) {
        event.preventDefault();
        console.log('IN DELETE >>> '+event.currentTarget.dataset.index);
        let ind = event.currentTarget.dataset.index;
        console.log('Remaining records: '+JSON.stringify(this.records[ind].Id));
        let recordId = this.records[ind].Id;
        console.log('RECORD ID TO DELETE >>> '+recordId );
        const index = event.currentTarget.dataset.index;
        
        //Use LDS To delete this record with recordID found from the index
        if(recordId){
            this.isLoading=true;
            deleteRecord(recordId)
                .then(() => {
                    this.records.splice(index,1);
                    this.displayToast('Success','Record Deleted','success');
                })
                .catch((error) => { 
                    console.error(error);
                    this.displayToast('Error deleting record','Record Deletion Failed','error');
                }).finally(()=>{
                    this.isLoading = false;
                })
            }else{
                this.records.splice(index,1);
            }
    }

    displayToast(lab,msg,vary){
        Toast.show({
            label:lab,
            message:msg,
            variant:vary,
            mode: 'dismissible' 
        },this);
    }
    
}