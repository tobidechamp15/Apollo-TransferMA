define({ 
    processedBankList : [],
    /* -------------------------   [Trixon] Start   -------------------------- */
    formInit : function(){ applicationManager.getPresentationFormUtility().initCommonActions(this, "YES", applicationManager.getNavigationManager().getCurrentForm()); },

    // [Trixon] Global declaration for commonly used resources {Business Managers, Presentation Modules, Scope declaration}
    formPreshow : function(){
        self = this;    
        navManager = applicationManager.getNavigationManager(); 
        apolloTransactionObject = navManager.getCustomInfo("apolloTransactionObject");
        self.setFormInitialState();
        self.initActions();
        applicationManager.getPresentationUtility().dismissLoadingScreen();
    },

    // [Trixon] Render initial form view
    setFormInitialState : function(){
        self.view.flxPopup.setVisibility(false);
        self.view.txtSearchBox.text = "";
        self.view.imgSearch.src = "apollosearchblack.png";
        self.processBankList();
        self.view.customHeaderNew.lblScreenName.text = (apolloTransactionObject.transactionType) ? kony.i18n.getLocalizedString("cs.apollo.SendToOtherBank") : kony.i18n.getLocalizedString("cs.apollo.ScheduleOtherBank");
    },

    // [Trixon] Action assignment for form widgets
    initActions : function(){  
        self.view.customHeaderNew.flxBack.onClick = self.view.onDeviceBack = function(){ navManager.goBack(); }
        self.view.customHeaderNew.btnCancel.onClick = function(){ navManager.navigateTo({"appName" : "HomepageMA", "friendlyName" :"AccountsUIModule/frmUnifiedDashboard"}); }
        self.view.txtSearchBox.onTextChange = self.filterBanksBySearch;
    },

    // [Trixon] Process bank list from API Response: cleans the bank name, constract logo url, sort the list
    // [Trixon] Invokes method with new list to set to UI
    processBankList : function(){
        var bankList = apolloTransactionObject.otherBankList;
        processedBankList = bankList.map(function(bank) {
            var cleanName = bank.institutionName.replace(/\s+/g, "").toLowerCase();
            return { ...bank, logoUrl: "apollo" + cleanName + ".png", displayName: bank.institutionName.replace(/ S\.C\.$/, "") };
        });
        processedBankList.sort(function(a, b) { return a.displayName.localeCompare(b.displayName); });
        self.renderBankFlexGrid(processedBankList);
    },

    // [Trixon] Dynamically creates Bank Flex Grid of 3 banks per row design
    renderBankFlexGrid : function(bankDataList) {
        self.view.flxBankListContainer.removeAll();
        var columns = 3;
        for (var i = 0; i < bankDataList.length; i += columns) {
            var flxRow = new kony.ui.FlexContainer({ id: "flxRow" + i, height: "105dp", width: "100%", top:"2.4%", layoutType: kony.flex.FLOW_HORIZONTAL, skin: "slFbox" }, {}, {});
            for (var j = 0; j < columns; j++) {
                var index = i + j;
                if (index >= bankDataList.length) break;
                let bank = bankDataList[index];
                var flxBank = new kony.ui.FlexContainer({ id: "flxBank" + index, width: "29%", height: "100%", left: "3.3%", layoutType: kony.flex.FREE_FORM, skin: "apolloBanksWhiteCards" }, {}, {});
                var imgLogo = new kony.ui.Image2({ id: "imgLogo" + index, src: bank.logoUrl, centerX: "50%", centerY: "50%", height: "60dp", width: "75%" }, {}, {});
                imgLogo.onError = function(){ this.src = "apollodefaultbank.png"; };
                flxBank.add(imgLogo);
                flxBank.bankData = bank;
                flxBank.onClick = function(widget) { self.onBankSelection(bank); };
                flxRow.add(flxBank);
            }
            self.view.flxBankListContainer.add(flxRow);
        }
        self.view.flxBankListContainer.forceLayout();
    },

    // [Trixon] Filter bank using keyword from search textbox
    filterBanksBySearch : function(){
        var text = self.view.txtSearchBox.text;
        if(text.length === 0){ self.view.imgSearch.src = "apollosearchblack.png"; } else{ self.view.imgSearch.src = "apollosearch.png"; }
        var lower = text.toLowerCase();
        var filtered = processedBankList.filter(function(bank) {  return bank.displayName.toLowerCase().includes(lower); });
        self.renderBankFlexGrid(filtered);
    },

    // [Trixon] Handle bank detail capture and navigation to next screen on bank selection
    onBankSelection : function(selectedBank)
    {
        if(apolloTransactionObject.transactionType){
            apolloTransactionObject.recipientBankDetail = selectedBank;
            apolloTransactionObject.transactionSubtype = (!kony.sdk.isNullOrUndefined(selectedBank.EtswitchEligiblity) && selectedBank.EtswitchEligiblity === "yes") ? "EthSwitch" : "RTGS";
            navManager.setCustomInfo("apolloTransactionObject", apolloTransactionObject);
            navManager.navigateTo({"appName" : "TransfersMA", "friendlyName" :"MoneyMovementUIModule/frmTransferToAccount"});
        }else{
            apolloPaymentObject = navManager.getCustomInfo("apolloPaymentObject");
            apolloPaymentObject.recipientBankDetail = selectedBank;
            apolloPaymentObject.paymentSubtype = (!kony.sdk.isNullOrUndefined(selectedBank.EtswitchEligiblity) && selectedBank.EtswitchEligiblity === "yes") ? "EthSwitch" : "RTGS";
            navManager.setCustomInfo("apolloPaymentObject", apolloPaymentObject);
            navManager.navigateTo({"appName" : "BillPayMA", "friendlyName" :"BillPaymentUIModule/frmSchedulePayment"});
        }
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