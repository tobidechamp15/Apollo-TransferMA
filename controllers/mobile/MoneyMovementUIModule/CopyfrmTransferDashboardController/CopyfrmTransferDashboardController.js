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
        if(self.view.txtSearchBox.text.length === 0){
            self.setFormInitialState();
        }else{
            self.view.imgSearch.src = "apollosearch.png";
            let searchKey = self.view.txtSearchBox.text;
            // if(searchChar.charAt(3) !== )
        }
    },

    // [Trixon] Dismiss loading screen after full screen load and log the current form for test and debug purpose
    formPostShow : function(){
        navManager.setCustomInfo("apolloTransactionObject", {});
        navManager.setCustomInfo("apolloPaymentObject", {});
        applicationManager.getPresentationFormUtility().logFormName(navManager.getCurrentForm());
        applicationManager.getPresentationUtility().dismissLoadingScreen();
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