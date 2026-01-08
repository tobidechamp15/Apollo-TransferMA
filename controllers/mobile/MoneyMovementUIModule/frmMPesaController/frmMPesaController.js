define({ 
    
    /* -------------------------   [Trixon] Start   -------------------------- */
    transactionConfiguration : {},
    serviceCharge : 0.00,
    formInit : function(){ applicationManager.getPresentationFormUtility().initCommonActions(this, "YES", applicationManager.getNavigationManager().getCurrentForm()); },

    // [Trixon] Global declaration for commonly used resources {Business Managers, Presentation Modules, Scope declaration}
    formPreshow : function(){
        self = this;    
        navManager = applicationManager.getNavigationManager();
        userManager = applicationManager.getUserPreferencesManager();
        configManager = applicationManager.getConfigurationManager();
        formatUtil = applicationManager.getFormatUtilManager();
        recipientMod = kony.mvc.MDAApplication.getSharedInstance().getModuleManager().getModule({ "moduleName": "RecipientUIModule", "appName": "TransfersMA" });
        self.fetchTransactionConfiguration();
        self.setFormInitialState();
        self.initActions();
        applicationManager.getPresentationUtility().dismissLoadingScreen();
    },

    // [Trixon] Fetch Server param configuration
    fetchTransactionConfiguration : function(){
        if(!kony.sdk.isNullOrUndefined(configManager.BOA_TRANSFER_CHARGES)){ transactionConfiguration = configManager.BOA_TRANSFER_CHARGES; }
        else{ 
            navManager.navigateTo({"appName" : "HomepageMA", "friendlyName" :"AccountsUIModule/frmUnifiedDashboard"});
            var controller = applicationManager.getPresentationUtility().getController("AccountsUIModule/frmUnifiedDashboard", true);
            controller.bindGenericError("Unable to fetch transaction configuration details");
            controller.bindGenericError("Unable to fetch transaction configuration details");
        }
    },

    // [Trixon] Render initial form view
    setFormInitialState : function(){
        self.view.flxPopup.setVisibility(false);
        self.view.TransactionAuthentication.setVisibility(false);
        self.view.flxMainView.setEnabled(true);
        apolloTransactionObject = navManager.getCustomInfo("apolloTransactionObject");
        self.view.customHeaderNew.lblScreenName.text = apolloTransactionObject.typeDescription;
        self.view.txtPhoneNumber.text = self.view.txtTransferAmount.text = "";
        self.view.lblServiceCharge.text = kony.i18n.getLocalizedString("cs.apollo.ServiceCharge") + " (" + kony.i18n.getLocalizedString("cs.apollo.LocalCurrency") +" 0.00)";
        self.view.lblAvailableBalance.text = kony.i18n.getLocalizedString("cs.apollo.LocalCurrency") + " ******";
        self.view.imgMask.src = "apolloshow.png";
        self.view.lblUserPhone.text = "+251" + (userManager.userObj[0].ContactNumbers[0].phoneNumber).slice(-9);
        self.view.imgSwitch.src = "apollooffswitch.png";
        self.togglePhoneSwitch();
    },

    // [Trixon] Handle Phone number input on Switch toggle
    togglePhoneSwitch : function(){
        self.view.txtPhoneNumber.text = "";
        if(self.view.imgSwitch.src === "apollooffswitch.png"){
            self.view.imgSwitch.src = "apolloonswitch.png";
            self.view.lblEnterPhone.setVisibility(false);
            self.view.flxPhoneContainer.setVisibility(false);            
        }else{
            self.view.imgSwitch.src = "apollooffswitch.png";
            self.view.lblEnterPhone.setVisibility(true);
            self.view.flxPhoneContainer.setVisibility(true);
        }
        self.enableContinueButton();
    },

    // [Trixon] Handle phone number pick from user's device contact list application
    pickContactFromPhonebook : function(){
        function contactPickerCallback(selectedContact){
            self.view.txtPhoneNumber.text = "";
            var phoneNumber = selectedContact.replace(/\D/g, '');
            if(!kony.sdk.isNullOrUndefined(phoneNumber) && phoneNumber !== "" && phoneNumber.length >= 9){ self.view.txtPhoneNumber.text = phoneNumber.slice(-9); }
            else{ self.bindGenericError(kony.i18n.getLocalizedString("cs.apollo.InvalidPhoneNumber")); }
            self.enableContinueButton();
        }
        if(kony.os.deviceInfo().name === "android"){
            let WrapperClass = java.import('com.example.contactpicker.Wrapper');
            WrapperClass.startContactPicker(contactPickerCallback);
        }else if(kony.os.deviceInfo().name === "iPhone"){}
    },

    // [Trixon] Set continue button state based on pre-requisities
    enableContinueButton: function(){
        if(self.view.txtTransferAmount.text !== "" && (!self.view.flxPhoneContainer.isVisible || self.view.txtPhoneNumber.text.length === 9)){
            self.view.btnContinue.skin = "apolloSknBtnSSPSemiBold120WhiteApolloColorGradient";
            self.view.btnContinue.setEnabled(true);
        }else{
            self.view.btnContinue.skin = "apolloSknBtnSSPSemiBold120WhiteWhiteGrayGradient";
            self.view.btnContinue.setEnabled(false);
        }
    },

    // [Trixon] Action assignment for form widgets
    initActions : function(){  
        self.view.customHeaderNew.flxBack.onClick = function(){ navManager.goBack(); }
        self.view.onDeviceBack = function(){ 
            if(self.view.TransactionAuthentication.isVisible){ self.hideTransactionAuthentication(); }
            else { navManager.goBack();}
        }
        self.view.customHeaderNew.btnCancel.onClick = function(){ navManager.navigateTo({"appName" : "HomepageMA", "friendlyName" :"AccountsUIModule/frmUnifiedDashboard"}); }
        self.view.flxMaskBalance.onClick = self.showBalance;
        self.view.flxPhoneSwitch.onClick = self.togglePhoneSwitch;
        self.view.txtPhoneNumber.onTextChange = self.enableContinueButton;
        self.view.txtTransferAmount.onTextChange = self.onAmountUpdate;  
        self.view.flxPhonebook.onClick = self.pickContactFromPhonebook;
        self.view.btnContinue.onClick = self.continueOnClick;   
    },

    // [Trixon] Handles amount prefix and decimal place
    onAmountUpdate  : function () {
        var prefix = kony.i18n.getLocalizedString("cs.apollo.LocalCurrency") + " ";
        var rawText = self.view.txtTransferAmount.text || "";
        var numericPart = rawText.replace(prefix, ""); 
        numericPart = numericPart.replace(/[^\d.]/g, "");
        var parts = numericPart.split(".");
        if (parts.length > 2) { numericPart = parts[0] + "." + parts.slice(1).join(""); }
        if (numericPart.length > 0) { 
            self.view.txtTransferAmount.text = prefix + numericPart; 
            serviceCharge = (numericPart > transactionConfiguration.MPESA.THRESHOLD) ? (transactionConfiguration.MPESA.CHARGE_ABOVE_THRESHOLD * transactionConfiguration.BOA.VAT).toFixed(2) : (transactionConfiguration.MPESA.CHARGE_BELOW_THRESHOLD * transactionConfiguration.BOA.VAT).toFixed(2);
        }else { 
            self.view.txtTransferAmount.text = ""; 
            serviceCharge = 0.00;  
        }
        self.view.lblServiceCharge.text = kony.i18n.getLocalizedString("cs.apollo.ServiceCharge") + " (" + kony.i18n.getLocalizedString("cs.apollo.LocalCurrency") + " " + serviceCharge + ")"; 
        self.enableContinueButton();
    },

    // [Trixon] Handles balance visibility
    showBalance : function(){
        if(self.view.imgMask.src === "apolloshow.png"){
            self.view.lblAvailableBalance.text = kony.i18n.getLocalizedString("cs.apollo.LocalCurrency") + " "+ availableBalance;
            self.view.imgMask.src = "apollohide.png";
        }else{
            self.view.lblAvailableBalance.text = kony.i18n.getLocalizedString("cs.apollo.LocalCurrency") + " ******";
            self.view.imgMask.src = "apolloshow.png";
        }
    },

    // [Trixon] Checks amount validity
    continueOnClick : function(){
        var topupPhone = (self.view.flxPhoneContainer.isVisible) ? self.view.txtPhoneNumber.text : (userManager.userObj[0].ContactNumbers[0].phoneNumber).slice(-9);
        if(topupPhone.charAt(0) === "7"){
            var enteredText = self.view.txtTransferAmount.text || "";
            var amountOnly = enteredText.replace(kony.i18n.getLocalizedString("cs.apollo.LocalCurrency") + " ", "").trim();
            var transferAmount = parseFloat(amountOnly);
            var totalTransferAmount = transferAmount + parseFloat(serviceCharge);
            if(totalTransferAmount <= parseFloat(custominfoInt.accountData[0].availableBalance)){
                if(transferAmount <= transactionConfiguration.BOA.ONETIMELIMIT){
                    if(transferAmount >= 1){
                        apolloTransactionObject.senderAccount = senderAccount;
                        apolloTransactionObject.senderName = senderName;
                        apolloTransactionObject.recipientAccount = (self.view.flxPhoneContainer.isVisible) ? self.view.txtPhoneNumber.text : (userManager.userObj[0].ContactNumbers[0].phoneNumber).slice(-9);
                        apolloTransactionObject.transactionAmount = transferAmount.toFixed(2);
                        apolloTransactionObject.serviceCharge = serviceCharge;
                        navManager.setCustomInfo("apolloTransactionObject", apolloTransactionObject);
                        recipientMod.presentationController.customApolloEnquiry();
                    }else{ self.bindGenericError(kony.i18n.getLocalizedString("cs.apollo.OneBirrError")); }
                }else { self.bindGenericError(kony.i18n.getLocalizedString("cs.apollo.DailyLimitError")); }
            }else { self.bindGenericError(kony.i18n.getLocalizedString("cs.apollo.InsufficientBalance")); }
        }else { self.bindGenericError(kony.i18n.getLocalizedString("cs.apollo.InvalidPhoneNumber")); }
    },

    // [Trixon] Initiates transaction authentication component
    showReviewScreen : function(apolloTransactionObject){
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
        availableBalance = formatUtil.formatAmount(custominfoInt.accountData[0].availableBalance);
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