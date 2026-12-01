import { LightningElement,api,wire } from 'lwc';

export default class ChoosePriceBook extends LightningElement {
    @api parentId;
    @api parentObjectApiName;
    fields = ["Name","IsActive"];
    displayFields = 'Name, IsActive';
    recordId;
    errorMessage ='';
    showSpinner = false;

    handleLookup(event){
        let detail = event.detail?.data?.recordId;
        this.recordId = detail;   // Getting PriceBook2ID
        console.log(`=== INSIDE PRIBOOK GETTING THE PB ID. === ${this.recordId}`);
    }

    handleCancel(){
        console.log('====LEAVING CHOOSE PRICEBOOK ====');
           this.dispatchEvent(new CustomEvent('cancel'));
    }

    handleSave(){
        this.showSpinner = true;
        if (!this.recordId || !this.parentId) {
            this.showSpinner = false;
            this.errorMessage = `Select a Price Book to associate with this ${this.parentObjectApiName}`;
            return;
        }

        this.errorMessage =undefined;
        this.dispatchEvent(
            new CustomEvent('success', {
                detail: { pricebook2Id: this.recordId }
            })
        );
    }

}