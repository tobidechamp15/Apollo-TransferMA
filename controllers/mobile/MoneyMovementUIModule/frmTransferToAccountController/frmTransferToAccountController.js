define({ 

    /* -------------------------   [Trixon] Start   -------------------------- */
    formInit : function(){ applicationManager.getPresentationFormUtility().initCommonActions(this, "YES", applicationManager.getNavigationManager().getCurrentForm()); },

    // [Trixon] Global declaration for commonly used resources {Business Managers, Presentation Modules, Scope declaration}
    formPreshow : function(){
        self = this;    
        navManager = applicationManager.getNavigationManager();
        userManager = applicationManager.getUserPreferencesManager(); 
        recipientMod = kony.mvc.MDAApplication.getSharedInstance().getModuleManager().getModule({ "moduleName": "RecipientUIModule", "appName": "TransfersMA" });
        self.setFormInitialState();
        self.initActions();
        applicationManager.getPresentationUtility().dismissLoadingScreen();
    },

    // [Trixon] Render initial form view
    setFormInitialState : function(){
        apolloTransactionObject = navManager.getCustomInfo("apolloTransactionObject");
        self.view.flxPopup.setVisibility(false);
        self.showOrHideRecent("hide");
        self.view.txtAccountNumber.text = "";
        self.view.customHeaderNew.lblScreenName.text = apolloTransactionObject.typeDescription;
        self.view.lblEnterAccountNumber.text = (apolloTransactionObject.transactionType === "MPesa Trust") ? kony.i18n.getLocalizedString("cs.apollo.EnterAgentNumber") : kony.i18n.getLocalizedString("cs.apollo.EnterAccountNumber");
        self.enableContinueButton();
    },

    // [Trixon] Action assignment for form widgets
    initActions : function(){  
        self.view.customHeaderNew.flxBack.onClick = self.view.onDeviceBack = function(){ navManager.goBack(); }
        self.view.customHeaderNew.btnCancel.onClick = function(){ navManager.navigateTo({"appName" : "HomepageMA", "friendlyName" :"AccountsUIModule/frmUnifiedDashboard"}); }
        self.view.txtAccountNumber.onTextChange = self.enableContinueButton;
        self.view.btnContinue.onClick = self.continueOnClick;    
    },

    // [Trixon] Set continue button state based on pre-requisities
    enableContinueButton: function(){
        if(self.view.txtAccountNumber.text !== "" && self.view.txtAccountNumber.text.length > 0){
            self.view.btnContinue.skin = "apolloSknBtnSSPSemiBold120WhiteApolloColorGradient";
            self.view.btnContinue.setEnabled(true);
        }else{
            self.view.btnContinue.skin = "apolloSknBtnSSPSemiBold120WhiteWhiteGrayGradient";
            self.view.btnContinue.setEnabled(false);
        }
    },

    showOrHideRecent : function(action){
        if(action === "show"){
            self.view.flxRecentTransactions.setVisibility(true);
            self.view.btnContinue.top = "4%";
        }else{
            self.view.flxRecentTransactions.setVisibility(false);
            self.view.btnContinue.top = "20%";
        }
    },

    // [Trixon] sets account to object param and handles account verification
    continueOnClick : function(){
        applicationManager.getPresentationUtility().showLoadingScreen(); 
        apolloTransactionObject.recipientAccount = self.view.txtAccountNumber.text;
        navManager.setCustomInfo("apolloTransactionObject", apolloTransactionObject);
        if(apolloTransactionObject.transactionType === "Within BOA"){
            var accountInfo = navManager.getCustomInfo("frmDashboard");
            var alternateAccount =(userManager.userObj[0].ContactNumbers[0].phoneNumber).slice(-9);
            if(apolloTransactionObject.recipientAccount === accountInfo.accountData[0].accountID || apolloTransactionObject.recipientAccount === alternateAccount || apolloTransactionObject.recipientAccount === ("0"+alternateAccount)){ self.bindGenericError(kony.i18n.getLocalizedString("cs.apollo.SameAccountError")); }
            else{ recipientMod.presentationController.customApolloEnquiry(); }
        }else if(apolloTransactionObject.transactionType === "Other Bank"){
            if(apolloTransactionObject.transactionSubtype === "EthSwitch") { recipientMod.presentationController.customApolloEnquiry(); }
            else { navManager.navigateTo({"appName" : "TransfersMA", "friendlyName" :"MoneyMovementUIModule/frmRTGSReceiverName"}); }
        }else { recipientMod.presentationController.customApolloEnquiry(); }
    },

    // [Trixon] Dismiss loading screen after full screen load and log the current form for test and debug purpose
    formPostshow : function(){
        applicationManager.getPresentationFormUtility().logFormName(navManager.getCurrentForm());
        applicationManager.getPresentationUtility().dismissLoadingScreen();
        self.view.txtAccountNumber.setFocus(true);
    },

    // [Trixon] Display error toast
    bindGenericError: function(msg) {
        applicationManager.getPresentationUtility().dismissLoadingScreen();
        applicationManager.getDataProcessorUtility().showToastMessageError(self, msg);
    },
    /* -------------------------   [Trixon] End   -------------------------- */

 });