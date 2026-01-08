define(['CommonUtilities'],function(CommonUtilities){ 
  return{
  init: function () {
    var scope=this;
    var navManager = applicationManager.getNavigationManager();
    var currentForm = navManager.getCurrentForm();
    this.directModPresentationController = applicationManager.getModulesPresentationController({"moduleName" : "ManageActivitiesUIModule", "appName" : "TransfersMA"});
    applicationManager.getPresentationFormUtility().initCommonActions(this, "CALLBACK", currentForm, scope.navigateCustomBack);
  },
  preShow: function () {
    if (kony.os.deviceInfo().name === "iPhone") {
      this.view.flxHeader.isVisible = false;
    }
    else {
      this.view.flxHeader.isVisible = true;
    }
    this.view.flxSearchAccounts.isVisible = false;
    this.view.TransfersListMobileNative.isVisible = true;
    let userPreferencesManager = applicationManager.getUserPreferencesManager();
    if (userPreferencesManager.isSingleCustomerProfile) {
      this.view.flxSearchandFilters.isVisible = true;
      this.view.flxAdvanceSearch.isVisible = false;
      this.view.flxFilterWrap.isVisible = false;
      if (kony.os.deviceInfo().name === "iPhone") {
        this.view.flxTransfersList.top = "132dp"; 
      }
      else {
        this.view.flxTransfersList.top = "188dp";
      }
    } else {
      this.view.flxSearchandFilters.isVisible = false;
      this.view.flxAdvanceSearch.isVisible = true;
      this.view.flxFilterWrap.isVisible = true;
      if (kony.os.deviceInfo().name === "iPhone") {
        this.view.flxTransfersList.top = "182dp"; 
      }
      else {
        this.view.flxTransfersList.top = "238dp"; 
      }
    }
    if (this.view.lblViewByValue.text === kony.i18n.getLocalizedString("i18n.approvals.account")) {
      let selectedAccountName = this.directModPresentationController.getSelectedAccountName();
      if (kony.sdk.isNullOrUndefined(selectedAccountName.text)) {
        this.view.flxSearchAccounts.isVisible = true;
        this.view.flxAdvanceSearch.isVisible = false;
        this.view.TransfersListMobileNative.isVisible = false;
        this.view.lblCustomerValue.skin = "sknMMLeftLabels";
        this.view.flxTransfersList.skin = "ICsknFlxffffff";
        if (kony.os.deviceInfo().name === "iPhone") {
          this.view.flxTransfersList.top = "82dp";
          this.view.flxSearchAccounts.top = "70dp"; //Search account info flex top
        }
        else {
          this.view.flxTransfersList.top = "158dp";
          this.view.flxSearchAccounts.top = "20dp"; //Search account info flex top
        }
        this.view.flxViewBy.width = kony.i18n.getCurrentLocale() === "ar_AE" ? "65dp" : "24%";
      }
    } else {
      this.view.flxViewBy.width = kony.i18n.getCurrentLocale() === "ar_AE" ? "50dp" : "24%";
    }
    this.initActions();
    this.view.flxAdvanceSearchIcon.onClick = this.navigateToAdvanceSearch.bind(this); //On Advance Search Onclick
    this.view.flxClearWrap.onClick = this.clearSearchData.bind(this); //OnClick of Clear Search
    var navManager = applicationManager.getNavigationManager();
    if (navManager.getCustomInfo("frmTransferActivitiesDirectDebitsEurope")) {
      var response = navManager.getCustomInfo("frmTransferActivitiesDirectDebitsEurope").DELETE;
      this.showToastMessage(response);
      navManager.setCustomInfo("frmTransferActivitiesDirectDebitsEurope", null);
    }
    var currentForm = navManager.getCurrentForm();
    applicationManager.getPresentationFormUtility().logFormName(currentForm);
    applicationManager.getPresentationUtility().dismissLoadingScreen();
  },

      /**
	 * checks if data is empty, null or undefined
	 * @param {*} data
	 * @returns boolean
	*/
	isEmptyNullUndefined: function (data) {
		if (data === null || data === undefined || data === "") {
			return true;
		}
		if (typeof data === "object") {
			if (Object.keys(data).length > 0) {
				return false;
			}
			return true;
		}
		return false;
	},

  /**
  Setting the search data count
  */
  setSearchDataCount: function(){
    if (this.directModPresentationController === undefined) {
      this.directModPresentationController = applicationManager.getModulesPresentationController({"moduleName" : "ManageActivitiesUIModule", "appName" : "TransfersMA"});
    }
    let searchedDataCount = this.directModPresentationController.getSearchedDataCount();
    if(searchedDataCount > 0){
      this.view.lblInfoLabel.isVisible = false;
      this.view.flxClearSearch.isVisible = true;
      this.view.flxNotification.isVisible = true;
      this.view.lblNotification.text = "" + searchedDataCount;
    } else {
      this.view.lblInfoLabel.isVisible = true;
      this.view.flxClearSearch.isVisible = false;
      this.view.flxNotification.isVisible = false;
    }
  },

  /**
    OnClick of Clear, clearing the search
  */
  clearSearchData: function(tabChange){
    this.view.lblInfoLabel.isVisible = true;
    this.view.flxClearSearch.isVisible = false;
    this.view.flxNotification.isVisible = false;
    this.directModPresentationController.clearAdvSearchOptions();
    this.directModPresentationController.clearAdvSearchBtnData();
    let advSearchedData = this.directModPresentationController.getAdvSearchBtnData();
    if(advSearchedData.isSearch === false) {
      if(tabChange === "true"){ //Checking tab onClick true while navigate from transfers to transfers/debit
        advSearchedData.tabChange = "true"; // Setting as true
      } else { // If no tabclick setting the attribute to false
        advSearchedData.tabChange = "false";
      }
      advSearchedData.entryPoint = "frmTransferActivitiesDirectDebits";
      this.directModPresentationController.filterTransfersAdvSearch(advSearchedData);
    }
  },

  /**
    Navigate to advance search
  */
  navigateToAdvanceSearch: function(){
    var navManager = applicationManager.getNavigationManager();
    navManager.setEntryPoint("AdvSearch", "frmTransferActivitiesDirectDebits");
    navManager.navigateTo({"appName" : "TransfersMA", "friendlyName" : "ManageActivitiesUIModule/frmTransfersAdvanceSearch"});
  },

  showToastMessage: function(response) {
    var scope = this;
    if(response.buttonIdentifier){
      if(response.buttonIdentifier ==="Cancel1"){
      var cancel1Text =  kony.i18n.getLocalizedString('i18n.kony.common.successTitle');
      response.formattedSuccessText = cancel1Text;
      response.referenceId = response.orderId;
      response.isSuccess = true;
      this.view.CancelTransactionPopup.setContext(response);
      this.view.flxCancelPopup.setVisibility(true);
      this.view.CancelTransactionPopup.contextualActionButtonOnClick = function(btnAction){
        if(btnAction)
          scope.view.flxCancelPopup.setVisibility(false);
      };
      } 
      if(response.buttonIdentifier ==="Cancel2"){
        var cancel2Text = kony.i18n.getLocalizedString('i18n.kony.directDebit.skipNextPaymentSuccess');
        response.formattedSuccessText = cancel2Text;
        var referenceId = response.orderId;
        response.referenceId = referenceId;
        response.isSuccess = true;
        this.view.CancelTransactionPopup.setContext(response);
        this.view.flxCancelPopup.setVisibility(true);
        this.view.CancelTransactionPopup.contextualActionButtonOnClick = function(btnAction){
          if(btnAction)
            scope.view.flxCancelPopup.setVisibility(false);
        };
      }
    } else {
      var formattedText =  kony.i18n.getLocalizedString('i18n.kony.common.successTitle');
      response.formattedSuccessText = formattedText;
      response.isSuccess = true;
      this.view.CancelTransactionPopup.setContext(response);
      this.view.flxCancelPopup.setVisibility(true);
      this.view.CancelTransactionPopup.contextualActionButtonOnClick = function(btnAction){
        if(btnAction)
          scope.view.flxCancelPopup.setVisibility(false);
      };
    }
  },
  showToastMessageErr: function(err) {
    var scope = this;
    var errorObject = {};
    if (err.serverErrorRes.errorDetails) {
      errorObject.messageDetails = err.serverErrorRes.errorDetails;
    } else {
      var formattedResponse = [];
      var errMsg = {};
      errMsg.message = err.errorMessage;
      errMsg.imgIcon = " ";
      formattedResponse.push(errMsg);
      errorObject.messageDetails = JSON.stringify(formattedResponse);
    }
    var formattedText = kony.i18n.getLocalizedString('i18n.kony.common.failedTitle');
    errorObject.formattedFailedText = formattedText;
    errorObject.isSuccess = false;
    this.view.CancelTransactionPopup.setContext(errorObject);
    this.view.flxCancelPopup.setVisibility(true);
    this.view.CancelTransactionPopup.contextualActionButtonOnClick = function(btnAction){
      if(btnAction)
        scope.view.flxCancelPopup.setVisibility(false);
    };
  },
  
  initActions: function () {
    var scope = this;
    var transferModPresentationController = applicationManager.getModulesPresentationController({"moduleName" : "ManageActivitiesUIModule", "appName" : "TransfersMA"});
    var navMan = applicationManager.getNavigationManager();
    this.view.customHeader.flxBack.onClick = this.navigateCustomBack;
    this.view.flxCustomerValue.onClick = this.navigateToSearch;
    this.view.flxViewBy.onClick = function () {
      scope.navigateToViewBy("ViewBy");
    };
    this.view.BottomSheet.onDismissCallBack = this.hideViewByPopup;
    this.view.TransfersListMobileNative.onRequestStart = function() {
      applicationManager.getPresentationUtility().showLoadingScreen();
    };
    this.view.TransfersListMobileNative.onRequestEnd = function() {
      applicationManager.getPresentationUtility().dismissLoadingScreen();
    };
    this.view.TransfersListMobileNative.getTransactionsData = function() {};
    this.view.TransfersListMobileNative.onSwipeButtonClick = function(rowData) {};
    this.view.TransfersListMobileNative.onDeleteSuccess = function(response) {
      scope.showToastMessage(response);
    };
    this.view.TransfersListMobileNative.onDeleteError = function(err) {
      if (err["isServerUnreachable"]) {
        applicationManager.getPresentationUtility().dismissLoadingScreen();
        applicationManager.getPresentationInterruptHandler().showErrorMessage("postLogin", err);
      } else {
          scope.showToastMessageErr(err);
      }
    };
    this.view.TransfersListMobileNative.onRowClick = function(data) {
      navMan.setCustomInfo("frmDirectDebitsDetailsEurope", data);
      navMan.navigateTo("ManageActivitiesUIModule/frmDirectDebitsDetailsEurope");
    };
    this.view.TransfersListMobileNative.onFetchError = function(err){
      if (err["isServerUnreachable"]) {
        applicationManager.getPresentationUtility().dismissLoadingScreen();
        applicationManager.getPresentationInterruptHandler().showErrorMessage("postLogin", err);
      } else { 
        applicationManager.getDataProcessorUtility().showToastMessageError(scope, err["errorMessage"]);
      }
      applicationManager.getPresentationUtility().dismissLoadingScreen();
    };
  },

  //populate view by header and it's customer or account details
  populateViewbyDetails: function () {
    this.view.lblViewByValue.text = this.directModPresentationController.getSelectedViewBy();
    if (this.view.lblViewByValue.text === kony.i18n.getLocalizedString("kony.mb.FilterAccounts.Customer")) {
      this.view.lblCustomerValue.skin = "sknLbl424242SSP26px";
      this.view.flxTransfersList.skin = "slFboxmb";
      let selectedCustomerName = this.directModPresentationController.getSelectedCustomerName();
      if (!kony.sdk.isNullOrUndefined(selectedCustomerName)) {
        this.view.lblCustomerValue.text = selectedCustomerName;
        criteriaObject["isSearch"] = "true";
        criteriaObject["customerId"] = this.directModPresentationController.getSelectedCustomerID();
      } else {
        this.view.lblCustomerValue.text = kony.i18n.getLocalizedString("i18n.AccountsDetails.ALL");
      }
    } else if (this.view.lblViewByValue.text === kony.i18n.getLocalizedString("i18n.approvals.account")) {
      let selectedAccountName = this.directModPresentationController.getSelectedAccountName();
      if (!kony.sdk.isNullOrUndefined(selectedAccountName.text)) {
        this.view.lblCustomerValue.text = selectedAccountName.text;
        this.view.flxSearchAccounts.isVisible = false;
        this.view.flxAdvanceSearch.isVisible = true;
        this.view.TransfersListMobileNative.isVisible = true;
        this.view.lblCustomerValue.skin = "sknLbl424242SSP26px";
        this.view.flxTransfersList.skin = "slFboxmb";
        criteriaObject["isSearch"] = "true";
        criteriaObject["debitAccountId"] = this.directModPresentationController.getSelectedAccountID();
      } else {
        this.view.lblCustomerValue.text = applicationManager.getPresentationUtility().getStringFromi18n("kony.mb.CM.selectAccount");
        this.view.flxSearchAccounts.isVisible = true;
        this.view.flxAdvanceSearch.isVisible = false;
        this.view.TransfersListMobileNative.isVisible = false;
        this.view.lblCustomerValue.skin = "sknMMLeftLabels";
        this.view.flxTransfersList.skin = "ICsknFlxffffff";
        if (kony.os.deviceInfo().name === "iPhone") {
          this.view.flxTransfersList.top = "82dp";
          this.view.flxSearchAccounts.top = "70dp"; //Search account info flex top
        }
        else {
          this.view.flxTransfersList.top = "158dp";
          this.view.flxSearchAccounts.top = "20dp"; //Search account info flex top
        }
      }
    }
  },

  //Navigate to customer search form  
  navigateToSearch: function () {
    var navMan = applicationManager.getNavigationManager();
    if (this.view.lblViewByValue.text === "Customer") {
      navMan.setEntryPoint("CustomerSearch", "frmTransferActivitiesDirectDebitsEurope");
      this.directModPresentationController.commonFunctionForNavigation({ "appName": "TransfersMA", "friendlyName": "ManageActivitiesUIModule/frmBeneficiaryCustomerSearch" });
    } else if(this.view.lblViewByValue.text === "Account") {
      applicationManager.getPresentationUtility().showLoadingScreen();
      this.directModPresentationController.getFromAccountsSearchListDirectDebits(); 
    }
  },

//To open Account search bottom sheet
navigateToViewBy: function (selectedField) {
  let context = {};
  let selectedRow = this.directModPresentationController.getSelectedStatusRow(selectedField);
  context.selectedField = "ViewBy";
  context.viewBy = {
    masterData: [{
      "lblBottomSheet": kony.i18n.getLocalizedString("kony.mb.FilterAccounts.Customer"),
      "lblBottomSheetHeader": "ViewBy",
      "keyName": "Customer",
      "key": 1,
      "imgSelect": {
        "isVisible": true,
        "src": "new_tickmark.png",
      },
    }, {
      "lblBottomSheet": kony.i18n.getLocalizedString("i18n.approvals.account"),
      "lblBottomSheetHeader": "ViewBy",
      "keyName": "Account",
      "key": 2,
      "imgSelect": {
        "isVisible": false,
        "src": "transparent.png",
      },
    }], 
    headerContext: kony.i18n.getLocalizedString("kony.mb.AlertSettings.ViewBy"),
    selectedRow: selectedRow
  };
  this.view.BottomSheet.setContext(context);
  this.view.flxBottomSheet.setVisibility(true);
  this.view.BottomSheet.showPopup();
},

  /**
   * hides view by popup
   */
  hideViewByPopup: function (selectedRowItem) { 
    var navMan = applicationManager.getNavigationManager();        
    this.directModPresentationController.setSelectedStatusRow(selectedRowItem);
    this.view.flxBottomSheet.setVisibility(false); 
    if(!kony.sdk.isNullOrUndefined(selectedRowItem.lblBottomSheet)) {
      this.directModPresentationController.setSelectedViewBy(selectedRowItem);
      this.view.lblViewByValue.text = selectedRowItem.lblBottomSheet;
    }
    if (this.view.lblViewByValue.text === kony.i18n.getLocalizedString("kony.mb.FilterAccounts.Customer")) {
      this.view.lblCustomerValue.text = applicationManager.getPresentationUtility().getStringFromi18n("i18n.AccountsDetails.ALL");
      this.view.flxAdvanceSearch.isVisible = true;
      this.view.TransfersListMobileNative.isVisible = true;
      this.view.flxSearchAccounts.isVisible = false;
      this.view.lblCustomerValue.skin = "sknLbl424242SSP26px";
      this.view.flxTransfersList.skin = "slFboxmb";
      this.directModPresentationController.clearSelectedCustomer(); //Clearing Selected Customer
      this.directModPresentationController.clearSelectedAccount(); //Clearing the Selected Account
      navMan.navigateTo("ManageActivitiesUIModule/frmTransferActivitiesDirectDebitsEurope");
    } else if (this.view.lblViewByValue.text === kony.i18n.getLocalizedString("i18n.approvals.account")) {
      this.view.lblCustomerValue.text = applicationManager.getPresentationUtility().getStringFromi18n("kony.mb.CM.selectAccount");
      this.directModPresentationController.clearSelectedCustomer(); //Clearing Selected Customer
      this.directModPresentationController.clearSelectedAccount(); //Clearing the Selected Account
      this.view.flxSearchAccounts.isVisible = true;
      this.view.flxAdvanceSearch.isVisible = false;
      this.view.TransfersListMobileNative.isVisible = false;
      this.view.lblCustomerValue.skin = "sknMMLeftLabels";
      this.view.flxTransfersList.skin = "ICsknFlxffffff";
      this.view.flxViewBy.width = kony.i18n.getCurrentLocale() === "ar_AE" ? "65dp" : "24%";
      if (kony.os.deviceInfo().name === "iPhone") {
        this.view.flxTransfersList.top = "82dp";
        this.view.flxSearchAccounts.top = "45dp"; //Account dropdown info flex top
      }
      else {
        this.view.flxTransfersList.top = "158dp";
        this.view.flxSearchAccounts.top = "20dp"; //Account dropdown info flex top
      }
    }
  },

  navigateCustomBack: function () {
    var navManager = applicationManager.getNavigationManager();
    navManager.setEntryPoint("acknowledgementform", "frmTransferActivitesDirectDebitsEurope");
    var accountMod = kony.mvc.MDAApplication.getSharedInstance().getModuleManager().getModule({"appName":"HomepageMA","moduleName":"AccountsUIModule"});
    accountMod.presentationController.showDashboard();
  },

  //Updating the search deatils
  updateSearchOptions: function(navData){
    if (!this.isEmptyNullUndefined(navData.debitAccountId)) {
      this.searchedData.debitAccountId = navData.debitAccountId;
    }
    if (!this.isEmptyNullUndefined(navData.customerId) && navData.customerId != -1) {
      this.searchedData.customerId = navData.customerId;
    }
    if (!this.isEmptyNullUndefined(navData.mandateReference)) {
      this.searchedData.mandateReference = navData.mandateReference;
    }
    if (!this.isEmptyNullUndefined(navData.payeeName)) {
      this.searchedData.payeeName = navData.payeeName;
    }
    this.searchedData.isSearch = true;
  },

  onNavigate: function() {
    var navMan = applicationManager.getNavigationManager();
    criteriaObject = [];
    if (this.directModPresentationController === undefined) {
      this.directModPresentationController = applicationManager.getModulesPresentationController({"moduleName" : "ManageActivitiesUIModule", "appName" : "TransfersMA"});
    }
    this.directModPresentationController.populatePrimaryCustomer();
    this.populateViewbyDetails();
    var navMan = applicationManager.getNavigationManager();
    this.searchedData = {}; //Init the data list
    if(!kony.sdk.isNullOrUndefined(criteriaObject) && !kony.sdk.isNullOrUndefined(criteriaObject["isSearch"])){
      this.updateSearchOptions(criteriaObject);
    } else if(!kony.sdk.isNullOrUndefined(navMan.getCustomInfo("frmTransferActivitiesDirectDebitsEuropeCriteria"))){
      this.updateSearchOptions(navMan.getCustomInfo("frmTransferActivitiesDirectDebitsEuropeCriteria"));
    }

    if(navMan.getCustomInfo("directDebitSearchData")) {
      this.updateSearchOptions(navMan.getCustomInfo("directDebitSearchData"));
      this.setSearchDataCount(); //To set Search Data Count
    }

    applicationManager.getPresentationUtility().dismissLoadingScreen();
    var scope = this;
    var params = {};
    let configMgr = applicationManager.getConfigurationManager();
    params.entitlement = {};
    params.isCombinedUser = configMgr.isCombinedUser;
    params.entitlement.features = configMgr.features;
    params.entitlement.permissions = configMgr.userPermissions;
    params.criteria = this.searchedData; // passing the searched data as criteria
    this.view.tabs.setContext(params);
    var selectedTab = this.view.tabs.defaultTab;
    this.view.tabs.setSelectedTab(selectedTab);
    this.view.tabs.onError=this.onError;
    this.view.tabs.onTabClick=this.onTabClick;
    this.view.SearchAndFilter.onFilterSelect = this.setFilteredValues;
    this.view.SearchAndFilter.onSearchTextChange = this.setSearchedValues;
    this.view.SearchAndFilter.onError = this.onError;
    this.view.TransfersListMobileNative.setContext(params);
  },
  onError: function(err){
    kony.application.dismissLoadingScreen();
   kony.print(JSON.stringify(err));
  },
  onTabClick: function(tabId){
    var navMan = applicationManager.getNavigationManager();
    this.clearSearchData("true"); // clearing the adv search data on tab switch
    if(tabId == "Recurring")
     {
       navMan.navigateTo("ManageActivitiesUIModule/frmTransferActivitiesRecurringEurope");
     } else if (tabId == "Direct Debits") {
       navMan.navigateTo("ManageActivitiesUIModule/frmTransferActivitiesDirectDebitsEurope");
     } else {
       navMan.navigateTo("ManageActivitiesUIModule/frmTransferActivitiesTransfersEurope");
     }
  },
  setFilteredValues: function(params,visibility,headerHeight) {
    this.view.TransfersListMobileNative.onFilterSelect(params);
  },
  setSearchedValues: function(params) {
    this.view.TransfersListMobileNative.onSearch(params);
  },
}
});