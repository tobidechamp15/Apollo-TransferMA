define({ 
    /* -------------------------   [Trixon] Start   -------------------------- */
    parsedRate : {},
    serviceCharge : 0.00,
    formInit : function(){ applicationManager.getPresentationFormUtility().initCommonActions(this, "YES", applicationManager.getNavigationManager().getCurrentForm()); },

    // [Trixon] Global declaration for commonly used resources {Business Managers, Presentation Modules, Scope declaration}
    formPreshow : function(){
        self = this;    
        navManager = applicationManager.getNavigationManager();
        configManager = applicationManager.getConfigurationManager();
        formatUtil = applicationManager.getFormatUtilManager();
        recipientMod = kony.mvc.MDAApplication.getSharedInstance().getModuleManager().getModule({ "moduleName": "RecipientUIModule", "appName": "TransfersMA" });
        self.parseServiceChargeRate();
        self.setFormInitialState();
        self.initActions();
        applicationManager.getPresentationUtility().dismissLoadingScreen();
    },

    // [Trixon] Fetch Server param configuration
    parseServiceChargeRate : function(){
        if(!kony.sdk.isNullOrUndefined(configManager.BOA_TRANSFER_CHARGES)){ parsedRate = configManager.BOA_TRANSFER_CHARGES; }
        else{ 
            var controller = applicationManager.getPresentationUtility().getController("AccountsUIModule/frmUnifiedDashboard", true);
            navManager.navigateTo({"appName" : "HomepageMA", "friendlyName" :"AccountsUIModule/frmUnifiedDashboard"});
            controller.bindGenericError("Unable to fetch service charge details");
            controller.bindGenericError("Unable to fetch service charge details");
        }
    },

    // [Trixon] Render initial form view
    setFormInitialState : function(){
        self.view.TransactionAuthentication.setVisibility(false);
        self.view.flxMainView.setEnabled(true);
        self.view.flxServiceCharge.setVisibility(false);
        self.view.flxPopup.setVisibility(false);
        self.view.flxCustomPopups.setVisibility(false);
        self.view.flxSlider.bottom = "-500dp";
        self.view.txtTipAccount.text = self.view.txtTipAmount.text = "";
        self.setTransactionDetails();
        self.enableContinueButton();
    },

    // [Trixon] Populates transaction details to form view
    setTransactionDetails : function(){
        apolloTransactionObject = navManager.getCustomInfo("apolloTransactionObject");
        self.view.customHeaderNew.lblScreenName.text = apolloTransactionObject.typeDescription;
        self.view.txtTransferAmount.text = "";
        self.view.txtTransferAmount.setEnabled(true);
        self.view.lblAvailableBalance.text = kony.i18n.getLocalizedString("cs.apollo.LocalCurrency") + " ******";
        self.view.imgMask.src = "apolloshow.png";
        self.view.lblReceiverNumber.setVisibility(false);
        self.view.lblReceiverName.text = "";
        self.view.lblReceiverNumber.text = "";
        self.view.lblServiceCharge.text = kony.i18n.getLocalizedString("cs.apollo.ServiceCharge") + " (" + kony.i18n.getLocalizedString("cs.apollo.LocalCurrency") + " 0.00)";
        if(apolloTransactionObject.transactionType === "Within BOA"){ 
            self.view.lblReceiverName.text = apolloTransactionObject.recipientDetails.beneficiaryName;
            self.view.lblReceiverNumber.text = apolloTransactionObject.recipientAccount;
        }else if(apolloTransactionObject.transactionType === "Other Bank"){
            self.view.flxServiceCharge.setVisibility(true);
            if(apolloTransactionObject.transactionSubtype === "EthSwitch"){
                self.view.lblReceiverName.text = apolloTransactionObject.recipientDetails.body[0].beneficiaryName;
                self.view.lblReceiverNumber.text = apolloTransactionObject.recipientDetails.body[0].beneficiaryAccountNumber;
            }else{
                self.view.lblReceiverName.text = apolloTransactionObject.recipientName;
                self.view.lblReceiverNumber.text = apolloTransactionObject.recipientAccount;
            }
        }else if(apolloTransactionObject.transactionType === "Telebirr" || apolloTransactionObject.transactionType === "MPesa Trust"){
            if(apolloTransactionObject.transactionType !== "MPesa Trust") { self.view.lblReceiverNumber.setVisibility(true); }
            self.view.flxServiceCharge.setVisibility(true);
            self.view.lblReceiverName.text = apolloTransactionObject.recipientDetails.Name + " " + apolloTransactionObject.recipientDetails.FName + " " + apolloTransactionObject.recipientDetails.GFName;
            self.view.lblReceiverNumber.text = (apolloTransactionObject.transactionType === "Telebirr") ? "+251" + apolloTransactionObject.recipientAccount : apolloTransactionObject.recipientAccount;
        }else if(apolloTransactionObject.transactionType === "ATM Withdrawal"){
            self.view.lblReceiverNumber.setVisibility(true);
            self.view.lblReceiverName.text = apolloTransactionObject.recipientName;
            self.view.lblReceiverNumber.text = "+251" + apolloTransactionObject.recipientAccount;
        }else if(apolloTransactionObject.transactionType === "Awach"){
            self.view.lblReceiverName.text = apolloTransactionObject.recipientDetails.ACCTENQResponse.ACCTType.gACCTDetailType.mACCTDetailType.SHORTTITLE;
            self.view.lblReceiverNumber.text = apolloTransactionObject.recipientDetails.ACCTENQResponse.ACCTType.gACCTDetailType.mACCTDetailType.ID;
        }else if(apolloTransactionObject.transactionType === "QR Payment"){
            self.view.lblReceiverName.text = apolloTransactionObject.recipientDetails.beneficiaryName;
            self.view.lblReceiverNumber.text = apolloTransactionObject.recipientAccount;
            if(apolloTransactionObject.transactionAmount !== ""){
                self.view.txtTransferAmount.text = kony.i18n.getLocalizedString("cs.apollo.LocalCurrency") + " "+parseFloat(apolloTransactionObject.transactionAmount).toFixed(2);
                self.view.txtTransferAmount.setEnabled(false);
                serviceCharge = 0.00;
                self.enableContinueButton();
            }else{
                self.view.txtTransferAmount.text = "";
                self.view.txtTransferAmount.setEnabled(true);
            }
        }
    },

    // [Trixon] Set continue button state based on pre-requisities
    enableContinueButton: function(){
        var visibleButton = (self.view.flxCustomPopups.isVisible) ? self.view.btnTip : self.view.btnContinue;
        if((!self.view.flxCustomPopups.isVisible && self.view.txtTransferAmount.text !== "") || (self.view.flxCustomPopups.isVisible && self.view.txtTipAccount.text !== "" && self.view.txtTipAmount.text !== "")){
            visibleButton.skin = "apolloSknBtnSSPSemiBold120WhiteApolloColorGradient";
            visibleButton.setEnabled(true);
        }else{
            visibleButton.skin = "apolloSknBtnSSPSemiBold120WhiteWhiteGrayGradient";
            visibleButton.setEnabled(false);
        }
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
        self.view.flxMaskBalance.onClick = self.showBalance;
        self.view.txtTransferAmount.onTextChange = self.view.txtTipAmount.onTextChange = self.onAmountUpdate;  
        self.view.btnContinue.onClick = self.continueOnClick; 
        self.view.btnTip.onClick = self.checkTipValidity;  
        self.view.btnConfirm.onClick = self.confirmOnClick;
        self.view.btnDecline.onClick = self.declineOnClick;
        self.view.txtTipAccount.onTextChange = self.enableContinueButton;
        self.view.flxCustomPopups.onClick = self.view.flxClosePopup.onClick = self.animatePopupFlex;
        self.view.flxSlider.onClick = function(){}
    },

    // [Trixon] Handles amount prefix and decimal place
    onAmountUpdate  : function () {
        var changedTextbox = (self.view.flxCustomPopups.isVisible) ? self.view.txtTipAmount : self.view.txtTransferAmount;
        var prefix = kony.i18n.getLocalizedString("cs.apollo.LocalCurrency") + " ";
        var rawText = changedTextbox.text || "";
        var numericPart = rawText.replace(prefix, ""); 
        numericPart = numericPart.replace(/[^\d.]/g, "");
        var parts = numericPart.split(".");
        if (parts.length > 2) { numericPart = parts[0] + "." + parts.slice(1).join(""); }
        if (numericPart.length > 0) {
            changedTextbox.text = prefix + numericPart;
            self.calculateServiceCharge(numericPart);
        } else {
            changedTextbox.text = ""; 
            serviceCharge = 0.00;
            self.view.lblServiceCharge.text = kony.i18n.getLocalizedString("cs.apollo.ServiceCharge") + " (" + kony.i18n.getLocalizedString("cs.apollo.LocalCurrency") + " " + serviceCharge + ")";
            self.enableContinueButton();
        }
    },

    // [Trixon] Computes service charge and VAT calculation for transfers {Other Bank <EthSwitch, RTGS>, Telebirr, and MPesa Trust}
    calculateServiceCharge : function(rawAmount){
        let enteredAmount = parseFloat(rawAmount);
        if(apolloTransactionObject.transactionType === "Other Bank"){
            if(apolloTransactionObject.transactionSubtype === "RTGS"){ serviceCharge = ((parsedRate.RTGS.CHARGE * parsedRate.BOA.VAT) + parsedRate.RTGS.NBECHARGE).toFixed(2); }
            else{
                if(enteredAmount > parsedRate.ETHSWITCH.ONETIMELIMIT){ serviceCharge = ((parsedRate.RTGS.CHARGE * parsedRate.BOA.VAT) + parsedRate.RTGS.NBECHARGE).toFixed(2); }
                else{
                    if (enteredAmount > parsedRate.ETHSWITCH.SECOND_THRESHOLD){ serviceCharge = (((enteredAmount * parsedRate.ETHSWITCH.CHARGE_THIRD_THRESHOLD) + (enteredAmount * parsedRate.ETHSWITCH.SERVICE_THIRD_THRESHOLD) + (enteredAmount * parsedRate.ETHSWITCH.BANK_CHARGE)) * parsedRate.BOA.VAT).toFixed(2); } 
                    else if (enteredAmount > parsedRate.ETHSWITCH.FIRST_THRESHOLD){ serviceCharge = (((enteredAmount * parsedRate.ETHSWITCH.CHARGE_SECOND_THRESHOLD) + (enteredAmount * parsedRate.ETHSWITCH.SERVICE_SECOND_THRESHOLD) + (enteredAmount * parsedRate.ETHSWITCH.BANK_CHARGE)) * parsedRate.BOA.VAT).toFixed(2); }
                    else { serviceCharge = (((enteredAmount * parsedRate.ETHSWITCH.CHARGE_FIRST_THRESHOLD) + (enteredAmount * parsedRate.ETHSWITCH.SERVICE_FIRST_THRESHOLD) + (enteredAmount * parsedRate.ETHSWITCH.BANK_CHARGE)) * parsedRate.BOA.VAT).toFixed(2); }
                }
            }
        }
        else if(apolloTransactionObject.transactionType === "Telebirr"){ serviceCharge = (enteredAmount > parsedRate.TELEBIRR.THRESHOLD) ? (parsedRate.TELEBIRR.CHARGE_ABOVE_THRESHOLD * parsedRate.BOA.VAT).toFixed(2) : (parsedRate.TELEBIRR.CHARGE_BELOW_THRESHOLD * parsedRate.BOA.VAT).toFixed(2); }
        else if(apolloTransactionObject.transactionType === "MPesa Trust"){ serviceCharge = (enteredAmount > parsedRate.MPESATRUST.THRESHOLD) ? (parsedRate.MPESATRUST.CHARGE_ABOVE_THRESHOLD * parsedRate.BOA.VAT).toFixed(2) : (parsedRate.MPESATRUST.CHARGE_BELOW_THRESHOLD * parsedRate.BOA.VAT).toFixed(2); }
        else{ serviceCharge = 0.00; } 
        self.view.lblServiceCharge.text = kony.i18n.getLocalizedString("cs.apollo.ServiceCharge") + " (" + kony.i18n.getLocalizedString("cs.apollo.LocalCurrency") + " " + serviceCharge + ")";
        self.enableContinueButton();
    },

    // [Trixon] Handles balance visibility
    showBalance : function(){
        if(self.view.imgMask.src === "apolloshow.png"){
            self.view.lblAvailableBalance.text = kony.i18n.getLocalizedString("cs.apollo.LocalCurrency") + " " + availableBalance;
            self.view.imgMask.src = "apollohide.png";
        }else{
            self.view.lblAvailableBalance.text = kony.i18n.getLocalizedString("cs.apollo.LocalCurrency") + " ******";
            self.view.imgMask.src = "apolloshow.png";
        }
    },

    // [Trixon] Checks amount validity
    continueOnClick : function(){
        var enteredText = self.view.txtTransferAmount.text || "";
        var amountOnly = enteredText.replace(kony.i18n.getLocalizedString("cs.apollo.LocalCurrency") + " ", "").trim();
        var transferAmount = parseFloat(amountOnly);
        var totalTransferAmount = transferAmount + parseFloat(serviceCharge);
        if(totalTransferAmount <= parseFloat(custominfoInt.accountData[0].availableBalance)){
            if(transferAmount <= parsedRate.BOA.ONETIMELIMIT){
                if(transferAmount >= 1){
                    if(apolloTransactionObject.transactionType === "Within BOA"){ self.showReviewScreen(); }
                    else if(apolloTransactionObject.transactionType === "Other Bank"){
                        if(transferAmount <= parsedRate.RTGS.ONETIMELIMIT){
                            if(apolloTransactionObject.recipientBankDetail.RtgsEligiblity === "no" && transferAmount > parsedRate.ETHSWITCH.ONETIMELIMIT){ self.bindGenericError(kony.i18n.getLocalizedString("cs.apollo.OneTimeLimit")); }
                            else{
                                if(apolloTransactionObject.transactionSubtype === "RTGS" || transferAmount > parsedRate.ETHSWITCH.ONETIMELIMIT){ self.animatePopupFlex(); }
                                else{
                                    apolloTransactionObject.serviceCharge = serviceCharge;
                                    self.showReviewScreen();
                                }
                            }
                        } else{ self.bindGenericError(kony.i18n.getLocalizedString("cs.apollo.OneTimeLimit")); }
                    }
                    else if(apolloTransactionObject.transactionType === "Telebirr"){
                        if(transferAmount <= parsedRate.TELEBIRR.ONETIMELIMIT){
                            apolloTransactionObject.serviceCharge = serviceCharge;
                            self.showReviewScreen();
                        }else{ self.bindGenericError(kony.i18n.getLocalizedString("cs.apollo.OneTimeLimit")); }
                    }
                    else if(apolloTransactionObject.transactionType === "ATM Withdrawal"){
                        if(transferAmount%100 === 0){
                            if(transferAmount <= parsedRate.ATM.ONETIMELIMIT){ self.showReviewScreen(); }
                            else{ self.bindGenericError(kony.i18n.getLocalizedString("cs.apollo.OneTimeLimit")); }
                        }else{ self.bindGenericError(kony.i18n.getLocalizedString("cs.apollo.MultipleOfHundred")); }
                    }
                    else if(apolloTransactionObject.transactionType === "Awach"){ self.showReviewScreen(); }
                    else if(apolloTransactionObject.transactionType === "MPesa Trust"){
                        apolloTransactionObject.serviceCharge = serviceCharge;
                        self.showReviewScreen();
                    }
                    else if(apolloTransactionObject.transactionType === "QR Payment"){ self.animatePopupFlex(); }
                }else{ self.bindGenericError(kony.i18n.getLocalizedString("cs.apollo.OneBirrError")); }
            }else { self.bindGenericError(kony.i18n.getLocalizedString("cs.apollo.DailyLimitError")); }
        }else { self.bindGenericError(kony.i18n.getLocalizedString("cs.apollo.InsufficientBalance")); }
    },

    // [Trixon] Display/Hide Popup flex 
    animatePopupFlex : function(){
        var endBottom = (self.view.flxSlider.bottom === "-500dp") ? "0dp": "-500dp";
        if(endBottom === "0dp"){
            self.view.flxTipDetail.setVisibility(false);
            self.view.lblPromptText.setVisibility(false);
            self.view.flxButtonContainer.setVisibility(true);
            self.view.lblConfirmOtherBank.text = (apolloTransactionObject.transactionType === "Other Bank") ? kony.i18n.getLocalizedString("cs.apollo.AuthorizationMessage") : kony.i18n.getLocalizedString("cs.apollo.DoYouWantToTip");
            self.view.lblConfirmOtherBank.setVisibility(true);
            self.view.flxCustomPopups.setVisibility(true);
        }
        var animDefinition = {"0": {"bottom": self.view.flxSlider.bottom, "stepConfig": {"timingFunction": kony.anim.EASE}}, "100": {"bottom": endBottom}};
        animDef = kony.ui.createAnimation(animDefinition);
        var config = {"duration": 0.4, "iterationCount": 1, "delay": 0, "fillMode": kony.anim.FILL_MODE_FORWARDS};
        self.view.flxSlider.animate(animDef, config, {"animationEnd": function () { self.animationEndCallback(); }});
    }, 

    // [Trixon] Adjust form view on animation end
    animationEndCallback : function(){
        if(self.view.flxSlider.bottom === "-500dp"){
            self.view.flxCustomPopups.setVisibility(false);
            self.view.flxTipDetail.setVisibility(false);
            self.view.flxButtonContainer.setVisibility(false);
            self.view.lblConfirmOtherBank.setVisibility(false);
            self.view.txtTipAccount.text = self.view.txtTipAmount.text = "";
        }
    },

    declineOnClick : function(){
        if(apolloTransactionObject.transactionType === "Other Bank"){ self.animatePopupFlex(); }
        else{
            apolloTransactionObject.transactionSubtype = "without Tip"; 
            self.showReviewScreen(); 
            self.animatePopupFlex();
        }
    }, 

    confirmOnClick : function(){
        if(apolloTransactionObject.transactionType === "Other Bank"){
            apolloTransactionObject.serviceCharge = serviceCharge;
            self.showReviewScreen();
            self.animatePopupFlex();
        }else{
            self.view.txtTipAccount.text = self.view.txtTipAmount.text = "";
            self.view.flxButtonContainer.setVisibility(false);
            self.view.lblPromptText.text = kony.i18n.getLocalizedString("cs.apollo.Tip");
            self.view.lblConfirmOtherBank.setVisibility(false);
            self.view.lblPromptText.setVisibility(true);
            self.view.flxTipDetail.setVisibility(true);
            self.enableContinueButton();
        }
    }, 

    // [Trixon] Check Tip amount validity and proceed transaction flow
    checkTipValidity : function(){
        var paymentAmount = (self.view.txtTransferAmount.text).replace(kony.i18n.getLocalizedString("cs.apollo.LocalCurrency") + " ", "").trim();
        paymentAmount = parseFloat(paymentAmount);
        var tipAmount = self.view.txtTipAmount.text || "";
        tipAmount = tipAmount.replace(kony.i18n.getLocalizedString("cs.apollo.LocalCurrency") + " ", "").trim();
        tipAmount = parseFloat(tipAmount);
        totalTransactionAmount = paymentAmount + tipAmount;
        if(totalTransactionAmount <= parseFloat(custominfoInt.accountData[0].availableBalance)){
            if(totalTransactionAmount <= parsedRate.BOA.ONETIMELIMIT){
                if(tipAmount >= 1){ 
                    apolloTransactionObject.tipAccount = self.view.txtTipAccount.text;
                    apolloTransactionObject.tipAmount = tipAmount;
                    apolloTransactionObject.transactionSubtype = "with Tip";
                    navManager.setCustomInfo("apolloTransactionObject", apolloTransactionObject);
                    applicationManager.getPresentationUtility().showLoadingScreen();
                    recipientMod.presentationController.customApolloEnquiry(); 
                }else{ self.bindGenericError(kony.i18n.getLocalizedString("cs.apollo.OneBirrError")); }
            }else { self.bindGenericError(kony.i18n.getLocalizedString("cs.apollo.DailyLimitError")); }
        }else { self.bindGenericError(kony.i18n.getLocalizedString("cs.apollo.InsufficientForTip")); }
    }, 

    // [Trixon] Initiate QR Payment with the details added
    initiateTipPayment : function(tipReceiverName){
        applicationManager.getPresentationUtility().dismissLoadingScreen();
        apolloTransactionObject = navManager.getCustomInfo("apolloTransactionObject");
        apolloTransactionObject.tipReceiverName = tipReceiverName;
        self.showReviewScreen();
        self.animatePopupFlex();
    },

    // [Trixon] Initiates transaction authentication component
    showReviewScreen : function(){
        var enteredText = self.view.txtTransferAmount.text || "";
        var amountOnly = enteredText.replace(kony.i18n.getLocalizedString("cs.apollo.LocalCurrency") + " ", "").trim();
        var transferAmount = parseFloat(amountOnly);
        apolloTransactionObject.senderAccount = senderAccount;
        apolloTransactionObject.senderName = senderName;
        apolloTransactionObject.recipientName = self.view.lblReceiverName.text;
        apolloTransactionObject.transactionAmount = transferAmount.toFixed(2);
        navManager.setCustomInfo("apolloTransactionObject", apolloTransactionObject);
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