define({ 

    /* -------------------------   [Trixon] Start   -------------------------- */
    formInit : function(){ applicationManager.getPresentationFormUtility().initCommonActions(this, "YES", applicationManager.getNavigationManager().getCurrentForm()); },

    // [Trixon] Global declaration for commonly used resources {Business Managers, Presentation Modules, Scope declaration}
    formPreshow : function(){
        self = this;    
        navManager = applicationManager.getNavigationManager(); 
        userManager = applicationManager.getUserPreferencesManager(); 
        formatUtil = applicationManager.getFormatUtilManager();
        recipientMod = kony.mvc.MDAApplication.getSharedInstance().getModuleManager().getModule({ "moduleName": "RecipientUIModule", "appName": "TransfersMA" });
        self.setFormInitialState();
        self.initActions();
        applicationManager.getPresentationUtility().dismissLoadingScreen();
    },

    // [Trixon] Render initial form view
    setFormInitialState : function(){
        self.view.flxPopup.setVisibility(false);
        self.view.barcodeqrscanner.setVisibility(true);
        self.view.flxReceipt.setVisibility(false);
        self.view.flxVerification.setVisibility(false);
    },

    // [Trixon] Action assignment for form widgets
    initActions : function(){  
        self.view.onDeviceBack = self.view.flxClose.onClick = self.navigateBack;
        self.view.barcodeqrscanner.afterScan = self.onQRScan.bind(self);
        self.view.barcodeqrscanner.errorCallback = self.bindGenericError.bind(self);   
    },

    // [Trixon] Invoked when a QR is scanned
    onQRScan: function (result) {
        try{
            // [Trixon] Decrypt QR Data
            var cryptoKey = kony.crypto.createPBKDF2Key("SHA1", "vLLbLsmCcs6Pd1TAlpp79f9rLL4Fy3u3", "salt", 10000, 256);
            var cryptObj = {padding: "pkcs5", mode: "cbc"};
            if (kony.os.deviceInfo().name === "iPhone") { cryptObj = {padding: "pkcs7", mode: "cbc"}; }
            var rawData = kony.convertToRawBytes(result);
            var plainData = kony.crypto.decrypt("aes", cryptoKey, rawData, cryptObj);
            var parsedData = plainData.toString();
            parsedData = parsedData.split(" ");

            // [Trixon] Handle flow {Verify Receipt, QR Payment}
            if(parsedData[0] === "R"){ 
                if(userManager.isUserLoggedin()===true){ 
                    navManager.navigateTo({ "appName": "HomepageMA", "friendlyName": "AccountsUIModule/frmUnifiedDashboard" });
                    var controller = applicationManager.getPresentationUtility().getController(kony.application.getCurrentForm().id, true);
                    controller.bindGenericError(kony.i18n.getLocalizedString("cs.apollo.VerifyFromLoginError"));
                }else{ 
                    self.view.barcodeqrscanner.setVisibility(false);
                    self.view.flxReceipt.setVisibility(false);
                    self.view.flxVerification.setVisibility(true);
                    self.view.lblVerifying.setVisibility(true);
                    self.view.imgVerifying.setVisibility(true);
                    self.view.flxAcknowledgement.setVisibility(false);
                    recipientMod.presentationController.verifyReceipt(parsedData[1]);
                }  
            }else if(parsedData[0] === "M"){ 
                if(userManager.isUserLoggedin() === true){ self.initiateMerchantPayment(parsedData); }
                else{ 
                    navManager.navigateTo({ "appName": "AuthenticationMA", "friendlyName": "AuthUIModule/frmLogin" });
                    var controller = applicationManager.getPresentationUtility().getController("frmLogin", true);
                    controller.bindGenericError(kony.i18n.getLocalizedString("cs.apollo.PayFromHomeQR"));
                } 
            }else{ 
                self.bindGenericError(kony.i18n.getLocalizedString("cs.apollo.QRNotValid"));
                self.view.barcodeqrscanner.resumeScan();
            }
        }catch (err) { 
            self.view.barcodeqrscanner.resumeScan();
            self.bindGenericError(kony.i18n.getLocalizedString("cs.apollo.QRNotValid")); 
        }
    },

    // [Trixon] Initiate QR Payment flow
    initiateMerchantPayment: function(qrData) {
        var accountInfo = navManager.getCustomInfo("frmDashboard");
        var alternateAccount =(userManager.userObj[0].ContactNumbers[0].phoneNumber).slice(-9);
        if(qrData[1] === accountInfo.accountData[0].accountID || qrData[1] === alternateAccount ||qrData[1] === ("0"+alternateAccount)){ self.bindGenericError(kony.i18n.getLocalizedString("cs.apollo.SameAccountError")); }
        else{ 
            var apolloTransactionObject = {"category": "Transfer", "transactionType": "QR Payment", "typeDescription" : kony.i18n.getLocalizedString("cs.apollo.QRPay"),"recipientAccount":qrData[1], "transactionAmount": (qrData[2])? qrData[2]: "", "transactionSubtype": "Without Tip", "frequency": "Once"};
            navManager.setCustomInfo("apolloTransactionObject", apolloTransactionObject);
            recipientMod.presentationController.customApolloEnquiry(); 
        } 
    },

    // [Trixion] Construct Transaction Receipt and Display
    displayReceipt: function(transactionData) {
        var narrativeDetails = (transactionData[0].narrative).split(" ");
        var segData = [ // Common Segment Data
            {"lblAttribute": kony.i18n.getLocalizedString("cs.apollo.SourceAccount"), "lblValue": transactionData[0].debitAccountId},
            {"lblAttribute": kony.i18n.getLocalizedString("cs.apollo.SourceAccountName"), "lblValue": transactionData[0].debitAccountName},
            {"lblAttribute": kony.i18n.getLocalizedString("cs.apollo.Amount"), "lblValue": kony.i18n.getLocalizedString("cs.apollo.LocalCurrency") + " " + formatUtil.formatAmount(parseFloat(transactionData[0].amount).toFixed(2)) }
        ];

        // Within BOA, Other Bank(EthSwitch) NB: RTGS FT details are not found
        if((transactionData[0].paymentOrderProductId === "AC" || transactionData[0].paymentOrderProductId === "ACEO") && transactionData[0].narrative === ""){
            segData.push(
                {"lblAttribute": kony.i18n.getLocalizedString("cs.apollo.ReceiverAccount"), "lblValue": transactionData[0].creditAccountId},
                {"lblAttribute": kony.i18n.getLocalizedString("cs.apollo.ReceiverAccountName"), "lblValue": transactionData[0].creditAccountName},
                {"lblAttribute": kony.i18n.getLocalizedString("cs.apollo.TransactionType"), "lblValue": (transactionData[0].paymentOrderProductId === "AC") ? kony.i18n.getLocalizedString("cs.apollo.WithinBoA") : "Other Bank"},
            );
        }
        // Telebirr, MPesa
        else if(narrativeDetails[0] === "TELEBIR" || narrativeDetails[0] === "MPESA"){
            segData.push(
                {"lblAttribute": kony.i18n.getLocalizedString("cs.apollo.ReceiverAccount"), "lblValue": "+251" + narrativeDetails[1]},
                {"lblAttribute": kony.i18n.getLocalizedString("cs.apollo.ReceiverAccountName"), "lblValue": narrativeDetails[2] + " " + narrativeDetails[3]},
                {"lblAttribute": kony.i18n.getLocalizedString("cs.apollo.TransactionType"), "lblValue": (narrativeDetails[0] === "TELEBIR") ? kony.i18n.getLocalizedString("cs.apollo.Telebirr") : kony.i18n.getLocalizedString("cs.apollo.MPesa")},
            );
        }
        // ATM Withdrawal
        else if(narrativeDetails[0] === "ATM"){
            segData.push(
                {"lblAttribute": kony.i18n.getLocalizedString("cs.apollo.ReceiverAccount"), "lblValue": "+251" + narrativeDetails[1]},
                {"lblAttribute": kony.i18n.getLocalizedString("cs.apollo.ReceiverAccountName"), "lblValue": transactionData[0].debitAccountName},
                {"lblAttribute": kony.i18n.getLocalizedString("cs.apollo.TransactionType"), "lblValue": kony.i18n.getLocalizedString("cs.apollo.ATMWithdrawal")},
            );
        }
        // Awach, MPesa Trust
        else if(narrativeDetails[0] === "AWACH" || narrativeDetails[0] === "MPESAT"){
            segData.push(
                {"lblAttribute": kony.i18n.getLocalizedString("cs.apollo.ReceiverAccount"), "lblValue": narrativeDetails[1]},
                {"lblAttribute": kony.i18n.getLocalizedString("cs.apollo.ReceiverAccountName"), "lblValue": narrativeDetails[2] + " " + narrativeDetails[3]},
                {"lblAttribute": kony.i18n.getLocalizedString("cs.apollo.TransactionType"), "lblValue": (narrativeDetails[0] === "AWACH") ? kony.i18n.getLocalizedString("cs.apollo.Awach") : kony.i18n.getLocalizedString("cs.apollo.MPesaTrust")},
            );
        }
        // EthioTel Topup & Package, Safaricom Topup
        else if(narrativeDetails[0] === "ETHTEL" || narrativeDetails[0] === "SAFA"){
            segData.push(
                {"lblAttribute": kony.i18n.getLocalizedString("cs.apollo.MobileNumber"), "lblValue": "+" + narrativeDetails[1]},
                {"lblAttribute": kony.i18n.getLocalizedString("cs.apollo.TransactionType"), "lblValue": (narrativeDetails[0] === "ETHTEL") ? kony.i18n.getLocalizedString("cs.apollo.Ethiotelecom") : kony.i18n.getLocalizedString("cs.apollo.Safaricom")},
            );
        }
        // EthioTel Postpaid, Websprix, FHC
        else if(narrativeDetails[0] === "ETHTELP" || narrativeDetails[0] === "WEBSPRIX" || narrativeDetails[0] === "FEDHOU"){
            segData.push(
                {"lblAttribute": kony.i18n.getLocalizedString("cs.apollo.BillNumber"), "lblValue": narrativeDetails[1]},
                {"lblAttribute": kony.i18n.getLocalizedString("cs.apollo.CustomerName"), "lblValue": narrativeDetails[2] + " " + narrativeDetails[3]},
                {"lblAttribute": kony.i18n.getLocalizedString("cs.apollo.TransactionType"), "lblValue": (narrativeDetails[0] === "ETHTELP") ? kony.i18n.getLocalizedString("cs.apollo.EthiotelecomPostpaid") : (narrativeDetails[0] === "WEBSPRIX") ? kony.i18n.getLocalizedString("cs.apollo.WebsprixPayment") : kony.i18n.getLocalizedString("cs.apollo.FederalHousingCorp")},
            );
        }
        // Ethiopian Airlines, Guzogo
        else if(narrativeDetails[0] === "ETHAIR" || narrativeDetails[0] === "GUZOGO"){
            segData.push(
                {"lblAttribute": kony.i18n.getLocalizedString("cs.apollo.PassengerName"), "lblValue": narrativeDetails[2] + " " + narrativeDetails[3]},
                {"lblAttribute": kony.i18n.getLocalizedString("cs.apollo.PNR"), "lblValue": narrativeDetails[1]},
                {"lblAttribute": kony.i18n.getLocalizedString("cs.apollo.TransactionType"), "lblValue": (narrativeDetails[0] === "ETHAIR") ? kony.i18n.getLocalizedString("cs.apollo.EthiopianAirlines") : kony.i18n.getLocalizedString("cs.apollo.GuzogoPayment")},
            );
        }
        // Dstv
        else if(narrativeDetails[0] === "DSTV"){
            segData.push(
                {"lblAttribute": kony.i18n.getLocalizedString("cs.apollo.SmartCardNumber"), "lblValue": narrativeDetails[2]},
                {"lblAttribute": kony.i18n.getLocalizedString("cs.apollo.CustomerName"), "lblValue": narrativeDetails[3] + " " + narrativeDetails[4]},
                {"lblAttribute": kony.i18n.getLocalizedString("cs.apollo.BillType"), "lblValue": (narrativeDetails[1] === "1") ? "Existing Package" : (narrativeDetails[1] === "13") ? "Box Office" : "Change Package"},
                {"lblAttribute": kony.i18n.getLocalizedString("cs.apollo.TransactionType"), "lblValue": kony.i18n.getLocalizedString("cs.apollo.Dstv")},
            );
        }
        // School Fee
        else if(narrativeDetails[0] === "SCHFEE"){
            segData.push(
                {"lblAttribute": kony.i18n.getLocalizedString("cs.apollo.StudentID"), "lblValue": narrativeDetails[1]},
                {"lblAttribute": kony.i18n.getLocalizedString("cs.apollo.StudentName"), "lblValue": narrativeDetails[2] + " " + narrativeDetails[3]},
                {"lblAttribute": kony.i18n.getLocalizedString("cs.apollo.PaymentPeriod"), "lblValue": "--"},
                {"lblAttribute": kony.i18n.getLocalizedString("cs.apollo.TransactionType"), "lblValue": kony.i18n.getLocalizedString("cs.apollo.SchoolFee")},
            );
        }
        // Water Bill
        else if(narrativeDetails[0] === "WATER"){
            segData.push(
                {"lblAttribute": kony.i18n.getLocalizedString("cs.apollo.CustomerID"), "lblValue": narrativeDetails[1]},
                {"lblAttribute": kony.i18n.getLocalizedString("cs.apollo.CustomerName"), "lblValue": narrativeDetails[2] + " " + narrativeDetails[3]},
                {"lblAttribute": kony.i18n.getLocalizedString("cs.apollo.City"), "lblValue": "--"},
                {"lblAttribute": kony.i18n.getLocalizedString("cs.apollo.TransactionType"), "lblValue": kony.i18n.getLocalizedString("cs.apollo.WaterBill")},
            );
        }
        // Traffic and Parking
        else if(narrativeDetails[0] === "TRAFFIC"){
            segData.push(
                {"lblAttribute": kony.i18n.getLocalizedString("cs.apollo.PlateNumber"), "lblValue": narrativeDetails[2]},
                {"lblAttribute": kony.i18n.getLocalizedString("cs.apollo.BillNumber"), "lblValue": narrativeDetails[1]},
                {"lblAttribute": kony.i18n.getLocalizedString("cs.apollo.TransactionType"), "lblValue": kony.i18n.getLocalizedString("cs.apollo.TrafficPenaltyPayment")},
            );
        }
        segData.push( // Common Segment Data
            {"lblAttribute": kony.i18n.getLocalizedString("cs.apollo.TransactionReference"), "lblValue": transactionData[0].paymentOrderId},
            {"lblAttribute": kony.i18n.getLocalizedString("cs.apollo.TransactionDate"), "lblValue": (transactionData[0].executionDate).replaceAll("-", "/")},
        );

        if(transactionData[0].paymentOrderProductId === "ACEO" && transactionData[0].narrative === ""){ segData.push({"lblAttribute": kony.i18n.getLocalizedString("cs.apollo.BankName"), "lblValue": "--"}); }
        
        // [Trixon] Set Data to Segment
        self.view.segTransactionDetail.setData(segData);

        // [Trixon] Display receipt
        self.view.barcodeqrscanner.setVisibility(false);
        self.view.flxVerification.setVisibility(true);
        self.view.lblVerifying.setVisibility(false);
        self.view.imgVerifying.setVisibility(false);
        self.view.flxReceipt.setVisibility(true);
        self.view.flxAcknowledgement.setVisibility(true);
    },

    navigateBack : function(){
        if(userManager.isUserLoggedin()===true){ 
            if(navManager.getCustomInfo("apolloQRInitiator") === "Transaction QR"){ navManager.navigateTo({ "appName": "HomepageMA", "friendlyName": "AccountsUIModule/frmUnifiedDashboard" }); }
            else if(navManager.getCustomInfo("apolloQRInitiator") === "Seregela QR"){ navManager.navigateTo({ "appName": "BillPayMA", "friendlyName": "BillPaymentUIModule/frmBillNumber" }); }
            else if(navManager.getCustomInfo("apolloQRInitiator") === "Seregela Loan QR"){ navManager.navigateTo({ "appName": "BillPayMA", "friendlyName": "LoanPayUIModule/frmLoanAmountSeregela" }); }
        }else{ navManager.navigateTo({ "appName": "AuthenticationMA", "friendlyName": "AuthUIModule/frmLogin" }); }
    },

    // [Trixon] Dismiss loading screen after full screen load and log the current form for test and debug purpose
    formPostshow : function(){
        applicationManager.getPresentationFormUtility().logFormName(navManager.getCurrentForm());
        applicationManager.getPresentationUtility().dismissLoadingScreen();
    },

    // [Trixon] Display error toast
    bindGenericError: function(msg) {
        applicationManager.getPresentationUtility().dismissLoadingScreen();
        applicationManager.getDataProcessorUtility().showToastMessageError(self, msg);
    },

    /* -------------------------   [Trixon] End   -------------------------- */

 });