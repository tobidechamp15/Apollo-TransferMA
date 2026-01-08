define({ 

    /* -------------------------   [Trixon] Start   -------------------------- */
    formInit : function(){ applicationManager.getPresentationFormUtility().initCommonActions(this, "YES", applicationManager.getNavigationManager().getCurrentForm()); },

    // [Trixon] Global declaration for commonly used resources {Business Managers, Presentation Modules, formScope}
    formPreshow : function(){
        self = this;    
        navManager = applicationManager.getNavigationManager(); 
        userManager = applicationManager.getUserPreferencesManager(); 
        moneyMod = kony.mvc.MDAApplication.getSharedInstance().getModuleManager().getModule({ "moduleName": "MoneyMovementUIModule", "appName": "TransfersMA" });
        self.setFormInitialState();
        self.initActions();
        applicationManager.getPresentationUtility().dismissLoadingScreen();
    },

    // [Trixon] Render initial form view
    setFormInitialState : function(){
        self.view.TransactionAuthentication.setVisibility(false);
        self.view.flxPopup.setVisibility(false);
        self.view.flxMainView.setVisibility(true);
        self.view.flxMainView.setEnabled(true);
        self.setTransactionList();
    },

    // [Trixon] Map pending ATM withdrawals to segment
    setTransactionList : function(){
        self.view.segTransactionList.removeAll();
        apolloTransactionObject = navManager.getCustomInfo("apolloTransactionObject");
        withdrawalList = apolloTransactionObject.atmWithdrawalList;
        var transactionData  = [];
        withdrawalList.body.forEach(function(item) {
            var customizedDate = item.issuedDate.slice(6, 8) + "/" + item.issuedDate.slice(4, 6) + "/" + item.issuedDate.slice(0, 4);
            var formatedAmount = kony.i18n.getLocalizedString("cs.apollo.LocalCurrency") + " " + formatUtility.formatAmount(item.amount);
            transactionData.push({ "lblFT": item.id, "lblResend": kony.i18n.getLocalizedString("cs.apollo.ResendCode"), "lblAmount": formatedAmount, "lblDate": customizedDate, "imgArrow": "apollorightarrow.png" });
        });
        self.view.segTransactionList.setData(transactionData);
    },

    // [Trixon] Action assignment for form widgets
    initActions : function(){  
        self.view.customHeaderNew.flxBack.onClick = function(){ navManager.goBack(); }
        self.view.onDeviceBack = function(){ 
            if(self.view.flxLoadingIndicator){}
            else if(self.view.TransactionAuthentication.isVisible){ self.hideTransactionAuthentication(); }
            else { navManager.goBack();}
        }
        self.view.customHeaderNew.btnCancel.onClick = function(){ navManager.navigateTo({"appName" : "HomepageMA", "friendlyName" :"AccountsUIModule/frmUnifiedDashboard"}); }
        self.view.flxNewWithdrawal.onClick = self.initiateNewWithdrawal;
    },

    // [Trixon] Set required parameters and navigates to Amount form for new withdrawal flow
    initiateNewWithdrawal : function(){
        apolloTransactionObject.recipientAccount = (userManager.userObj[0].ContactNumbers[0].phoneNumber).slice(-9);
        apolloTransactionObject.recipientName = senderName;
        apolloTransactionObject.transactionSubtype = "ATM New Withdrawal";
        delete apolloTransactionObject.transactionAmount; delete apolloTransactionObject.atmResendDetails;
        navManager.setCustomInfo("apolloTransactionObject", apolloTransactionObject);
        navManager.navigateTo({"appName" : "TransfersMA", "friendlyName" :"MoneyMovementUIModule/frmTransferAmount"});
    },

    // [Trixon] Constructs review details selected withdrawal
    onTransactionSelection : function(selectedRowContext, resendTask){
        apolloTransactionObject.senderAccount = senderAccount;
        apolloTransactionObject.senderName = senderName;
        apolloTransactionObject.recipientAccount = withdrawalList.body[selectedRowContext.rowIndex].benPhone;
        apolloTransactionObject.transactionAmount = withdrawalList.body[selectedRowContext.rowIndex].amount;
        apolloTransactionObject.transactionSubtype = "ATM Resend";
        apolloTransactionObject.atmResendDetails = withdrawalList.body[selectedRowContext.rowIndex];
        apolloTransactionObject.resendTask = resendTask;
        navManager.setCustomInfo("apolloTransactionObject", apolloTransactionObject);
        self.showReviewScreen();
    },

    // [Trixon] Initiates transaction authentication component
    showReviewScreen : function(){
        self.view.TransactionAuthentication.setReviewScreenData(apolloTransactionObject); 
        self.view.TransactionAuthentication.setVisibility(true);
        self.view.flxMainView.setEnabled(false);
    },

    // [Trixon] Hide transaction authentication component
    hideTransactionAuthentication : function(){
        self.view.TransactionAuthentication.setVisibility(false);
        self.view.flxMainView.setEnabled(true);
        applicationManager.getPresentationUtility().dismissLoadingScreen();
    },

    // [Trixon] Dismiss loading screen after full screen load and log the current form for test and debug purpose
    formPostshow : function(){
        custominfoInt = navManager.getCustomInfo("frmDashboard");
        senderAccount = custominfoInt.accountData[0].accountID;
        senderName = custominfoInt.accountData[0].accountName;
        applicationManager.getPresentationFormUtility().logFormName(navManager.getCurrentForm());
        applicationManager.getPresentationUtility().dismissLoadingScreen();
    },

    // [Trixon] Display error toast
    bindGenericError: function(msg) {
        self.hideTransactionAuthentication();
        applicationManager.getPresentationUtility().dismissLoadingScreen();
        applicationManager.getDataProcessorUtility().showToastMessageError(self, msg);
    },
    /* -------------------------   [Trixon] End   -------------------------- */

 });