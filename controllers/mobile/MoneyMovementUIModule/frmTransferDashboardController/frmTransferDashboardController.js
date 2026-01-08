define({ 

    /* -------------------------   [Trixon] Start   -------------------------- */
    formInit : function(){ applicationManager.getPresentationFormUtility().initCommonActions(this, "YES", applicationManager.getNavigationManager().getCurrentForm()); },

    // [Trixon] Global declaration for commonly used resources {Business Managers, Presentation Modules, Scope declaration}
    formPreshow : function(){
        self = this;    
        navManager = applicationManager.getNavigationManager(); 
        userManager = applicationManager.getUserPreferencesManager(); 
        moneyMod = kony.mvc.MDAApplication.getSharedInstance().getModuleManager().getModule({ "moduleName": "MoneyMovementUIModule", "appName": "TransfersMA" });
        recipientMod = kony.mvc.MDAApplication.getSharedInstance().getModuleManager().getModule({ "moduleName": "RecipientUIModule", "appName": "TransfersMA" });
        self.setFormInitialState();
        self.initActions();
        applicationManager.getPresentationUtility().dismissLoadingScreen();
    },

    // [Trixon] Render initial form view
    setFormInitialState : function(){
        self.view.flxPopup.setVisibility(false);
        self.view.txtSearchBox.text = "";
        self.view.imgSearch.src = "apollosearchblack.png";
        if(navManager.getCustomInfo("FULL_TRANSFER_MENU_LIST")){ self.reorderRows(navManager.getCustomInfo("FULL_TRANSFER_MENU_LIST")); }
    },

    // [Trixon] Action assignment for form widgets
    initActions : function(){  
        self.view.txtSearchBox.onTextChange = self.filterTransfers;  
        self.view.customHeaderNew.flxBack.onClick = self.view.onDeviceBack = function(){ 
            if(navManager.getPreviousForm().friendlyName !== "CommonFormModule/frmTransferSuccess"){ navManager.goBack(); } 
            else{ navManager.navigateTo({"appName" : "HomepageMA", "friendlyName" :"AccountsUIModule/frmUnifiedDashboard"}); } 
        }
        self.view.customHeaderNew.btnCancel.onClick = function(){ navManager.navigateTo({"appName" : "HomepageMA", "friendlyName" :"AccountsUIModule/frmUnifiedDashboard"}); }   
    },

    // [Trixon] Initiates transaction flow for all transfers {Within BOA, Other Bank <EthSwitch, RTGS, Telebirr, ATM Withdrawal, Awach, MPesa, and MPesa Trust}
    initiateTransactionFlow : function (transactionType, typeDescription){
        var apolloTransactionObject = {"category": "Transfer", "transactionType": transactionType, "typeDescription" : typeDescription, "frequency": "Once"};
        if(transactionType === "Other Bank"){
            applicationManager.getPresentationUtility().showLoadingScreen();
            navManager.setCustomInfo("apolloTransactionObject", apolloTransactionObject);
            recipientMod.presentationController.fetchOtherBankList();
        }else if(transactionType === "Telebirr"){
            applicationManager.getPresentationUtility().showLoadingScreen();
            apolloTransactionObject.recipientAccount = (userManager.userObj[0].ContactNumbers[0].phoneNumber).slice(-9);
            navManager.setCustomInfo("apolloTransactionObject", apolloTransactionObject);
            recipientMod.presentationController.customApolloEnquiry();
        }else if(transactionType === "ATM Withdrawal"){
            applicationManager.getPresentationUtility().showLoadingScreen();
            navManager.setCustomInfo("apolloTransactionObject", apolloTransactionObject);
            recipientMod.presentationController.customApolloEnquiry();
        }else if(transactionType === "MPesa"){
            navManager.setCustomInfo("apolloTransactionObject", apolloTransactionObject);
            navManager.navigateTo({"appName" : "TransfersMA", "friendlyName" :"MoneyMovementUIModule/frmMPesa"});
        }else{
            navManager.setCustomInfo("apolloTransactionObject", apolloTransactionObject);
            navManager.navigateTo({"appName" : "TransfersMA", "friendlyName" :"MoneyMovementUIModule/frmTransferToAccount"});
        }
    },

    filterTransfers : function(){
        if(self.view.txtSearchBox.text.length === 0){ self.setFormInitialState(); }
        else{
            var fullList = navManager.getCustomInfo("FULL_TRANSFER_MENU_LIST");
            self.view.imgSearch.src = "apollosearch.png";
            var query = self.view.txtSearchBox.text;
            query = query.toLowerCase();
            var filtered = fullList.MENU_LIST.filter(function(item){
                return item.widgets()[0].widgets()[0].text.toLowerCase().indexOf(query) !== -1;
            });
            self.reorderRows({MENU_LIST: filtered, ROW_LIST: fullList.ROW_LIST});
        }
    },

    reorderRows : function(filteredList) {
        for (var a = 0; a < filteredList.ROW_LIST.length; a++) { // Step A — hide everything and clear rows
            var row = filteredList.ROW_LIST[a];
            row.setVisibility(false);

            var kids = row.widgets();
            for (var k = 0; k < kids.length; k++) { // remove all existing children
                try { row.remove(kids[k]); } catch (e) {}
            }
        }

        var index = 0;
        for (var b = 0; b < filteredList.ROW_LIST.length; b++) {// Step B — repopulate rows with filteredList widgets
            var row = filteredList.ROW_LIST[b];
            var added = 0;
            while (added < 2 && index < filteredList.MENU_LIST.length) {
                var widget = filteredList.MENU_LIST[index];
                row.add(widget); // Add the widget to the row
                widget.setVisibility(true);
                added++;
                index++;
            }
            row.setVisibility(added > 0); // Show row only if it has widgets
            if (index >= filteredList.MENU_LIST.length) break; // Stop if all widgets are placed
        }

        for (var rr = 0; rr < filteredList.ROW_LIST.length; rr++) { // Step C — Remaining rows should be hidden
            if (rr > Math.floor((filteredList.MENU_LIST.length - 1) / 2)) {
                filteredList.ROW_LIST[rr].setVisibility(false);
            }
        }
    },


    // [Trixon] Dismiss loading screen after full screen load and log the current form for test and debug purpose
    formPostShow : function(){
        navManager.setCustomInfo("apolloTransactionObject", {});
        navManager.setCustomInfo("apolloPaymentObject", {});
        applicationManager.getPresentationFormUtility().logFormName(navManager.getCurrentForm());
        applicationManager.getPresentationUtility().dismissLoadingScreen();

        if(!navManager.getCustomInfo("FULL_TRANSFER_MENU_LIST")){
            var MENU_LIST = [];
            var ROW_LIST = self.view.flxTransferTypes.widgets();
            for (var r = 0; r < ROW_LIST.length; r++) {
                var rowChildren = ROW_LIST[r].widgets();
                for (var c = 0; c < rowChildren.length; c++) {
                    MENU_LIST.push(rowChildren[c]);
                }
            }
            navManager.setCustomInfo("FULL_TRANSFER_MENU_LIST", {MENU_LIST, ROW_LIST});
        }
    },

    // [Trixon] Display success toast
    bindGenericSuccess: function(msg) {
        applicationManager.getPresentationUtility().dismissLoadingScreen();
        applicationManager.getDataProcessorUtility().showToastMessageSuccess(self, msg);
    },

    // [Trixon] Display error toast
    bindGenericError: function(msg) {
        applicationManager.getPresentationUtility().dismissLoadingScreen();
        applicationManager.getDataProcessorUtility().showToastMessageError(self, msg);
    },
    /* -------------------------   [Trixon] End   -------------------------- */

 });