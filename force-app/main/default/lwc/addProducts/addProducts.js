import { LightningElement,api,track,wire } from 'lwc';
import listLineItems from '@salesforce/apex/AddProductService.queryLineItemRecords';
import getPriceBook from '@salesforce/apex/AddProductService.getPricebookId';
import {deleteRecord} from  'lightning/uiRecordApi';
import updatePriceBook2 from '@salesforce/apex/AddProductService.updatePriceBook2';
import getPriceBookEntries from '@salesforce/apex/AddProductService.getPriceBookEntries';
import submitProducts from '@salesforce/apex/AddProductService.submitProducts';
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
    query=''
    priceBookEntryMap ={}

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

    @wire(getPriceBookEntries, { pricebook2Id: '$pricebook2Id' })
    wiredEntry({ data, error }) {
        if (data) {
            data.forEach((entry) => {   
                this.priceBookEntryMap[entry.Product2Id] = entry.Id;
            });
        } else if (error) {
            console.error('Error while fetching PriceBookEntry data from ', this.objectApiName, error);
        }   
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

    @wire(listLineItems, { query: '$query' })
    wiredLineItems({ data, error }) {
        if (data) {
            this.records = data.map((row) => this.attachRowKey(row));
            const hasEmptyRow = this.records.some((r) => !r.Id && !r.Product2Id);
            if (!hasEmptyRow) {
                this.addRow();
            }
            this.isLoading = false;
        } else if (error) {
            console.error(error);
            this.isLoading = false;
        }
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
            this.handleUpdatePriceBookRecord();
             this.isLoading = true;
        }
    }

    async handleUpdatePriceBookRecord(){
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
    
    // handleChange(event) {
    //     const index = Number(event.currentTarget.dataset.index);
    //     const field = event.currentTarget.dataset.name;
    //     if (index < 0 || !field) {
    //         return;
    //     }

    //     let rawValue = event.target.value;
    //     if (field === 'Quantity' || field === 'UnitPrice') {
    //         rawValue = rawValue === '' || rawValue === null ? null : Number(rawValue);
    //     }

    //     this.records = this.records.map((row, idx) =>
    //         idx === index ? { ...row, [field]: rawValue } : row
    //     );
    //     console.log('Records after change: ', JSON.stringify(this.records));
    // }

    handleChange(event) {
        const rowKey = event.currentTarget.dataset.rowKey;
        const fieldName = event.currentTarget.name;
        const value = event.detail?.value ?? event.currentTarget.value;
        console.log('handleChange:', { rowKey, fieldName, value });

        this.records = this.records.map((row) =>
            row.rowKey === rowKey ? { ...row, [fieldName]: value } : row
        );
    }

    rowKeySeed = 0;
    //Auxiloary method makes sure that each row has a unique key, even if the record does not have an Id yet.
    withRowKey(row) {
        this.rowKeySeed += 1;
        return {
            ...row,
            rowKey: row.Id || `row-${this.rowKeySeed}`
        };
    }
    //Adds a unique rowKey to each record in the records array.
    addRow() {
        console.log('Adding new row');
        this.records = [
            ...this.records,
            this.withRowKey({
                Quantity: null,
                Description: '',
                UnitPrice: null,
                ServiceDate: null
            })
        ];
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

    submitRecords(event){
        console.log('Submitting Object Api Name: '+this.objectApiName);
        event.preventDefault();
         //Update of record already exists or insert if it does not exist. This is done in the Apex class AddProductService.
        this.isLoading = true;
        this.records.forEach((line) => {
            if (!line.Id) {
                line.PricebookEntryId = this.priceBookEntryMap[line.Product2Id] || null;
                line.pricebook2Id = undefined;
            }
        });
        console.log('Records to submit: ', JSON.stringify(this.records));
        try{
            const nonBlankRecords = this.records.filter((item) => {
                const hasProduct = Boolean(item.Product2Id);
                const hasQuantity = item.Quantity !== null && item.Quantity !== undefined && item.Quantity !== '';
                const hasUnitPrice = item.UnitPrice !== null && item.UnitPrice !== undefined && item.UnitPrice !== '';
                const hasServiceDate = Boolean(item.ServiceDate);
                const hasDescription = typeof item.Description === 'string' && item.Description.trim().length > 0;

                return (
                    Boolean(item.Id) ||
                    hasProduct ||
                    hasQuantity ||
                    hasUnitPrice ||
                    hasServiceDate ||
                    hasDescription
                );
            });
            if (nonBlankRecords.length === 0) {
                this.isLoading = false;
                this.displayToast('Nothing to submit', 'Add or edit at least one product row first.', 'warning');
                return;
            }
            const serializedRecords =JSON.stringify(nonBlankRecords);
            console.log('Serialized Records to submit: ', serializedRecords);
           // await submitProducts({objectApiName:this.objectApiName,records:serializedRecords});
            this.displayToast('Success Upserting record',this.objectApiName + ' Upsert Was Successful','success');
        }catch(error){
            console.error('Error Upserting ' + this.objectApiName + ' Product:', error);
            this.displayToast(
                'Error Upserting record',
                error?.body?.message || 'Record upsert failed.',
                'error'
            );
        }finally{
            this.isLoading = false;
        }   
        this.isLoading = false;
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