define({ 

    /* -------------------------   [Trixon] Start   -------------------------- */
    formInit : function(){ applicationManager.getPresentationFormUtility().initCommonActions(this, "YES", applicationManager.getNavigationManager().getCurrentForm()); },

    // [Trixon] Global declaration for commonly used resources {Business Managers, Presentation Modules, Scope declaration}
    formPreshow : function(){
        self = this;    
        navManager = applicationManager.getNavigationManager(); 
        self.setFormInitialState();
        self.initActions()
        applicationManager.getPresentationUtility().dismissLoadingScreen();
    },

    // [Trixon] Render initial form view
    setFormInitialState : function(){
        apolloTransactionObject = navManager.getCustomInfo("apolloTransactionObject");
        self.view.flxPopup.setVisibility(false);
        self.view.txtReceiverName.text = "";
        self.enableContinueButton();
    },

    // [Trixon] Action assignment for form widgets
    initActions : function(){  
        self.view.customHeaderNew.flxBack.onClick = self.view.onDeviceBack = function(){ navManager.goBack(); }
        self.view.customHeaderNew.btnCancel.onClick = function(){ navManager.navigateTo({"appName" : "HomepageMA", "friendlyName" :"AccountsUIModule/frmUnifiedDashboard"}); }
        self.view.txtReceiverName.onTextChange = self.enableContinueButton;
        self.view.btnContinue.onClick = self.continueOnClick;    
    },
    
    // [Trixon] Set continue button state based on pre-requisities
    enableContinueButton: function(){
        if(self.view.txtReceiverName.text !== "" && self.view.txtReceiverName.text.length > 0){
            self.view.btnContinue.skin = "apolloSknBtnSSPSemiBold120WhiteApolloColorGradient";
            self.view.btnContinue.setEnabled(true);
        }else{
            self.view.btnContinue.skin = "apolloSknBtnSSPSemiBold120WhiteWhiteGrayGradient";
            self.view.btnContinue.setEnabled(false);
        }
    },

    // [Trixon] Set entered name to object param and navigates to next screen
    continueOnClick : function(){
        applicationManager.getPresentationUtility().showLoadingScreen(); 
        if(apolloTransactionObject.transactionType){ 
            apolloTransactionObject.recipientName = self.view.txtReceiverName.text;
            navManager.setCustomInfo("apolloTransactionObject", apolloTransactionObject);
            navManager.navigateTo({"appName" : "TransfersMA", "friendlyName" :"MoneyMovementUIModule/frmTransferAmount"}); 
        }else{
            navManager.setCustomInfo("apolloTransactionObject", {});
            apolloPaymentObject = navManager.getCustomInfo("apolloPaymentObject");
            apolloPaymentObject.recipientName = self.view.txtReceiverName.text;
            navManager.setCustomInfo("apolloPaymentObject", apolloPaymentObject);
            navManager.navigateTo({"appName" : "BillPayMA", "friendlyName" :"BillPaymentUIModule/frmPaymentAmount"});
        }
    },

    // [Trixon] Dismiss loading screen after full screen load and log the current form for test and debug purpose
    formPostshow : function(){
        applicationManager.getPresentationFormUtility().logFormName(navManager.getCurrentForm());
        applicationManager.getPresentationUtility().dismissLoadingScreen();
        self.view.txtReceiverName.setFocus(true);
    },

    // [Trixon] Display error toast
    bindGenericError: function(msg) {
        applicationManager.getPresentationUtility().dismissLoadingScreen();
        applicationManager.getDataProcessorUtility().showToastMessageError(self, msg);
    },
    /* -------------------------   [Trixon] End   -------------------------- */

 });