import { LightningElement,api,track } from 'lwc';

export default class AddProducts extends LightningElement {

    @api recordId;
    @api objectApiName;
    @track records = [];
    fields = ["Name","ProductCode","Family"];
    displayFields = 'Name, ProductCode, Family';

    connectedCallback(){
        if (this.objectApiName === 'Opportunity'){

        }else if(this.objectApiName ==='Order'){

        }else if(this.objectApiName ==='Quote'){
            
        }
        this.addRow();
    }

       handleLookup(event) {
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
        
    nextRowId = 0;
    addRow() {
        this.records = [
            ...this.records,
            {
                rowKey: `row-${++this.nextRowId}`,
                Product2Id: null,
                Quantity: null,
                Description: '',
                UnitPrice: null,
                ServiceDate: null
            }
        ];
    }

    deleteRow(event) {
        const rowKey = event.currentTarget.dataset.rowKey;

        console.log('Row key to delete:', rowKey);

        this.records = this.records.filter(
            record => record.rowKey !== rowKey
        );

        console.log('Remaining records:', JSON.stringify(this.records));
    }
}