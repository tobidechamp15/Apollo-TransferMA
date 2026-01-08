define(['./UnifiedTransferStore', './UnifiedTransferBusinessController', 'DataValidationFramework/DataValidationHandler','CommonUtilities','OLBConstants'], function (UnifiedTransferStore, BusinessController, DataValidationHandler,CommonUtilities,OLBConstants) {

  return {
    constructor: function (baseConfig, layoutConfig, pspConfig) {
      this._serviceParameters = {};
      this._dataFormatting = {};
      this._dataMapping = {};
      this._breakpoints = {};
      this._conditionalMappingKey = {};
      this._conditionalMapping = {};
      this.businessController = new BusinessController();
      this.dataValidationHandler = new DataValidationHandler();
      this.store = UnifiedTransferStore;
      this.businessController.store = this.store;
      this.collectionObj = UnifiedTransferStore.getState();
      this.documentCount = 0;
      this.filesToBeUploaded = [];
      this.uploadedAttachments = [];
      this.base64Content = [];
      this.attachments = [];
      this.FromRecords = [];
      this.groupedFromRecords = [];
      this.ToRecords = [];
      this.groupedToRecords = [];
      this.FromSearchApplied = false;
      this.ToSearchApplied = false;
      this.allPayeesServiceCallFlag = false;
      this.purposeCodesUpdated = false;
      this.bankCountriesUpdated = false;
      this.clearingIdentifierCodesUpdated = false;
      this.searchBCCUpdated = false;
      this.isLoanAccountSelected = false;
      this.orgSchemeCodes = false;
      this.privateSchemeCodes = false;
      this.creditorRefCodesUpdated = false;
      this.groupIdentifier = {
        "internal": {
          "identifier": "accountType"
        },
        "segregation": {
          "Checking": "Checking Account",
          "CreditCard": "Credit Card Account",
          "Deposit": "Deposit Account",
          "Loan": "Loan Account",
          "Savings": "Saving Account",
          "default": "All Payees",
          "Favourite": "Favourite Account",
          "RecentlyUsed": "Recently Used" // Addition of Recently Used section in the segregation
        }
      };
      this.isNewAccountNumberValid = true;
      this.isSwiftValid = true;
      this.serviceCurrency = ""
      this.transferFlow1 = "";
      this.transferFlow2 = "";
      this.bankDateObj = {};
      this.fromKeyFromCall = false;
      this.fromKeyToCall = false;
      this.rowId = null;
      this.srcWidget = null;
      this.sectionId = null;
      this.labelSkin = "ICSknLblSSP72727215px";
      this.valueSkin = "ICSknLbl42424215PX";
      this.enabledRadioSkin = "ICSknLblRadioBtnSelectedFontIcon003e7520px";
      this.disabledRadioSkin = "ICSknLblRadioBtnUnelectedFontIcona0a0a020px";
      this.loanWarnings = new Set();
      this.loanErrors = new Set();

      this.CHECBOX_SELECTED = "C";
      this.CHECBOX_UNSELECTED = "D";
      this.CHECKBOX_UNSELECTED_SKIN = 'skn0273e320pxolbfonticons';
      this.CHECKBOX_SELECTED_SKIN = 'sknNewBlueCheckBoxSelected'; 
      this.CHECKBOX_SELECTED_DISABLED_SKIN = 'sknIconDisabled'; 
      this.CHECKBOX_GREY_SKIN = 'sknC0C0C020pxolbfonticons';
      this.MIN_PAY_OTHER_VALUE = parseFloat(applicationManager.getConfigurationManager().minLoanPayOtherAmount) || 1;

      this.payeeVerification="";
      this.mandatoryCountryCodesList=[];
      this.verifyPayeeConfigValueForSelectedPaymentType="";
      this.verifyPayeePaymentTypeConfigs = {
        "OPTIONAL":"optional",
        "MANDATORY":"mandatory",
        "NOT_REQUIRED":"not required",
        "NO_CONFIGURATION":"no configuration"
      }
      this.isSingleCustomerProfile = applicationManager.getUserPreferencesManager().isSingleCustomerProfile;
    },
    //Logic for getters/setters of custom properties
    initGettersSetters: function () {
      defineGetter(this, 'serviceParameters', () => {
        return this._serviceParameters;
      });
      defineSetter(this, 'serviceParameters', value => {
        this._serviceParameters = value;
      });
      defineGetter(this, 'dataMapping', () => {
        return this._dataMapping;
      });
      defineSetter(this, 'dataMapping', value => {
        this._dataMapping = value;
      });
      defineGetter(this, 'dataFormatting', () => {
        return this._dataFormatting;
      });
      defineSetter(this, 'dataFormatting', value => {
        this._dataFormatting = value;
      });
      defineGetter(this, 'breakpoints', () => {
        return this._breakpoints;
      });
      defineSetter(this, 'breakpoints', value => {
        this._breakpoints = value;
      });
      defineGetter(this, 'conditionalMappingKey', () => {
        return this._conditionalMappingKey;
      });
      defineSetter(this, 'conditionalMappingKey', value => {
        this._conditionalMappingKey = value;
      });
      defineGetter(this, 'conditionalMapping', () => {
        return this._conditionalMapping;
      });
      defineSetter(this, 'conditionalMapping', value => {
        this._conditionalMapping = value;
      });
    },
    /**
    * @api : preShow
    * Gets invoked initially before rendering of UI
    * @return : NA
    */
    preShow: function () {
      var scope = this;
      try {
        this.view.flxVerifyInfo.onKeyPress = this.onKeyPressCallback;
        this.view.flxVerifyInfoCloseIcon.onKeyPress = this.onKeyPressCallback;
        this.view.flxPayeeDetail5Dropdown.onKeyPress = this.onKeyPressCallback;
        this.view.flxPayeeDetail5List.onKeyPress = this.onKeyPressCallback;
        this.view.flxPurposeCodeDropdown.onKeyPress = this.onKeyPressCallback;
        this.view.flxPurposeCodeList.onKeyPress = this.onKeyPressCallback;
        this.view.flxNoToRecords.onKeyPress = this.onKeyPressCallback;
        this.view.flxPaymentTypeInfoPopup.onKeyPress = this.onKeyPressCallback;
        this.view.flxPaymentTypeInfoClose.onKeyPress = this.onKeyPressCallback;
        this.view.flxInfo.onKeyPress = this.onKeyPressCallback;
        this.view.flxInfoCloseIcon.onKeyPress = this.onKeyPressCallback;
        this.view.flxAmountWarn.isVisible = false;
        this.view.flxDateWarn.isVisible = false;
        this.loanErrors.clear();
        this.loanWarnings.clear();
        this.view.flxFromAccountField.setEnabled(true);
        this.view.flxToAccountField.setEnabled(true);
        this.view.flxToTextBox.skin = "ICSknFlxffffffBordere3e3e31pxRadius3px";

        this.view.flxAccountNumberField.setEnabled(true);
        this.view.tbxAccountNumber.skin = "ICSknTxtE3E3E3Border1px424242SSPRegular15px";
        this.view.tbxReEnterAccountNumber.skin = "ICSknTxtE3E3E3Border1px424242SSPRegular15px";

        this.view.flxPayeeField.setEnabled(true);
        for (i = 1; i <= 4; i++) {
          this.view["tbxPayeeDetail" + i].skin = "ICSknTxtE3E3E3Border1px424242SSPRegular15px";
        }

        this.view.flxTransferCurrency.setEnabled(true);
        this.view.flxTransferCurrencyDropdown.skin = "ICSknFlxffffffBordere3e3e31pxRadius3px";
		    this.context.transferType=== "Same Bank" ? this.view.flxTransferCurrencyDropdown.setEnabled(false): this.view.flxTransferCurrencyDropdown.setEnabled(true);
        this.view.flxFXRateField.setEnabled(true);
        this.view.tbxFXRate.skin = "ICSknTxtE3E3E3Border1px424242SSPRegular15px";

        this.view.flxPaymentMethodField.setEnabled(true);
        this.view.lblPaymentMethodOption1.skin = this.enabledRadioSkin;
        this.view.lblPaymentMethodOption2.skin = this.enabledRadioSkin;
        this.view.lblPaymentMethodOption3.skin = this.disabledRadioSkin;
        this.view.lblPaymentMethodOption4.skin = this.disabledRadioSkin;
        
        this.view.flxFrequencyField.setEnabled(true);
        this.view.flxFrequencyDropdown.skin = "ICSknFlxffffffBordere3e3e31pxRadius3px";
        this.view.flxTransferDurationDropdown.skin = "ICSknFlxffffffBordere3e3e31pxRadius3px";

        this.view.flxStartDate.setEnabled(true);
        this.view.flxCalStartDate.skin = "ICSknFlxffffffBordere3e3e31pxRadius3px";
        
        this.view.flxRecurrences.setEnabled(true);
        this.view.tbxRecurrences.skin = "ICSknTxtE3E3E3Border1px424242SSPRegular15px";

        this.view.flxFeesPaidByField.setEnabled(true); // radio button
        this.view.lblFeesPaidByOption1.skin = this.enabledRadioSkin;
        this.view.lblFeesPaidByOption2.skin = this.enabledRadioSkin;
        this.view.lblFeesPaidByOption3.skin = this.enabledRadioSkin;

        this.view.flxIntermediaryBicAndE2ERefField.setEnabled(true);
        this.view.tbxIntermediaryBic.skin = "ICSknTxtE3E3E3Border1px424242SSPRegular15px";
        this.view.tbxE2EReference.skin = "ICSknTxtE3E3E3Border1px424242SSPRegular15px";

        this.view.flxPayeeAddressField.setEnabled(true);
        this.view.flxPayeeAddressDetailIcon.skin = "ICSknFlxffffffBordere3e3e31pxRadius3px";
        for (i = 1; i <= 11; i++) {
          if (i === 6 || i === 7) continue;
          this.view["tbxAddressField" + i].skin = "ICSknTxtE3E3E3Border1px424242SSPRegular15px";
        }
        this.view.lbxAddressField6.skin = "ICSknlbxSSPR72727215px";
        this.view.lbxAddressField7.skin = "sknlbxaltoffffffB1R2";

        this.view.flxDocumentField.setEnabled(true);
        //this.view.flxAttachDocumentsIcon.skin = "ICSknFlxffffffBordere3e3e31pxRadius3px";

        //this.view.flxPayeeVerify.isVisible = false;
        this.view.flxVerifyInfo.isVisible = false;
        this.view.flxVerifyCheckbox.onClick = this.verifyCheckboxActions.bind(this);         
        this.view.flxVerifyInfoIcon.onClick = this.showInfoPopup.bind(this, this.view.flxVerifyInfo);
        this.view.flxVerifyInfoCloseIcon.onClick = this.hideInfoPopup.bind(this, this.view.flxVerifyInfo); 
        this.view.flxInfoClickable.onClick = this.showInfoPopup.bind(this, this.view.flxInfo);
        this.view.flxInfoCloseIcon.onClick = this.hideAddressInfoPopup.bind(); 
        this.view.flxInfo.setVisibility(false);      
        
        this.businessController.setProperties(this.serviceParameters, this.dataMapping, this.dataFormatting, this.breakpoints);
        this.businessController.getMetaDataForAllObjects(scope.context.transferType);
        this.view.PayeeIdentification.subscribeToTouchEnd = this.subscribeToTouchEnd;
        this.view.PayeeIdentification.updateTouchEndSubscriber = this.updateTouchEndSubscriber;
        this.view.RemittanceInformation.subscribeToTouchEnd = this.subscribeToTouchEnd;
        this.view.RemittanceInformation.updateTouchEndSubscriber = this.updateTouchEndSubscriber;
        this.view.ExtendedPartyDetails.subscribeToTouchEnd = this.subscribeToTouchEnd;
        this.view.ExtendedPartyDetails.updateTouchEndSubscriber = this.updateTouchEndSubscriber;
        this.view.PayeeIdentification.validateCallback = this.validateCallbackFromPI;
        this.view.flxPayeeIdentification.isVisible = false;
        this.view.flxRemittanceInformation.isVisible = false;
        this.view.flxExtendedPartyDetails.isVisible = false;
        this.view.calStartDate.dateFormat = applicationManager.getFormatUtilManager().getDateFormatConfigBasedonLocale(); //date format to be based on the locale.
        this.view.calEndDate.dateFormat = applicationManager.getFormatUtilManager().getDateFormatConfigBasedonLocale();
        this.initActions();
      }
      catch (err) {
        var errorObj = {
          "level": "ComponentController",
          "method": "preShow",
          "error": err
        };
        scope.onError(errorObj);
      }
    },

    getLatLong : function(){
      var scope = this;
      function success(response) {
        if (response && response.coords && response.coords.latitude && response.coords.longitude) {
          scope.businessController.storeInCollection({
            "latitude": ""+response.coords.latitude,
            "longitude": ""+response.coords.longitude,
          });
        }
      }
      function failure(error) {
        kony.print("ERROR: error in fetching the location : " + error);
      }
      try{
        var positionoptions = {
          timeout: 15000,
          requireBackgroundAccess : true
      };
        kony.location.getCurrentPosition(success, failure, positionoptions);
      }
      catch(err){
        var errorObj = {
          "level": "ComponentController",
          "method": "getLatLong",
          "error": err
        };
        scope.onError(errorObj);
      }
    },

    /**
  * @api : postShow
    * Gets invoked initially after rendering of UI
  * @return : NA
  */
    postShow: function () {
      var scope = this;
      try {
        this.businessController.invokeCustomVerbforGetAccountsAndPayees(scope.context.transferType);
        this.businessController.setController(this);
        this.businessController.invokeCustomVerbforGetBankDate();
        //this.businessController.invokeCustomVerbforGetAllCountries(); //Country data fetch from Database
        this.businessController.invokeCustomVerbforGetAllCountriesTransact(); //Country data fetch from Transact
        this.businessController.invokeCustomVerbforGetAllRegions();
        if (this.context.transferType === "Domestic Transfer" || this.context.transferType === "International Transfer") {
          this.businessController.invokeCustomVerbforPurposeCodes();
          this.businessController.invokeCustomVerbforClearingIdentifierCodes();
          if(scope.context.transferFlow !== "Modify"){
            this.businessController.invokeOrganizationSchemeCodes();
            this.businessController.invokePrivateSchemeCodes();
            this.setCreditorRefCode();
          }
        }
        this.getLatLong();
        this.initActions();
        this.performValidation();
        this.setConditionalMappingKey();
        //Show or Hide the CBPR fields based on spotlight configuration
        if (scope.context.transferFlow === "Modify"){
          this.setDefaultOtherOptionalDetails(true);
        }
        if (scope.context.transferFlow !== "Modify" && scope.context.transferFlow !== "EditModify") {
          var serviceName = ""
          switch(scope.context.transferType)
          {
            case "Same Bank":
              serviceName = "INTRA_BANK_FUND_TRANSFER_CREATE";
              break;
            case "Domestic Transfer":
              serviceName = "INTER_BANK_ACCOUNT_FUND_TRANSFER_CREATE";
              break;
            case "International Transfer":
              serviceName = "INTERNATIONAL_ACCOUNT_FUND_TRANSFER_CREATE";
              break;
          }
          this.businessController.storeInCollection({
            "frequencyType": "Once",
            "isScheduled": "0",
            "payeeType": "Existing Payee",
            "transferType": scope.context.transferType,
            "serviceName": serviceName
          });
          this.initComponentUI();
          this.setUIBasedOnTransferType();
          this.setComponentUILabelText();
          this.setComponentUITextboxPlaceholder();
          this.setComponentUIButtonTextAndTooltip();
        }
        if (scope.context.transferFlow === "Repeat" || scope.context.transferFlow === "Edit") {
          scope.prefillComponentData();
        }
        if (!isEmptyNullUndefined(this.subscribeToTouchEnd)) {
          this.subscribeToTouchEnd(
              "payeeAddressInfo",
              {
                  widget: this.view.flxInfo,
                  hideFunction : this.hideAddressInfoPopup,
                  shouldBeVisible: false
              }
          )
      }
        this.subscribeToTouchEnd("flxFromAccountSegment",{
          widget: this.view.flxFromAccountSegment,
          hideFunction : this.hideFromDropdown,
          shouldBeVisible: false
        });
        this.subscribeToTouchEnd("flxNoFromRecords",{
          widget: this.view.flxNoFromRecords,
          hideFunction : this.hideFromDropdown,
          shouldBeVisible: false
        });
        this.subscribeToTouchEnd("flxToAccountSegment",{
          widget: this.view.flxToAccountSegment,
          hideFunction : this.hideToDropdown,
          shouldBeVisible: false
        });
        this.subscribeToTouchEnd("flxNoToRecords",{
          widget: this.view.flxNoToRecords,
          hideFunction : this.hideToDropdown,
          shouldBeVisible: false
        });
        this.subscribeToTouchEnd("flxFrequencyList",{
          widget: this.view.flxFrequencyList,
          hideFunction : this.hideFrequencyDropdown,
          shouldBeVisible: false
        });
        this.subscribeToTouchEnd("flxTransferCurrencyList",{
          widget: this.view.flxTransferCurrencyList,
          hideFunction : this.hideCurrencyDropdown,
          shouldBeVisible: false
        });
        this.subscribeToTouchEnd("flxPayeeDetail5List",{
          widget: this.view.flxPayeeDetail5List,
          hideFunction : this.hidePayeeDetail5Dropdown,
          shouldBeVisible: false
        });
        this.view.lblPaymentMethodOption2.accessibilityConfig = {
          a11yARIA:{
            "tabindex":-1,
            "aria-hidden":true
          }
        }
        this.setAccessibilityValues();
      }
      catch (err) {
        var errorObj = {
          "level": "ComponentController",
          "method": "postShow",
          "error": err
        };
        scope.onError(errorObj);
      }
    },

    setDefaultPayeeVerificationConfigs: function () {
      let currentLegalEntity = applicationManager.getUserPreferencesManager().getCurrentLegalEntity();
      if (currentLegalEntity == null) {
        currentLegalEntity = applicationManager.getUserPreferencesManager().getDefaultLegalEntity();
      }
      var verifyPayeeConfig = applicationManager.getConfigurationManager().verifyPayeeConfig;
      var entityConfigForVerifyPayee = verifyPayeeConfig.Entity;
      const entityConfigKey = entityConfigForVerifyPayee.find(obj => obj.hasOwnProperty(currentLegalEntity));
      var entityConfigValue = entityConfigKey ? entityConfigKey[currentLegalEntity] : "";
      if (entityConfigValue === "Enabled") {
        let transferType;
        transferType= this.getVerifyPayeePaymentTypeConfigMap(this.context.transferType);
        if(transferType!="" && transferType != undefined && this.context.transferType != "Pay a Person"){
          let paymentTypeConfigForVerifyPayee = verifyPayeeConfig.PaymentType[transferType];
          let paymentTypeConfigValue = paymentTypeConfigForVerifyPayee.PayeeVerification;
          this.payeeVerification = paymentTypeConfigValue.toLowerCase();
          this.verifyPayeeConfigValueForSelectedPaymentType = paymentTypeConfigValue;
          try{
          switch (paymentTypeConfigValue.toLowerCase()) {
            case this.verifyPayeePaymentTypeConfigs.OPTIONAL:
              this.view.flxPayeeVerify.isVisible=true;
              this.view.flxVerifyCheckbox.setEnabled(true);
              this.view.flxVerifyCheckbox.accessibilityConfig = {
                a11yARIA: {
                  role: "checkbox",
                  "aria-labelledby":"lblVerifyPayeeTxt",
                  "aria-checked": true,
                },}
              let countryCodeConfigValue = paymentTypeConfigForVerifyPayee.CountryCodes;
              if(countryCodeConfigValue && countryCodeConfigValue.length>0)
              this.mandatoryCountryCodesList = Object.keys(countryCodeConfigValue[0]).filter(key => countryCodeConfigValue[0][key].toLowerCase() === "mandatory")
              this.view.lblVerifyCheckbox.text=this.CHECBOX_SELECTED;
              this.view.lblVerifyCheckbox.skin=this.CHECKBOX_SELECTED_SKIN;
              this.view.lblVerifyPayeeTxt.skin=this.valueSkin;
              break;
            case this.verifyPayeePaymentTypeConfigs.MANDATORY:
              this.view.flxPayeeVerify.isVisible=true;
              this.view.lblVerifyCheckbox.text=this.CHECBOX_SELECTED;
              this.view.lblVerifyPayeeTxt.skin=this.valueSkin;
              if(this.view.lblPayeeTypeOption1.text === "M"){
                this.view.flxVerifyCheckbox.setEnabled(true);
                this.view.lblVerifyCheckbox.skin=this.CHECKBOX_SELECTED_SKIN;
                this.view.flxVerifyCheckbox.accessibilityConfig = {
                  a11yARIA: {
                    role: "checkbox",
                    "aria-labelledby":"lblVerifyPayeeTxt",
                    "aria-checked": true,
                  },}
              }
              else{
                this.view.flxVerifyCheckbox.setEnabled(false);
                this.view.lblVerifyCheckbox.skin=this.CHECKBOX_SELECTED_DISABLED_SKIN;
              }
              break;
            case this.verifyPayeePaymentTypeConfigs.NOT_REQUIRED:
              // this.view.lblVerifyCheckbox.text=this.CHECBOX_UNSELECTED;
              // this.view.lblVerifyCheckbox.skin=this.CHECKBOX_GREY_SKIN;
              // this.view.flxVerifyCheckbox.setEnabled(false);
              // this.view.lblVerifyPayeeTxt.skin=this.labelSkin;
              this.view.flxPayeeVerify.isVisible=false;
              break;
            case this.verifyPayeePaymentTypeConfigs.NO_CONFIGURATION:
              this.view.flxPayeeVerify.isVisible=false;
              break;
            default:
              this.view.flxPayeeVerify.isVisible=false;
              break;
          }
        }
        catch (err) {
          var errorObj = {
            "level": "ComponentController",
            "method": "setDefaultPayeeVerificationConfigs",
            "error": err
          };
          this.onError(errorObj);
        }
      }
      else {
        this.view.flxPayeeVerify.setVisibility(false);
      }
      }
      else {
        this.view.flxPayeeVerify.setVisibility(false);
      }
    },
    getVerifyPayeePaymentTypeConfigMap:function(payeeFlow){
      switch(payeeFlow){
        case "Domestic Transfer":
          return "Domestic Transfer"
          break;
        case "International Transfer":
          return "International Transfer"
          break;
        case "Same Bank":
          return "Within Same Bank"
          break;
      }

    },

    fromAndToSegmentShiftTab: function(eventObject, eventPayload, context){ 
      if(this.view.flxFromAccountSegment.isVisible === true){
        this.view.flxFromAccountSegment.setVisibility(false);
       this.view.tbxFromAccount.accessibilityConfig = {
                a11yARIA: {
                    "aria-autocomplete": "list",
                    "aria-expanded": false,
                    "role": "combobox",
                    "aria-labelledby": "lblFromKeyDummy",
                    "aria-required": true,
                    "aria-controls": "flxFromAccountSegment"
                },
            };
        this.view.flxFromTextBox.accessibilityConfig = {
          a11yARIA: {
            tabindex: 0,
            "role":"combobox",
            "aria-expanded": "false",
            "aria-labelledby": "lblFromKeyDummy"
          }
        };
    eventPayload.preventDefault();
        this.view.flxFromTextBox.setActive(true);
        this.view.lblFromDropdown.text = "O";
      }
      if(this.view.flxToAccountSegment.isVisible === true){
        this.view.flxToAccountSegment.setVisibility(false);
        this.view.tbxToAccount.accessibilityConfig = {
          a11yARIA: {
              "aria-autocomplete": "list",
              "aria-expanded": false,
              "role": "combobox",
              "aria-labelledby": "lblToKeyDummy",
              "aria-required": true,
              "aria-controls": "flxToAccountSegment"
          },
      };
      this.view.flxToTextBox.accessibilityConfig = {
        a11yARIA: {
          tabindex: 0,
          "role":"combobox",
            "aria-expanded": "false",
            "aria-labelledby": "lblToKeyDummy"
        }
      };
    eventPayload.preventDefault();
        this.view.flxToTextBox.setActive(true);
        this.view.lblToDropdown.text = "O";
      }
    },
    setSegAccessibility: function(eventObject, eventPayload, context) {
      if (context.widgetInfo.rowTemplate === "flxAccountsDropdownList" || context.widgetInfo.rowTemplate === "flxAccountsDropdownListMobile") {
          if (this.view.flxFromAccountSegment.isVisible === true) {
            this.view.flxFromTextBox.accessibilityConfig = {
              a11yARIA: {
                tabindex: 0,
                "role":"combobox",
            "aria-expanded": "false",
            "aria-labelledby": "lblFromKeyDummy"
              }
            };
          }
          if (this.view.flxToAccountSegment.isVisible === true) {
            this.view.flxToTextBox.accessibilityConfig = {
             // "a11yLabel" : this.view["lblToRecordField1"].text +" " +"This payee is verified ",
              a11yARIA: {
                tabindex: 0,
               "role":"combobox",
            "aria-expanded": "false",
            "aria-labelledby": "lblToKeyDummy"
              }
            };
          }
          if (context.sectionIndex === context.widgetInfo.data.length - 1) {
              if (context.rowIndex === context.widgetInfo.data[context.sectionIndex][1].length - 1) {
                  if (eventPayload.keyCode === 9 && !eventPayload.shiftKey) {
                      if (this.view.flxFromAccountSegment.isVisible === true) {
                          eventPayload.preventDefault();
                          this.view.flxFromAccountSegment.setVisibility(false);
                          this.view.tbxFromAccount.setVisibility(false);
                          this.view.lblFromRecordField1.setVisibility(true);
                          this.view.flxClearFromText.setVisibility(false);
                          this.view.flxFromDropdown.setVisibility(true);
                          this.view.tbxFromAccount.accessibilityConfig = {
                              a11yARIA: {
                                  "aria-autocomplete": "list",
                                  "aria-expanded": false,
                                  "role": "combobox",
                                  "aria-labelledby": "lblFromKeyDummy",
                                  "aria-required": true,
                                  "aria-controls": "flxFromAccountSegment"
                              },
                          };
                          this.view.flxFromTextBox.setActive(true);
                          this.view.lblFromDropdown.text = "O";
                      }
                      if (this.view.flxToAccountSegment.isVisible === true) {
                          eventPayload.preventDefault();
                          this.view.flxToAccountSegment.setVisibility(false);
                          this.view.tbxToAccount.setVisibility(false);
                          this.view.lblToRecordField1.setVisibility(true); 
                          this.view.flxClearToText.setVisibility(false);
                          this.view.flxToDropdown.setVisibility(true);
                          this.view.tbxToAccount.accessibilityConfig = {
                              a11yARIA: {
                                  "aria-autocomplete": "list",
                                  "aria-expanded": false,
                                  "role": "combobox",
                                  "aria-labelledby": "lblToKeyDummy",
                                  "aria-required": true,
                                  "aria-controls": "flxToAccountSegment"
                              },
                          };
                              this.view.flxToTextBox.setActive(true);
                              this.view.lblToDropdown.text = "O";
                      }
                  }
              }
          }
      } else {
          var secIndex = context["sectionIndex"];
          var rowIndex = context["rowIndex"];
          if (eventPayload.keyCode === 27) {
              if (this.view.flxTransferCurrencyList.isVisible == true) {
                  this.hideCurrencyDropdown();
                  eventPayload.preventDefault();
                  this.view.flxTransferCurrencyDropdown.setActive(true);
              }
              if (this.view.flxFrequencyList.isVisible == true) {
                this.hideFrequencyDropdown();
                  eventPayload.preventDefault();
                  this.view.flxFrequencyDropdown.setActive(true);
              }
              if (this.view.flxTransferDurationList.isVisible == true) {
                this.toggleDropdownVisibility(this.view.flxTransferDurationDropdown, this.view.flxTransferDurationList, this.view.lblTransferDurationDropdownIcon, this.view.lblTransferDuration.id);
                  this.view.flxTransferDurationList.setVisibility(false);
                  eventPayload.preventDefault();
                  this.view.flxTransferDurationDropdown.setActive(true);
              }
          }
          if (eventPayload.keyCode == 9 && !eventPayload.shiftKey) {
              if (context.rowIndex === context.widgetInfo.data.length - 1) {
                  if (this.view.flxTransferCurrencyList.isVisible == true) {
                    this.hideCurrencyDropdown();
                      eventPayload.preventDefault();
                      this.view.flxTransferCurrencyDropdown.setActive(true);
                  }
                  if (this.view.flxFrequencyList.isVisible == true) {
                      this.hideFrequencyDropdown();
                      eventPayload.preventDefault();
                      this.view.flxFrequencyDropdown.setActive(true);
                  }
                  if (this.view.flxTransferDurationList.isVisible == true) {
                    this.toggleDropdownVisibility(this.view.flxTransferDurationDropdown, this.view.flxTransferDurationList, this.view.lblTransferDurationDropdownIcon, this.view.lblTransferDuration.id);
                      this.view.flxTransferDurationList.setVisibility(false);
                      eventPayload.preventDefault();
                      this.view.flxTransferDurationDropdown.setActive(true);
                  }
              }
          }
          if (eventPayload.keyCode == 9) {
              if (eventPayload.shiftKey) {
                  if (context.rowIndex === 0) {
                      if (this.view.flxTransferCurrencyList.isVisible == true) {
                        this.hideCurrencyDropdown();
                      }
                      if (this.view.flxFrequencyList.isVisible == true) {
                          this.hideFrequencyDropdown();
                      }
                      if (this.view.flxTransferDurationList.isVisible == true) {
                          this.toggleDropdownVisibility(this.view.flxTransferDurationDropdown, this.view.flxTransferDurationList, this.view.lblTransferDurationDropdownIcon, this.view.lblTransferDuration.id);
                          this.view.flxTransferDurationList.setVisibility(false);
                      }
                  } else if (context.rowIndex === context.widgetInfo.data.length - 1) {
                      context.widgetInfo.rowTemplate = "ResourcesMA/flxListDropdown"
                      if (this.view.flxTransferCurrencyList.isVisible == true) {
                          eventPayload.preventDefault();
                          context.widgetInfo.setActive(rowIndex - 1, secIndex, "flxListDropdown");
                      }
                      if (this.view.flxFrequencyList.isVisible == true) {
                          eventPayload.preventDefault();
                          context.widgetInfo.setActive(rowIndex - 1, secIndex, "flxListDropdown");
                      }
                      if (this.view.flxTransferDurationList.isVisible == true) {
                          eventPayload.preventDefault();
                          context.widgetInfo.setActive(rowIndex - 1, secIndex, "flxListDropdown");
                      }
                  }
              }
          }
      }
      if (eventPayload.keyCode === 27) {
        if (this.view.flxPayeeDetail5List.isVisible === true) {
          this.view.flxPayeeDetail5List.isVisible = false;
          this.view.flxPayeeDetail5Dropdown.setActive(true);
          this.view.flxPayeeDetail5Dropdown.accessibilityConfig = {
            a11yLabel: this.view.lblPayeeDetail5.text+ " "+this.view.lblSelectedPayeeDetail5.text,
            a11yARIA: {
              "aria-expanded": false,
              "role": "button",
            },
          };
          this.view.lblPayeeDetail5DropdownIcon.text = "O";
        }
      }
      if (eventPayload.keyCode === 9) {
        if(context.widgetInfo.id === "segPayeeDetail5List") {
        if (context.rowIndex == context.widgetInfo.data.length - 1) {
          this.view.flxPayeeDetail5List.isVisible = false;
          this.view.flxPayeeDetail5Dropdown.setActive(true);
          this.view.lblPayeeDetail5DropdownIcon.text = "O";
          this.view.flxPayeeDetail5Dropdown.accessibilityConfig = {
            a11yLabel: this.view.lblPayeeDetail5.text+ " "+this.view.lblSelectedPayeeDetail5.text,
            a11yARIA: {
              "aria-expanded": false,
              "role": "button",
            },
          };
          eventPayload.preventDefault();
        }
      }
        if (eventPayload.shiftKey) {
          if (context.rowIndex === 0) {
            if (this.view.flxPayeeDetail5List.isVisible === true) {
              this.view.flxPayeeDetail5List.isVisible = false;
              //this.view.flxPayeeDetail5Dropdown.setActive(true);
              this.view.lblPayeeDetail5DropdownIcon.text = "O";
              this.view.flxPayeeDetail5Dropdown.accessibilityConfig = {
                a11yLabel: this.view.lblPayeeDetail5.text+ " "+this.view.lblSelectedPayeeDetail5.text,
                a11yARIA: {
                  "aria-expanded": false,
                  "role": "button",
                },
              };
            }
          }
        }
      }
      if (eventPayload.keyCode === 27) {
        if (this.view.flxPurposeCodeList.isVisible === true) {
          this.view.flxPurposeCodeList.isVisible = false;
          this.view.flxPurposeCodeDropdown.setActive(true);
          this.view.lblPurposeCodeDropdownIcon.text = "O";
          this.view.flxPurposeCodeDropdown.accessibilityConfig = {
            a11yLabel: this.view.lblPurposeCode.text+ " "+this.view.lblSelectedPurposeCode.text,
            a11yARIA: {
              "aria-expanded": false,
              "role": "button",
            },
          };
        }
      }
      if (eventPayload.keyCode === 9) {
        if(context.widgetInfo.id === "segPurposeCodeList") {
        if (context.rowIndex == context.widgetInfo.data.length - 1) {
          this.view.flxPurposeCodeList.isVisible = false;
          this.view.flxPurposeCodeDropdown.setActive(true);
          this.view.lblPurposeCodeDropdownIcon.text = "O";
          eventPayload.preventDefault();
          this.view.flxPurposeCodeDropdown.accessibilityConfig = {
            a11yLabel: this.view.lblPurposeCode.text+ " "+this.view.lblSelectedPurposeCode.text,
            a11yARIA: {
              "aria-expanded": false,
              "role": "button",
            },
          };
        }
      }
        if (eventPayload.shiftKey) {
          if (context.rowIndex === 0) {
            if (this.view.flxPurposeCodeList.isVisible === true) {
              this.view.flxPurposeCodeList.isVisible = false;
              //this.view.flxPayeeDetail5Dropdown.setActive(true);
              this.view.lblPurposeCodeDropdownIcon.text = "O";
              this.view.flxPurposeCodeDropdown.accessibilityConfig = {
                a11yLabel: this.view.lblPurposeCode.text+ " "+this.view.lblSelectedPurposeCode.text,
                a11yARIA: {
                  "aria-expanded": false,
                  "role": "button",
                },
              };
            }
          }
        }
      }
  },
    /**
    * @api : onBreakPointChange
    * Gets invoked on change of breakpoint in UI
    * @return : NA
    */
    onBreakPointChange: function () { 
      const breakpoint = kony.application.getCurrentBreakpoint();
      const dueDate = this.view.rtxDueMessage.info.dueDate;
      const dueAmountRTX = this.view.rtxDueMessage.info.dueAmountRTX;
      const totalOverDueRTX = this.view.rtxDueMessage.info.totalOverDueRTX;
      if (breakpoint === 640) {
        if(this.view.segBankClearingLookup.isVisible){
          this.setClearingCodeLookupData();}
          if(kony.application.getCurrentBreakpoint() <= 640) {
            var form = kony.application.getCurrentForm();
            form.flxBankClearingPopup.width = "93.75%";
            form.flxBankClearingLookupDesc.height = "56dp";
            form.lblBankClearingLookupDesc.height = "34dp";
            form.lblBankClearingLookupDesc.width = "93%";
          }
        this.view.rtxDueMessage.text = kony.i18n.getLocalizedString("i18n.loan.dueOn") +" "+ dueDate + ": "+dueAmountRTX + "</br>" +kony.i18n.getLocalizedString("kony.mb.Loans.TotalOverdue")+ ": "+ totalOverDueRTX;
      } else{
        this.view.rtxDueMessage.text = kony.i18n.getLocalizedString("i18n.loan.dueOn") +" "+ dueDate + ": "+dueAmountRTX +", " + kony.i18n.getLocalizedString("kony.mb.Loans.TotalOverdue")+ ": "+ totalOverDueRTX;
      }
    },
    /**
     * @api : setContext
     * Method to set the context value 
     * @return : NA
     */
    setContext: function (context) {
      var scope = this;
      try {
        this.unsubscribe = UnifiedTransferStore.subscribe(this.render.bind(this));
        this.context = context;
        if (!scope.isEmptyNullOrUndefined(context["ErrorDetails"])) {
          scope.showErrorMessage(context["ErrorDetails"]);
        }
        switch(context.transferFlow) {
          case "Repeat":
            scope.transferFlow1 = "Repeat";
            scope.transferFlow2 = "Repeat";
            break;
          case "Edit":
            scope.transferFlow1 = "Edit";
            scope.transferFlow2 = "Edit";
            break;
          case "PayBeneficiary":
            scope.transferFlow1 = "PayBeneficiary";
            scope.transferFlow2 = "PayBeneficiary";
            break;
        }
        if (!scope.isEmptyNullOrUndefined(scope.collectionObj.Collection["Transaction"]) && !scope.isEmptyNullOrUndefined(scope.collectionObj.Collection["Transaction"]["errorDetails"])) {
          scope.showErrorMessage(scope.collectionObj.Collection["Transaction"]["errorDetails"]);
        }
        if (context.transferFlow !== "Modify" && scope.context.transferFlow !== "EditModify") {
          scope.businessController.resetCollection();
          scope.resetComponentData();
        } else {
          scope.businessController.resetValidateCallResponse();
        }
      }
      catch (err) {
        var errorObj = {
          "level": "ComponentController",
          "method": "SetContext",
          "error": err
        };
        scope.onError(errorObj);
      }
    },

    /**
     * @api : unsubscribeStore
     * Method to unsubscribe the store's listener
     * @return : NA
     */
    unsubscribeStore: function () {
      if (this.unsubscribe) {
        this.unsubscribe();
      }
    },
    /**
    * @api : render
    * This method will be invoked when collection is updated to refresh UI
    * @return : NA
    */
    render: function () {
      var scope = this;
      try {
        this.collectionObj = UnifiedTransferStore.getState();
        if (this.searchBCCUpdated) {
          this.searchBCCUpdated = false;
          this.setClearingCodeLookupData();
        }
        if (!scope.isEmptyNullOrUndefined(scope.collectionObj.Collection["ErrorDetails"])) {
          var form = kony.application.getCurrentForm();
          form.remove(kony.application.getCurrentForm().flxLookups);
          scope.showErrorMessage(scope.collectionObj.Collection.ErrorDetails);
          scope.businessController.resetCollection("ErrorDetails");
        }
        if (!scope.isEmptyNullOrUndefined(scope.collectionObj.Collection.Transaction["payeeVerificationStatus"])) {
          var form = kony.application.getCurrentForm();
          form.remove(kony.application.getCurrentForm().flxLookups);
          scope.showVerifyPayeeFailedPopup();    
          scope.collectionObj.Collection.Transaction["payeeVerificationStatus"] ="";     
        }
        if (!scope.isEmptyNullOrUndefined(scope.collectionObj.Collection.Transaction) && !scope.isEmptyNullOrUndefined(scope.collectionObj.Collection.Transaction["validateSuccess"])) {
          if (scope.collectionObj.Collection.Transaction["validateSuccess"] === true) {
            scope.createTransfer(scope.collectionObj, scope.context);
          } else if (scope.collectionObj.Collection.Transaction["validateSuccess"] === false) {
            scope.showErrorMessage(scope.collectionObj.Collection["Transaction"]["errorDetails"]);
            scope.businessController.resetValidateCallResponse();
          }
        }
        scope.validateData();
        if (!scope.isEmptyNullOrUndefined(scope.collectionObj.Collection["bankDate"])) {
          this.bankDateObj = scope.collectionObj.Collection["bankDate"];
          scope.businessController.resetCollection("bankDate");
          scope.setBankDate();
        }
        if (scope.view.segFromAccounts.data.length == 0 && !scope.isEmptyNullOrUndefined(scope.collectionObj.Collection["fromAccounts"])) {
          scope.showLoadingIndicator(true, "From");
          scope.setFromAccountsList();
          if(scope.isLargeAccounts()) {
            scope.collapseAllSectionsExceptFirst("From");
          }
        }
        if (scope.view.segToAccounts.data.length == 0 && !scope.isEmptyNullOrUndefined(scope.collectionObj.Collection["toAccounts"])) {
          scope.showLoadingIndicator(true, "To");
          scope.setToAccountsList();
          if(scope.isLargeAccounts()) {
            scope.collapseAllSectionsExceptFirst("To");
          }
        }
        if (scope.view.segBankClearingLookup.data.length == 0 && !scope.isEmptyNullOrUndefined(scope.collectionObj.Collection["clearingCodeLookup"])) {
          // scope.setClearingCodeLookupData();
          // scope.businessController.resetCollection("clearingCodeLookup");
        }
        if (scope.view.segLookupRecords.data.length == 0 && !scope.isEmptyNullOrUndefined(scope.collectionObj.Collection["swiftCodeLookup"])) {
          scope.setSwiftLookUp();
          scope.businessController.resetCollection("swiftCodeLookup");
        }
        if (!scope.isEmptyNullOrUndefined(scope.collectionObj.Collection["BankDetails"])) {
          scope.setSwiftCodeDetailFields();
        }
        if (!scope.isEmptyNullOrUndefined(scope.collectionObj.Collection["accountDetails"])) {
          scope.setAccountDetailsResponse();
        }
        if (!scope.isEmptyNullOrUndefined(scope.collectionObj.Collection["beneficiaryDetails"])) {
          scope.setBeneficiaryDetailsResponse();
        }
        if (scope.view.segFromAccounts.data.length != 0 && (scope.transferFlow1 === "Repeat" || scope.transferFlow1 === "Edit")) {
          scope.transferFlow1 = "";
          scope.prefillAccountFields("From");
        }
        if (scope.view.segToAccounts.data.length != 0 || (scope.context !== undefined && scope.context.transactionObject !== undefined && scope.context.transactionObject.toAccountNumber !== undefined)) {
          if (scope.allPayeesServiceCallFlag) {
              scope.allPayeesServiceCallFlag = false;
              if (scope.context.transferFlow === "Repeat" || scope.context.transferFlow === "Edit" || scope.context.transferFlow === "PayBeneficiary") {
                  scope.transferFlow2 = scope.context.transferFlow;
              }
          }
          if (scope.transferFlow2 === "Repeat" || scope.transferFlow2 === "Edit" || scope.transferFlow2 === "PayBeneficiary") {
              scope.transferFlow2 = "";
              scope.prefillAccountFields("To");
          }
        }
        // if (scope.collectionObj.Collection["Transaction"]["payeeType"] === "New Payee" && !scope.isEmptyNullOrUndefined(scope.collectionObj.Collection["countries"]) && this.bankCountriesUpdated) {
        //   this.bankCountriesUpdated = false;
        //   scope.setCountryAndStateMasterData();
        //   scope.setCountryDataForPayeeDetails();
        // }

        if(!scope.isEmptyNullOrUndefined(scope.collectionObj.Collection["orgSchemeCodes"]) && this.orgSchemeCodes){
          this.orgSchemeCodes = false;
          scope.setOrgSchemeCodesListMasterData();
        }

        if(!scope.isEmptyNullOrUndefined(scope.collectionObj.Collection["privateSchemeCodes"]) && this.privateSchemeCodes){
          this.privateSchemeCodes = false;
          scope.setPrivateSchemeCodesListMasterData();
        }

        if(!scope.isEmptyNullOrUndefined(scope.collectionObj.Collection.Transaction["creditorRefCodes"]) && this.creditorRefCodesUpdated){
          this.creditorRefCodesUpdated = false;
          scope.view.RemittanceInformation.setContext(scope.collectionObj.Collection.Transaction);
        }

        if(!scope.isEmptyNullOrUndefined(scope.collectionObj.Collection["countries"]) && this.bankCountriesUpdated){
          this.bankCountriesUpdated = false;
          scope.setCountryAndStateMasterData();
          scope.setCountryDataForPayeeDetails();
          scope.view.ExtendedPartyDetails.setContext(scope.collectionObj.Collection);
        }

        if (!scope.isEmptyNullOrUndefined(scope.collectionObj.Collection["beneficiaryCurrency"])) {
          scope.serviceCurrency = scope.collectionObj.Collection["beneficiaryCurrency"];
          scope.businessController.resetCollection("beneficiaryCurrency");
          scope.setTransferCurrencyFieldFromAccounts(true);
        }
        if (!scope.isEmptyNullOrUndefined(scope.collectionObj.Collection["ibanError"])) {
          scope.businessController.resetCollection("ibanError");
          scope.inValidIbanError();
        }
        if (!scope.isEmptyNullOrUndefined(scope.collectionObj.Collection["purposeCodes"]) && this.purposeCodesUpdated) {
          this.purposeCodesUpdated = false;
          this.setPurposeCodeDropdownValues(scope.collectionObj.Collection["purposeCodes"]);
          // if ((scope.context !== undefined && scope.context.transactionObject !== undefined && scope.context.transactionObject.purposeCode !== undefined)) {
          //   //the below method doesn't exist
          //   this.preSelectPurposeCode(scope.context.transactionObject.purposeCode);
          // }
        }
        //for clearing Identifier codes
        if (!scope.isEmptyNullOrUndefined(scope.collectionObj.Collection["clearingIdentifierCodes"]) && this.clearingIdentifierCodesUpdated) {
          this.clearingIdentifierCodesUpdated = false;
          this.setClearingIdentifierDropdownValues(scope.collectionObj.Collection["clearingIdentifierCodes"]);
          // if ((scope.context !== undefined && scope.context.transactionObject !== undefined && scope.context.transactionObject.clearingIdentifierCode !== undefined)) {
          //   //the below method doesn't exist
          //   this.preSelectClearingIdentifierCode(scope.context.transactionObject.clearingIdentifierCode);
          // }
        }
        scope.enableOrDisableContinueButton();
        if(this.view.lblPayeeTypeOption1.text === "M" && this.view.lblBankNameValue.text === "" && !this.view.flxBankName.isVisible) {
          scope.setBankNameForDomesticOrInternational();
        }
      } catch (err) {
        var errorObj = {
          "level": "ComponentController",
          "method": "render",
          "error": err
        };
        scope.onError(errorObj);
      }
    },

    initComponentUI: function () {
      var scope = this;
      try {
        this.view.tbxAccountNumber.secureTextEntry = true;
        this.view.txtNotes.maxTextLength = 140;
        this.view.lblNoToRecordAction.setVisibility(scope.context.transferType !== "Pay a Person");
        this.setDropdownValues(this.view.segFrequencyList, scope.dataMapping["frequencies"], this.view.lblSelectedFrequency);
        this.setDropdownValues(this.view.segTransferDurationList, scope.dataMapping["transferDurations"], this.view.lblSelectedTransferDuration);
        if (scope.context.transferType === "Domestic Transfer" || scope.context.transferType === "International Transfer") {
          this.setCurrencyDropdownValues(this.view.segTransferCurrencyList, scope.dataMapping["currencies"]);
        } //else if (scope.context.transferType === "Pay a Person") {
         // var baseCurrency = applicationManager.getConfigurationManager().getDeploymentGeography() === "EUROPE" ? "EUR" : "USD";
          //scope.view.lblSelectedCurrencySymbol.text = scope.businessController.getCurrencySymbol(baseCurrency);
          //scope.view.lblSelectedTransferCurrency.text = scope.view.lblSelectedCurrencySymbol.text + " " + baseCurrency;
          //scope.view.flxTransferCurrencyDropdown.setEnabled(false);
          //scope.view.flxTransferCurrencyDropdown.skin = "ICSknFlxDisabled";
         // scope.businessController.storeInCollection({ "transactionCurrency": baseCurrency });
      //  }
        scope.view.flxPayeeType2.setVisibility(scope.context.transferType !== "Pay a Person");
      } catch (err) {
        var errorObj = {
          "level": "ComponentController",
          "method": "initComponentUI",
          "error": err
        };
        scope.onError(errorObj);
      }
    },
    /**
    * @api : initActions
    * Actions of buttons are initialized
    * @return : NA
    */
    initActions: function () {
      var scope = this;
      try {
        this.view.flxPayeeTypeOption1.onClick = this.setPayeeField.bind(this, "Existing Payee");
        this.view.flxPayeeTypeOption2.onClick = this.setPayeeField.bind(this, "New Payee");
         this.view.flxNoToRecordAction.onClick = this.setPayeeField.bind(this, "New Payee");
         this.view.flxPaymentMethodInfoIcon.onClick = this.showInfoPopup.bind(this, this.view.flxPaymentMethodInfo);
      	 this.view.flxFeesPaidByInfoIcon.onClick = this.showInfoPopup.bind(this, this.view.flxFeesPaidByInfo);
      	 this.view.btnSupprotingDocumentsInfoIcon.onClick = this.showInfoPopup.bind(this, this.view.flxSupportingDocumentsInfo);
      	this.view.flxPaymentMethodInfoCloseIcon.onClick = this.hideInfoPopup.bind(this, this.view.flxPaymentMethodInfo);
      	this.view.flxFeesPaidByCloseIcon.onClick = this.hideInfoPopup.bind(this, this.view.flxFeesPaidByInfo);
      	this.view.btnSupportingDocumentInfoCloseIcon.onClick = this.hideInfoPopup.bind(this, this.view.flxSupportingDocumentsInfo);
        this.view.flxPaymentTypeOption1.onClick = this.onPaymentAmountTypeSelect.bind(this, 1);
        this.view.flxPaymentTypeOption2.onClick = this.onPaymentAmountTypeSelect.bind(this, 2);
        this.view.flxPaymentTypeOption3.onClick = this.onPaymentAmountTypeSelect.bind(this, 3);
        this.view.flxPaymentTypeOption4.onClick = this.onPaymentAmountTypeSelect.bind(this, 4);
        this.view.flxPaymentMethodOption1.onClick = this.onPaymentMethodSelect.bind(this, 1);
        this.view.flxPaymentMethodOption2.onClick = this.onPaymentMethodSelect.bind(this, 2);
        this.view.flxPaymentMethodOption3.onClick = this.onPaymentMethodSelect.bind(this, 3);
        // this.view.flxPaymentMethodOption4.onClick = this.onPaymentMethodSelect.bind(this, 4);
        this.view.flxFeesPaidByOption1.onClick = this.onFeesPaidBySelect.bind(this, 1);
        this.view.flxFeesPaidByOption2.onClick = this.onFeesPaidBySelect.bind(this, 2);
        this.view.flxFeesPaidByOption3.onClick = this.onFeesPaidBySelect.bind(this, 3);
        this.view.tbxIntermediaryBic.onKeyUp = this.setFormattedBicDetails.bind(this, "tbxIntermediaryBic");
        this.view.txtNotes.onKeyUp = this.updateNotesLengthIndicator.bind(this);
        var specialCharactersSet = "~#^|$%&*!@_-=}{][|,.><`';\"\\";
        this.view.txtNotes.restrictCharactersSet = specialCharactersSet.replace("!@#$%^&*-{}[]|'';<>", '');
        this.view.flxFrequencyDropdown.onClick = this.toggleFrequencyDropdown;
        this.view.flxTransferDurationDropdown.onClick = this.toggleDropdownVisibility.bind(this, this.view.flxTransferDurationDropdown, this.view.flxTransferDurationList, this.view.lblTransferDurationDropdownIcon, this.view.lblTransferDuration.id);
        this.view.flxPayeeDetail5Dropdown.onClick = this.togglePayeeDetail5Dropdown;
        this.view.flxTransferCurrencyDropdown.onClick = this.toggleCurrencyDropdown;
        this.view.flxPurposeCodeDropdown.onClick = this.togglePurposeCodeDropdown;
        this.view.segFrequencyList.onRowClick = this.onFrequencySelection.bind(this);
        this.view.segTransferDurationList.onRowClick = this.onTransferDurationSelection.bind(this);
        this.view.segTransferCurrencyList.onRowClick = this.onCurrencySelection.bind(this);
        this.view.segPurposeCodeList.onRowClick = this.onPurposeCodeSelection.bind(this);
        this.view.segPayeeDetail5List.onRowClick = this.onPayeeDetail5Selection.bind(this);
        this.view.lblSelectedPayeeDetail5.text = kony.i18n.getLocalizedString("i18n.payments.selectIdentifierCode");
        this.view.flxChevron.onClick = this.togglePayeeAddressVisibility.bind(this, this.view.flxPayeeAddress);
        this.view.flxAttachDocumentsIcon.onClick = this.browseSupportingDocument.bind(this);
        this.view.lbxAddressField6.onSelection = this.updateStateList.bind(this);
        this.view.lbxPayeeDetail8.onSelection = this.savePayeeBankCountry;
        //this.view.lbxAddressField6.onSelection = this.selectState.bind(this);
        this.view.flxFromTextBox.onClick = function () {
          this.showFromAccountsDropdown();
          this.filterFromAccounts();
        }.bind(this);
        this.view.flxToTextBox.onClick = function () {
          // this.toggleAccountsDropdown("To");
          // this.filterAccounts("To");
          this.showToAccountsDropdown();
          this.filterToAccounts();
        }.bind(this);
        this.view.flxFromTextBox.onKeyPress=this.keyFromCall;
        this.view.flxToTextBox.onKeyPress=this.keyToCall;
        this.view.flxPurposeCodeDropdown.onKeyPress = this.keyPressPurposeCode;
        this.view.flxTransferCurrencyDropdown.onKeyPress = this.keyPressCurrency;
        this.view.flxFrequencyDropdown.onKeyPress = this.keyPressFrequency;
        this.view.flxTransferDurationDropdown.onKeyPress = this.keyPressTransferDuration;
        this.view.segFromAccounts.onRowClick = this.onFromAccountSelection.bind(this);
        this.view.segToAccounts.onRowClick = this.onToAccountSelection.bind(this);
        this.view.tbxFromAccount.onKeyUp = this.filterFromAccounts;
        this.view.tbxToAccount.onKeyUp = this.filterToAccounts;
        this.view.flxClearFromText.onClick = this.clearAccountTextboxTexts.bind(this, "From");
        this.view.flxClearToText.onClick = this.clearAccountTextboxTexts.bind(this, "To");
        if (scope.context.transferFlow !== "Modify" && scope.context.transferFlow !== "EditModify") this.setPayeeField("Existing Payee");
        this.renderCalendars();
        this.restrictSpecialCharacters();
        this.view.btn1.onClick = this.showCancelPopup.bind(this,true);
        this.view.btn2.onClick = this.validateInputDataAndCallAPI.bind(this);
        this.view.flxLookUp.onClick = this.showLookupPopup.bind(this);
        // To hide lookup option for DAC testing
        if (OLBConstants.CLIENT_PROPERTIES.HIDE_UTF_SWIFT_LOOKUP === "true") {
          this.view.flxLookUp.setVisibility(false);
        }
        this.view.flxLookUp2.onClick = this.showClearingCodeLookupPopup.bind(this);
        if (scope.context.transferType === "Domestic Transfer" || scope.context.transferType === "International Transfer") {
          this.view.tbxAccountNumber.onKeyUp = this.resetSwiftCodeFields.bind(this);
          this.view.tbxReEnterAccountNumber.onKeyUp = this.resetSwiftCodeFields.bind(this);
          this.view.tbxPayeeDetail1.onKeyUp = this.setFormattedBicDetails.bind(this, "tbxPayeeDetail1");
        } else {
          this.view.tbxAccountNumber.onKeyUp = null;
          this.view.tbxReEnterAccountNumber.onKeyUp = null;
          this.view.tbxPayeeDetail1.onKeyUp = null;
        }
        if (scope.context.transferType === "Pay a Person") {
          scope.view.flxTransferCurrencyDropdown.setEnabled(false);
          scope.view.lblTransferCurrencyDropdownIcon.setVisibility(false);
          scope.view.flxTransferCurrencyDropdown.skin = "ICSknFlxffffffBordere3e3e31pxRadius3px";
        }
        if (this.context.transferFlow === "Edit" || this.context.transferFlow === "EditModify") {
          this.view.flxFromAccountField.setEnabled(false);
          this.view.flxFromTextBox.skin = "ICSknFlxDisabled";
          this.view.flxToAccountField.setEnabled(false);
          this.view.lblPayeeTypeOption1.skin = this.disabledRadioSkin;
          this.view.lblPayeeTypeOption2.skin = this.disabledRadioSkin;
          this.view.flxToTextBox.skin = "ICSknFlxDisabled";
          this.view.tbxToAccount.skin = "sknTbxDisabled";
          this.view.flxAccountNumberField.setEnabled(false);
          this.view.tbxAccountNumber.skin = "ICSknTbxDisabledSSPreg42424215px";
          this.view.tbxReEnterAccountNumber.skin = "ICSknTbxDisabledSSPreg42424215px";
          this.view.flxPayeeField.setEnabled(false);
          for (i = 1; i <= 4; i++) {
              this.view["tbxPayeeDetail" + i].skin = "ICSknTbxDisabledSSPreg42424215px";
          }
          this.view.flxTransferCurrency.setEnabled(false);
          this.view.flxTransferCurrencyDropdown.skin = "ICSknFlxDisabled";
          this.view.flxFXRateField.setEnabled(false);
          this.view.tbxFXRate.skin = "ICSknTbxDisabledSSPreg42424215px";
          this.view.flxPaymentMethodField.setEnabled(false);
          this.view.lblPaymentMethodOption1.skin = this.disabledRadioSkin;
          this.view.lblPaymentMethodOption2.skin = this.disabledRadioSkin;
          this.view.lblPaymentMethodOption3.skin = this.disabledRadioSkin;
          this.view.lblPaymentMethodOption4.skin = this.disabledRadioSkin;
          this.view.flxFrequencyField.setEnabled(false);
          this.view.flxFrequencyDropdown.skin = "ICSknFlxDisabled";
          this.view.flxTransferDurationDropdown.skin = "ICSknFlxDisabled";
          this.view.flxStartDate.setEnabled(false);
          this.view.flxCalStartDate.skin = "ICSknFlxDisabled";
          this.view.flxRecurrences.setEnabled(false);
          this.view.tbxRecurrences.skin = "ICSknTbxDisabledSSPreg42424215px";
          this.view.flxFeesPaidByField.setEnabled(false);
          this.view.lblFeesPaidByOption1.skin = this.disabledRadioSkin;
          this.view.lblFeesPaidByOption2.skin = this.disabledRadioSkin;
          this.view.lblFeesPaidByOption3.skin = this.disabledRadioSkin;
          this.view.flxIntermediaryBicAndE2ERefField.setEnabled(false);
          this.view.tbxIntermediaryBic.skin = "ICSknTbxDisabledSSPreg42424215px";
          this.view.tbxE2EReference.skin = "ICSknTbxDisabledSSPreg42424215px";
          this.view.flxPayeeAddressField.setEnabled(false);
          this.view.flxPayeeAddressDetailIcon.skin = "ICSknFlxDisabled";
          for (i = 1; i <= 11; i++) {
              if (i === 6 || i === 7) continue;
              this.view["tbxAddressField" + i].skin = "ICSknTbxDisabledSSPreg42424215px";
          }
          this.view.lbxAddressField6.skin = "ICSknTbxDisabledSSPreg42424215px";
          this.view.lbxAddressField7.skin = "ICSknLbxSSP42424215PxBordere3e3e3Disabled";
          this.view.flxDocumentField.setEnabled(false);
          this.view.flxAttachDocumentsIcon.skin = "ICSknFlxDisabled";
        }
        this.view.flxPaymentMethodInfoCloseIcon.onKeyPress = this.toggleInfoPopupPayment;
        this.view.flxFeesPaidByCloseIcon.onKeyPress = this.toggleInfoPopupFees;
        this.view.flxFeesPaidByInfoIcon.onKeyPress = this.toggleInfoPopupFees;
        this.view.flxPaymentMethodInfoIcon.onKeyPress = this.toggleInfoPopupPayment;
        this.view.lblPaymentMethodInfoHeader.onKeyPress = this.toggleInfoPopupPayment;
        this.view.lblFeesPaidByInfoHeader.onKeyPress = this.toggleInfoPopupFees;
        this.view.flxPaymentType4InfoIcon.doLayout = function(){
          this.view.flxPaymentType4InfoIcon.info.frame = this.view.flxPaymentType4InfoIcon.frame;
        }.bind(this);
        this.view.flxPaymentType4InfoIcon.onClick = function(){
          this.view.flxPaymentTypeInfoPopup.left = -(this.view.flxPaymentType4InfoIcon.info.frame.x + this.view.flxPaymentType4InfoIcon.info.frame.width) + "px";
          this.view.flxPaymentTypeInfoPopup.isVisible = true;
          this.view.lblPaymentTypeInfoHeader.setActive(true);
        }.bind(this);
        this.view.flxPaymentTypeInfoClose.onClick = function(){
          this.view.flxPaymentTypeInfoPopup.isVisible = false;
          this.view.flxPaymentType4InfoIcon.setActive(true);
        }.bind(this);
        this.view.flxPaymentTypeInfoPopup.isVisible = false;
        this.hidePurposeCodeDropdown();
      } catch (err) {
        var errorObj = {
          "level": "ComponentController",
          "method": "initActions",
          "error": err
        };
        scope.onError(errorObj);
      }
    },
    toggleInfoPopupFees: function(eventobject, eventPayload) {
      if (eventPayload.keyCode === 27) {
        eventPayload.preventDefault();
        this.view.flxFeesPaidByInfo.setVisibility(false);
        this.view.flxFeesPaidByInfoIcon.setActive(true);
        return;
      }
      if (eventobject.id === "flxFeesPaidByCloseIcon" ) {
        if (eventPayload.keyCode === 9) {
          eventPayload.preventDefault();
          this.view.flxFeesPaidByInfo.setVisibility(false);
          this.view.flxFeesPaidByInfoIcon.setActive(true);
        }
      }
      else if (eventPayload.shiftKey && eventPayload.keyCode === 9) {
        if (this.view.flxFeesPaidByInfo.isVisible) {
          eventPayload.preventDefault();
          this.view.flxFeesPaidByInfo.setVisibility(false);
          this.view.flxFeesPaidByInfoIcon.setActive(true);
        }
      }

    },
    toggleInfoPopupPayment:function(eventobject, eventPayload){
      if (eventPayload.keyCode === 27) {
        eventPayload.preventDefault();
        this.view.flxPaymentMethodInfo.setVisibility(false);
        this.view.flxPaymentMethodInfoIcon.setActive(true);
        return;
      }
      if (eventobject.id === "flxPaymentMethodInfoCloseIcon" ) {
        if (eventPayload.keyCode === 9) {
          eventPayload.preventDefault();
          this.view.flxPaymentMethodInfo.setVisibility(false);
          this.view.flxPaymentMethodInfoIcon.setActive(true);
        }
      }
      else if (eventPayload.shiftKey && eventPayload.keyCode === 9) {
        if (this.view.flxPaymentMethodInfo.isVisible) {
          eventPayload.preventDefault();
          this.view.flxPaymentMethodInfo.setVisibility(false);
          this.view.flxPaymentMethodInfoIcon.setActive(true);
        }
      }
    },
    setUIBasedOnTransferType: function () {
      var scope = this;
      try {
        if (this.context.transferType === "Same Bank") {
          this.view.flxPayeeField.setVisibility(false);
          this.view.flxPayeeAddressField.setVisibility(true);
          this.view.flxPaymentMethodField.setVisibility(false);
          this.view.flxFeesPaidByField.setVisibility(false);
          this.view.flxIntermediaryBicAndE2ERefField.setVisibility(false);
          this.view.flxPurposeCode.setVisibility(false);
          this.view.flxPayeeBicField.setVisibility(false);
          this.view.flxPayeeIdentification.setVisibility(false);
          this.view.flxRemittanceInformation.setVisibility(false);
          this.view.flxExtendedPartyDetails.setVisibility(false);
        } else if (this.context.transferType === "Domestic Transfer") {
          this.view.flxPayeeField.setVisibility(true);
          this.view.flxPayeeAddressField.setVisibility(true);
          this.view.flxPayeeDetailRow2.setVisibility(true);
          this.view.flxPaymentMethodField.setVisibility(true);
          this.setPaymentMethodData();
          this.view.flxFeesPaidByField.setVisibility(true);
          this.onFeesPaidBySelect(3);
          this.setFeesPaidByUI();
          this.view.flxIntermediaryBicAndE2ERefField.setVisibility(true);
          this.view.flxIntermediaryBic.setVisibility(false);
          this.view.flxE2EReference.setVisibility(true);
          this.view.flxPurposeCode.setVisibility(true);
          this.view.lblE2EReference.left = "0%";
          this.view.tbxE2EReference.left = "0%";
          this.view.flxPayeeBicField.setVisibility(true);
        } else if (this.context.transferType === "International Transfer") {
          this.view.flxPayeeField.setVisibility(true);
          this.view.flxPayeeAddressField.setVisibility(true);
          this.view.flxPayeeDetailRow2.setVisibility(true);
          this.view.flxPaymentMethodField.setVisibility(false);
          this.view.flxFeesPaidByField.setVisibility(true);
          this.onFeesPaidBySelect(1);
          this.view.flxIntermediaryBicAndE2ERefField.setVisibility(true);
          this.view.flxIntermediaryBic.setVisibility(true);
          this.view.flxE2EReference.setVisibility(false);
          this.view.flxPurposeCode.setVisibility(true);
          this.view.flxPayeeBicField.setVisibility(true);
        } else if (this.context.transferType === "Pay a Person") {
          this.view.flxPayeeAddressField.setVisibility(false);
          this.view.flxPayeeField.setVisibility(true);
          this.view.flxPayeeDetailRow2.setVisibility(false);
          this.view.flxPaymentMethodField.setVisibility(false);
          this.view.flxFeesPaidByField.setVisibility(true);
          this.onFeesPaidBySelect(1);
          this.view.flxIntermediaryBicAndE2ERefField.setVisibility(false);
          this.view.flxPurposeCode.setVisibility(false);
          this.view.flxPayeeBicField.setVisibility(false);
          this.view.flxPayeeIdentification.setVisibility(false);
          this.view.flxRemittanceInformation.setVisibility(false);
          this.view.flxExtendedPartyDetails.setVisibility(false);
        }
      } catch (err) {
        var errorObj = {
          "level": "ComponentController",
          "method": "setUIBasedOnTransferType",
          "error": err
        };
        scope.onError(errorObj);
      }
    },
    setFeesPaidByUI:function(){
      if (this.context.transferType === "Domestic Transfer") {
        this.view.lblFeesPaidByOption1.skin = this.disabledRadioSkin;
        this.view.lblFeesPaidBy1.skin = this.labelSkin;
        this.view.flxFeesPaidBy1.setEnabled(false);
        this.view.lblFeesPaidByOption2.skin = this.disabledRadioSkin;
        this.view.lblFeesPaidBy2.skin = this.labelSkin;
        this.view.flxFeesPaidBy2.setEnabled(false);
      } else{
        this.view.lblFeesPaidByOption1.skin = this.enabledRadioSkin;
        this.view.lblFeesPaidBy1.skin = this.valueSkin;
        this.view.flxFeesPaidBy1.setEnabled(true);
        this.view.lblFeesPaidByOption2.skin = this.enabledRadioSkin;
        this.view.lblFeesPaidBy2.skin = this.valueSkin;
        this.view.flxFeesPaidBy2.setEnabled(true);
      }
    },
    setComponentUILabelText: function () {
      var scope = this;
      try {
        this.view.lblFromKey.text = this.businessController.getDataBasedOnDataMapping("lblFromKey") + ":";
        this.view.lblToKey.text = this.businessController.getDataBasedOnDataMapping("lblToKey") + ":";
        this.view.lblNoFromRecordMessage.text = this.businessController.getDataBasedOnDataMapping("lblNoFromRecordMessage");
        this.view.lblNoFromRecordAction.text = this.businessController.getDataBasedOnDataMapping("lblNoFromRecordAction");
        this.view.lblNoToRecordMessage.text = this.businessController.getDataBasedOnDataMapping("lblNoToRecordMessage");
        this.view.lblNoToRecordAction.text = this.businessController.getDataBasedOnDataMapping("lblNoToRecordAction");
        this.view.lblAccountNumberKey.text = this.businessController.getDataBasedOnDataMapping("lblAccountNumberKey");
        this.view.lblReEnterAccountNumberKey.text = this.businessController.getDataBasedOnDataMapping("lblReEnterAccountNumberKey") + ":";
        this.view.lblPayeeDetail1.text = this.businessController.getDataBasedOnDataMapping("lblPayeeDetail1") + ":";
        this.view.lblPayeeDetail2.text = this.businessController.getDataBasedOnDataMapping("lblPayeeDetail2") + ":";
        this.view.lblPayeeDetail3.text = this.businessController.getDataBasedOnDataMapping("lblPayeeDetail3") + ":";
        this.view.lblPayeeDetail4.text = this.businessController.getDataBasedOnDataMapping("lblPayeeDetail4") + ":";
        this.view.lblPayeeDetail5.text = this.businessController.getDataBasedOnDataMapping("lblPayeeDetail5") + ":";
        this.view.lblPayeeDetail6.text = this.businessController.getDataBasedOnDataMapping("lblPayeeDetail6") + ":";
        this.view.lblPayeeDetail7.text = this.businessController.getDataBasedOnDataMapping("lblPayeeDetail7") + ":";
        this.view.lblPayeeDetail8.text = this.businessController.getDataBasedOnDataMapping("lblPayeeDetail8") + ":";
        this.view.lblPayeeDetailWarning.text = this.businessController.getDataBasedOnDataMapping("lblPayeeDetailWarning");
        this.view.lblTransferCurrency.text = this.businessController.getDataBasedOnDataMapping("lblTransferCurrency") + ":";
        this.view.lblAmount.text = this.businessController.getDataBasedOnDataMapping("lblAmount") + ":";
        this.view.lblFXRate.text = this.businessController.getDataBasedOnDataMapping("lblFXRate") + ":";
        this.view.lblPaymentMethod.text = this.businessController.getDataBasedOnDataMapping("lblPaymentMethod") + ":";
        this.view.lblFrequency.text = this.businessController.getDataBasedOnDataMapping("lblFrequency") + ":";
        this.view.lblTransferDuration.text = this.businessController.getDataBasedOnDataMapping("lblTransferDuration");
        this.view.lblStartDate.text = this.businessController.getDataBasedOnDataMapping("lblStartDate") + ":";
        this.view.lblEndDate.text = this.businessController.getDataBasedOnDataMapping("lblEndDate") + ":";
        this.view.lblRecurrences.text = this.businessController.getDataBasedOnDataMapping("lblRecurrences") + ":";
        this.view.lblFeesPaidBy.text = this.businessController.getDataBasedOnDataMapping("lblFeesPaidBy") + ":";
        this.view.lblIntermediaryBic.text = this.businessController.getDataBasedOnDataMapping("lblIntermediaryBic");
        this.view.lblE2EReference.text = this.businessController.getDataBasedOnDataMapping("lblE2EReference");
        this.view.lblPurposeCode.text = this.businessController.getDataBasedOnDataMapping("lblPurposeCode");
        this.view.lblSelectedPurposeCode.text = this.businessController.getDataBasedOnDataMapping("lblSelectedPurposeCode");
        this.view.lblNotes.text = this.businessController.getDataBasedOnDataMapping("lblNotes");
        this.view.lblAddressField1.text = this.businessController.getDataBasedOnDataMapping("lblAddressField1") + ":";
        this.view.lblAddressField2.text = this.businessController.getDataBasedOnDataMapping("lblAddressField2");
        this.view.lblAddressField3.text = this.businessController.getDataBasedOnDataMapping("lblAddressField3") + ":";
        this.view.lblAddressField4.text = this.businessController.getDataBasedOnDataMapping("lblAddressField4") + ":";
        this.view.lblAddressField5.text = this.businessController.getDataBasedOnDataMapping("lblAddressField5") + ":";
        //this.view.lblAddressField6.text = this.businessController.getDataBasedOnDataMapping("lblAddressField6") + ":";
        this.view.lblAddressField6.text = this.businessController.getDataBasedOnDataMapping("lblAddressField6") + ":";
        this.view.lblAddressField8.text = this.businessController.getDataBasedOnDataMapping("lblAddressField8");
        this.view.lblPayeeAddressDetail.text = this.businessController.getDataBasedOnDataMapping("lblPayeeAddressDetail");
        this.view.lblSupportingDocuments.text = this.businessController.getDataBasedOnDataMapping("lblSupportingDocuments");
        this.view.lblPayeeOptional.text = this.businessController.getDataBasedOnDataMapping("lblPayeeOptional");
        this.view.lblSupportingOptional.text = this.businessController.getDataBasedOnDataMapping("lblSupportingOptional");
        this.view.lblLookupTitle.text = this.businessController.getDataBasedOnDataMapping("lblLookupTitle");
        this.view.lblLookupDescription.text = this.businessController.getDataBasedOnDataMapping("lblLookupDescription");
        this.view.lblSearchField1.text = this.businessController.getDataBasedOnDataMapping("lblSearchField1") + ":";
        this.view.lblSearchField2.text = this.businessController.getDataBasedOnDataMapping("lblSearchField2") + ":";
        this.view.lblSearchField3.text = this.businessController.getDataBasedOnDataMapping("lblSearchField3") + ":";
        this.view.lblSearchField4.text = this.businessController.getDataBasedOnDataMapping("lblSearchField4") + ":";
        this.view.lblBankClearingLookupSearch1.text = this.businessController.getDataBasedOnDataMapping("lblBankClearingLookupSearch1") + ":";
        this.view.lblBankClearingLookupSearch2.text = this.businessController.getDataBasedOnDataMapping("lblBankClearingLookupSearch2") + ":";
        this.view.lblBankClearingLookupSearch3.text = this.businessController.getDataBasedOnDataMapping("lblBankClearingLookupSearch3") + ":";
        this.view.lblSupportingDocumentsInfoHeader.text = this.businessController.getDataBasedOnDataMapping("lblSupportingDocumentsInfoHeader");
        this.view.lblSupportingDocumentInfo1.text = this.businessController.getDataBasedOnDataMapping("lblSupportingDocumentInfo1");
        this.view.lblSupportingDocumentInfo2.text = this.businessController.getDataBasedOnDataMapping("lblSupportingDocumentInfo2");
        this.view.lblSupportingDocumentInfo3.text = this.businessController.getDataBasedOnDataMapping("lblSupportingDocumentInfo3");
        this.view.lblSupportingDocumentInfo4.text = this.businessController.getDataBasedOnDataMapping("lblSupportingDocumentInfo4");
        this.view.lblPayeeBicKey.text = this.businessController.getDataBasedOnDataMapping("lblPayeeBicKey");
        this.view.lblLEIKey.text = this.businessController.getDataBasedOnDataMapping("lblLEIKey");
        this.view.lblAddressField9.text = this.businessController.getDataBasedOnDataMapping("lblAddressField9");
        this.view.lblAddressField10.text = this.businessController.getDataBasedOnDataMapping("lblAddressField10") + ":";
        this.view.lblAddressField11.text = this.businessController.getDataBasedOnDataMapping("lblAddressField11");
      } catch (err) {
        var errorObj = {
          "level": "ComponentController",
          "method": "setComponentUILabelText",
          "error": err
        };
        scope.onError(errorObj);
      }
    },
   
    keyFromCall: function(eventobject, eventPayload) {

      if (eventPayload.keyCode === 27 ) {
          this.view.flxFromAccountSegment.setVisibility(false);
          this.view.tbxFromAccount.setVisibility(false);
          this.view.lblFromDropdown.text = "O";
          this.view.tbxFromAccount.accessibilityConfig = {
              a11yARIA: {
                  "aria-autocomplete": "list",
                  "aria-expanded": false,
                  "role": "combobox",
                  "aria-labelledby": "lblFromKeyDummy",
                  "aria-required": true,
                  "aria-controls": "flxFromAccountSegment"
              },
          };
          eventPayload.preventDefault();
          this.view.flxFromTextBox.setActive(true);
      }else if(eventPayload.keyCode === 9&& eventPayload.shiftKey){
        this.view.flxFromAccountSegment.setVisibility(false);
        this.view.lblFromDropdown.text = "O";
          // this.view.tbxFromAccount.setVisibility(false);
          this.view.tbxFromAccount.accessibilityConfig = {
              a11yARIA: {
                  "aria-autocomplete": "list",
                  "aria-expanded": false,
                  "role": "combobox",
                  "aria-labelledby": "lblFromKeyDummy",
                  "aria-required": true,
                  "aria-controls": "flxFromAccountSegment"
              },
          };
        this.view.flxFromTextBox.accessibilityConfig = {
          a11yARIA: {
            tabindex: 0,
            "role":"combobox",
            "aria-expanded": "false",
            "aria-labelledby": "lblFromKeyDummy"
          }
        };
      } else if (eventPayload.keyCode === 13) {
          this.fromKeyFromCall = true;
      }
  },
  keyToCall: function(eventobject, eventPayload) {
      if (eventPayload.keyCode === 27) {
          this.view.flxToAccountSegment.setVisibility(false);
          this.view.tbxToAccount.setVisibility(false);
          this.view.tbxToAccount.accessibilityConfig = {
              a11yARIA: {
                  "aria-autocomplete": "list",
                  "aria-expanded": false,
                  "role": "combobox",
                  "aria-labelledby": "lblToKeyDummy",
                  "aria-required": true,
                  "aria-controls": "flxToAccountSegment"
              },
          };
          eventPayload.preventDefault();
          this.view.flxToTextBox.setActive(true);
          this.view.lblToDropdown.text = "O";
          if(this.view.flxNoToRecords.isVisible) {
            this.view.flxNoToRecords.setVisibility(false);
          }
      } else if(eventPayload.keyCode === 9&& eventPayload.shiftKey){
        this.view.flxToAccountSegment.setVisibility(false);
        this.view.lblToDropdown.text = "O";
        if(this.view.flxNoToRecords.isVisible) {
          this.view.flxNoToRecords.setVisibility(false);
        }
          // this.view.tbxToAccount.setVisibility(false);
          this.view.tbxToAccount.accessibilityConfig = {
              a11yARIA: {
                  "aria-autocomplete": "list",
                  "aria-expanded": false,
                  "role": "combobox",
                  "aria-labelledby": "lblToKeyDummy",
                  "aria-required": true,
                  "aria-controls": "flxToAccountSegment"
              },
          };
          this.view.flxToTextBox.accessibilityConfig = {
            a11yARIA: {
              tabindex: 0,
              "role":"combobox",
            "aria-expanded": "false",
            "aria-labelledby": "lblToKeyDummy"
            }
          };
      }else if (eventPayload.keyCode === 13) {
          this.fromKeyToCall = true;
      }
  },
    keyPressPurposeCode: function (eventobject, eventPayload) {
        if (eventPayload.keyCode === 9) {
          if (eventPayload.shiftKey) {
            if (this.view.flxPurposeCodeList.isVisible === true) {
              this.hidePurposeCodeDropdown();
            }
          }
        }
    },
    keyPressCurrency: function (eventobject, eventPayload) {
        if (eventPayload.keyCode === 9) {
          if (eventPayload.shiftKey) {
            if (this.view.flxTransferCurrencyList.isVisible === true) {
              this.hideCurrencyDropdown();
            }
          }
        }
    },
    keyPressFrequency: function (eventobject, eventPayload) {
      if (eventPayload.keyCode === 9) {
        if (eventPayload.shiftKey) {
          if (this.view.flxFrequencyList.isVisible === true) {
            this.hideFrequencyDropdown();
            // this.view.flxFrequencyList.accessibilityConfig = {
            //   a11yARIA: {
            //     tabindex: -1,
            //   },
            // };
            // this.view.lblFrequencyDropdownIcon.text = "O";
            // this.view.flxFrequencyDropdown.accessibilityConfig = {
            //   a11yARIA: {
            //     "aria-expanded": false,
            //     "role": "button",
            //     "aria-labelledby": "lblFrequency"
            //   },
            // };
          }
        }
      }
    },
    keyPressTransferDuration: function (eventobject, eventPayload) {
        if (eventPayload.keyCode === 9) {
          if (eventPayload.shiftKey) {
            if (this.view.flxTransferDurationList.isVisible === true) {
              this.view.flxTransferDurationList.setVisibility(false);
              this.view.flxTransferDurationList.accessibilityConfig = {
                a11yARIA: {
                  tabindex: -1,
                },
              };
              this.view.lblTransferDurationDropdownIcon.text = "O";
              this.view.flxTransferDurationDropdown.accessibilityConfig = {
                a11yARIA: {
                  "aria-expanded": false,
                  "role": "button",
                  "aria-labelledby": "lblTransferDuration"
                },
              };
            }
          }
        }
    },  
  setAccessibilityValues: function () {
    try {
      if(kony.application.getCurrentForm.id = "frmUTFP2PTransfer"){
        this.view.tbxPayeeDetail1.accessibilityConfig = {
          a11yARIA: {
            "role": "textbox",
            "aria-labelledby": "lblPayeeDetail1",
          }
        };
        this.view.tbxPayeeDetail2.accessibilityConfig = {
          a11yARIA: {
            "role": "textbox",
            "aria-labelledby": "lblPayeeDetail2",
          },
        };
      }
      this.view.flxFeesPaidByInfoIcon.accessibilityConfig = {
        "a11yLabel": "Read more information about fees paid by",
        a11yARIA: {
          tabindex: 0,
          role:"button"
        }
      };
      this.view.flxPaymentType4InfoIcon.accessibilityConfig = {
        "a11yLabel": "Read more information about other Dues",
        a11yARIA: {
          tabindex: 0,
          role:"button"
        }
      };
      this.view.flxFeesPaidByCloseIcon.accessibilityConfig = {
        "a11yLabel": "Close this information pop-up",
        a11yARIA: {
          tabindex: 0,
          role:"button"
        }
      };
      this.view.flxPaymentMethodInfoIcon.accessibilityConfig = {
        "a11yLabel": "Read more information about payment method",
        a11yARIA: {
          tabindex: 0,
          role:"button"
        }
      };
      this.view.flxPaymentMethodInfoCloseIcon.accessibilityConfig = {
        "a11yLabel": "Close this information pop-up",
        a11yARIA: {
          tabindex: 0,
          role:"button"
        }
      };
      this.view.flxFromTextBox.accessibilityConfig = {
        a11yARIA: {
          tabindex: -1,
          "role":"combobox",
          "aria-expanded": "false"
        }
      };
      this.view.flxToTextBox.accessibilityConfig = {
        a11yARIA: {
          tabindex: -1,
          "role":"combobox",
            "aria-expanded": "false"
        }
      };
        this.view.lblFrequency.accessibilityConfig = {
          a11yLabel: this.view.lblFrequency.text + " " + this.view.lblSelectedFrequency.text,
          a11yARIA: {
            tabindex: -1
          },
        };
        this.view.lblTransferCurrency.accessibilityConfig = {
          a11yLabel: this.view.lblTransferCurrency.text + " " + this.view.lblSelectedTransferCurrency.text,
          a11yARIA: {
            tabindex: -1
          },
        };
        this.view.lblPayeeAddressDetail.accessibilityConfig = {
        "a11yARIA": {
          "tabindex": -1
        }
      };
        this.view.lblSupportingDocuments.accessibilityConfig = {
        "a11yARIA": {
          "tabindex": -1
        }
      };
        this.view.lblSupportingOptional.accessibilityConfig = {
        "a11yARIA": {
          "tabindex": -1
    }
      };
    this.view.flxClearFromText.accessibilityConfig = { "a11yLabel": "Clear From account", a11yARIA: { role: "button" }, };
    this.view.flxPayeeTypeOption1.accessibilityConfig = {
      a11yARIA: {
        "aria-required": true,
        "aria-checked": true,
        "role": "radio",
        "aria-labelledby": "lblPayeeType1"
      },
    };


    this.view.flxPayeeTypeOption2.accessibilityConfig = {
      a11yARIA: {
        "aria-required": true,
        "role": "radio",
        "aria-checked": false,
        "aria-labelledby": "lblPayeeType2"
      },
    };

    this.view.tbxPayeeName.accessibilityConfig = {
      a11yARIA: { role: "textbox", "aria-labelledby": "lblToKeyDummy", "aria-required": true, },
      a11yLabel: this.businessController.getDataBasedOnDataMapping("tbxPayeeName", "placeHolder"),
    };
    this.view.tbxToAccount.accessibilityConfig = {
      a11yARIA: {  "aria-autocomplete": "list",
      "aria-expanded": false,
      "role": "combobox",
      "aria-labelledby": "lblToKeyDummy",
      "aria-required": true,
      "aria-controls": "flxToAccountSegment" },
      a11yLabel: this.businessController.getDataBasedOnDataMapping("tbxToAccount", "placeHolder"),
        }; 
    this.view.flxClearToText.accessibilityConfig = { "a11yLabel": "Clear To account", a11yARIA: { role: "button", }, };
    this.view.flxPaymentTypeOption1.accessibilityConfig = {
      a11yARIA: {
        "aria-required": true,
        "aria-checked": true,
        "role": "radio",
        "aria-labelledby": "lblPaymentType1"
      },
    };
    this.view.flxPaymentTypeOption2.accessibilityConfig = {
      a11yARIA: {
        "aria-required": true,
        "aria-checked": false,
        "role": "radio",
        "aria-labelledby": "lblPaymentType2"
      },
    };
    this.view.flxPaymentTypeOption3.accessibilityConfig = {
      a11yARIA: {
        "aria-required": true,
        "aria-checked": false,
        "role": "radio",
        "aria-labelledby": "lblPaymentType3"
      },
    };
    this.view.flxPaymentTypeOption4.accessibilityConfig = {
      a11yARIA: {
        "aria-required": true,
        "aria-checked": false,
        "role": "radio",
        "aria-labelledby": "lblPaymentType4"
      },
    };

    this.view.flxTransferCurrencyDropdown.accessibilityConfig = {
      a11yARIA: {
        "aria-expanded": false,
        "role": "button",
        "aria-labelledby": "lblTransferCurrency",
        //"aria-required": true
      },
    };
    //this.view.flxPaymentMethodInfoCloseIcon.accessibilityConfig = { a11yARIA: {}, };
    this.view.flxPaymentMethodOption1.accessibilityConfig = {
      a11yARIA: {
        "aria-required": true,
        "aria-checked": true,
        "role": "radio",
        "aria-labelledby": "lblPaymentMethod1"
      },
    };
    this.view.flxPaymentMethodOption2.accessibilityConfig = {
      a11yARIA: {
        "aria-required": true,
        "aria-checked": false,
        "role": "radio",
        "aria-labelledby": "lblPaymentMethod2"
      },
    };
    this.view.flxPaymentMethodOption3.accessibilityConfig = {
      a11yARIA: {
        "aria-required": true,
        "aria-checked": false,
        "role": "radio",
        "aria-labelledby": "lblPaymentMethod3"
      },
    };
    this.view.flxPaymentMethodOption4.accessibilityConfig = {
      a11yARIA: {
        "aria-required": true,
        "aria-checked": false,
        "role": "radio",
        "aria-labelledby": "lblPaymentMethod4"
      },
    };
    this.view.flxFrequencyDropdown.accessibilityConfig = {
      a11yARIA: {
        "aria-expanded": false,
        "role": "button",
        "aria-labelledby": "lblFrequency"
      },
    };
    this.view.flxTransferDurationDropdown.accessibilityConfig = {
      a11yARIA: {
        "aria-expanded": false,
        "role": "button",
        "aria-labelledby": "lblTransferDuration"
      },
    };
    this.view.calStartDate.accessibilityConfig = { a11yARIA: { "aria-required": true, "aria-labelledby": "lblStartDate", }, };
    this.view.calEndDate.accessibilityConfig = { a11yARIA: { "aria-required": true, "aria-labelledby": "lblEndDate", }, };
    // this.view.flxFeesPaidByOption1.accessibilityConfig = {
    //   a11yARIA: {
    //     "aria-required": true,
    //     "aria-checked": true,
    //     "role": "radio",
    //     "aria-labelledby": "lblFeesPaidBy1"
    //   },
    // };
    // this.view.flxFeesPaidByOption2.accessibilityConfig = {
    //   a11yARIA: {
    //     "aria-required": true,
    //     "aria-checked": false,
    //     "role": "radio",
    //     "aria-labelledby": "lblFeesPaidBy2"
    //   },
    // };
    // this.view.flxFeesPaidByOption3.accessibilityConfig = {
    //   a11yARIA: {
    //     "aria-required": true,
    //     "aria-checked": false,
    //     "role": "radio",
    //     "aria-labelledby": "lblFeesPaidBy3"
    //   },
    // };

    this.view.flxChevron.accessibilityConfig = {
      "a11yLabel": "Payee Address Details",
      a11yARIA: {
        "role": "button",
        "aria-expanded": false,
      },
    };
    this.view.lbxAddressField7.accessibilityConfig = {
      a11yARIA: {
        "aria-labelledby": "lblAddressField7",
      },
        }; 
    this.view.lbxAddressField6.accessibilityConfig = {
      a11yARIA: {
        "aria-labelledby": "lblAddressField6",
      },
        };  
        this.view.btn1.accessibilityConfig = { a11yARIA: { role: "button", }, };
        this.view.flxAttachDocumentsIcon.accessibilityConfig = {
            a11yLabel: "Attach documents",
             a11yARIA: {
                 role: "button", 
                 "aria-labelledby": "lblSupportingDocuments" 
                 }, 
                 };  
    this.view.btn2.accessibilityConfig = { a11yARIA: { role: "button", }, };
    this.view.flxPayeeType.accessibilityConfig = {
      a11yLabel:"Recipient type",
      a11yARIA: {
        role: "radiogroup",
        tabindex: -1,
      },
    };
    this.view.flxPaymentMethodOptions.accessibilityConfig = {
      a11yLabel:"Payment method",
      a11yARIA: {
        role: "radiogroup",
        tabindex: -1,
      },
    };
    this.view.flxFeesPaidByOptions.accessibilityConfig = {
      a11yLabel:"Fees Paid by",
      a11yARIA: {
        role: "radiogroup",
        tabindex: -1,
      },
    };
    this.view.flxPaymentAmountTypeOptions.accessibilityConfig = {
      a11yARIA: {
        role: "radiogroup",
        tabindex: -1,
      },

    };
      var scope = this;
        scope.view.btn1.accessibilityConfig = {
          a11yLabel: "Cancel money transfer",
      a11yARIA: {
        "role": "button",
  },
    };
        scope.view.btn2.accessibilityConfig = {
          a11yLabel: "Continue to Confirmation Screen",
      a11yARIA: {
        "role": "button",
      },
    };
        scope.view.btnSearch.accessibilityConfig = {
      a11yARIA: {
        "role": "button",
      },
    };
    this.view.lblFromKey.accessibilityConfig = {
      a11yARIA: { tabindex: -1 },
    };
    this.view.lblToKey.accessibilityConfig = {
      a11yARIA: { tabindex: -1 },
    };
    this.view.lblNoFromRecordMessage.accessibilityConfig = {
      a11yARIA: { tabindex: -1 },
    };
    this.view.lblNoFromRecordAction.accessibilityConfig = {
      a11yARIA: { tabindex: -1 },
    };
    this.view.lblNoToRecordMessage.accessibilityConfig = {
      a11yARIA: { tabindex: -1 },
    };

    this.view.lblAccountNumberKey.accessibilityConfig = {
      a11yARIA: { tabindex: -1 },
    };
    this.view.lblReEnterAccountNumberKey.accessibilityConfig = {
      a11yARIA: { tabindex: -1 },
    };
    this.view.lblPayeeDetail1.accessibilityConfig = {
      a11yARIA: { tabindex: -1 },
    };
    this.view.lblPayeeDetail2.accessibilityConfig = {
      a11yARIA: { tabindex: -1 },
    };
    this.view.lblPayeeDetail3.accessibilityConfig = {
      a11yARIA: { tabindex: -1 },
    };
    this.view.lblPayeeDetail4.accessibilityConfig = {
      a11yARIA: { tabindex: -1 },
    };
    this.view.lblPayeeDetail5.accessibilityConfig = {
      a11yARIA: { tabindex: -1 },
    };
    this.view.lblPayeeDetail6.accessibilityConfig = {
      a11yARIA: { tabindex: -1 },
    };
    this.view.lblPayeeDetail7.accessibilityConfig = {
      a11yARIA: { tabindex: -1 },
    };
    this.view.lblPayeeDetail8.accessibilityConfig = {
      a11yARIA: { tabindex: -1 },
    };
    this.view.lblAmount.accessibilityConfig = {
      a11yARIA: { tabindex: -1 },
    };
    this.view.lblFXRate.accessibilityConfig = {
      a11yARIA: { tabindex: -1 },
    };
    this.view.lblExchangeRate.accessibilityConfig = {
      a11yARIA: { tabindex: -1 },
    };
    this.view.lblPaymentMethod.accessibilityConfig = {
      a11yARIA: { tabindex: -1 },
    };
    this.view.lblStartDate.accessibilityConfig = {
      a11yARIA: { tabindex: -1 },
    };
    this.view.lblEndDate.accessibilityConfig = {
      a11yARIA: { tabindex: -1 },
    };
    this.view.lblRecurrences.accessibilityConfig = {
      a11yARIA: { tabindex: -1 },
    };
    this.view.lblFeesPaidBy.accessibilityConfig = {
      a11yARIA: { tabindex: -1 },
    };
    this.view.lblIntermediaryBic.accessibilityConfig = {
      a11yARIA: { tabindex: -1 },
    };
    this.view.lblE2EReference.accessibilityConfig = {
      a11yARIA: { tabindex: -1 },
    };
    this.view.lblNotes.accessibilityConfig = {
      a11yARIA: { tabindex: -1 },
    };
    this.view.lblAddressField1.accessibilityConfig = {
      a11yARIA: { tabindex: -1 },
    };
    this.view.lblAddressField2.accessibilityConfig = {
      a11yARIA: { tabindex: -1 },
    };
    this.view.lblAddressField3.accessibilityConfig = {
      a11yARIA: { tabindex: -1 },
    };
    this.view.lblAddressField4.accessibilityConfig = {
      a11yARIA: { tabindex: -1 },
    };
    this.view.lblAddressField5.accessibilityConfig = {
      a11yARIA: { tabindex: -1 },
    };
    this.view.lblAddressField6.accessibilityConfig = {
      a11yARIA: { tabindex: -1 },
    };
    this.view.lblAddressField7.accessibilityConfig = {
      a11yARIA: { tabindex: -1 },
    };
    this.view.lblAddressField8.accessibilityConfig = {
      a11yARIA: { tabindex: -1 },
    };
    this.view.lblPayeeOptional.accessibilityConfig = {
      a11yARIA: { tabindex: -1 },
    };
    this.view.lblSupportingOptional.accessibilityConfig = {
      a11yARIA: { tabindex: -1 },
    };
    this.view.lblLookupTitle.accessibilityConfig = {
      a11yARIA: { tabindex: -1 },
      tagName: "h2"
    };
    this.view.lblLookupDescription.accessibilityConfig = {
      a11yARIA: { tabindex: -1 },
    };
    this.view.lblSearchField1.accessibilityConfig = {
      a11yARIA: { tabindex: -1 },
    };
    this.view.lblSearchField2.accessibilityConfig = {
      a11yARIA: { tabindex: -1 },
    };
    this.view.lblSearchField3.accessibilityConfig = {
      a11yARIA: { tabindex: -1 },
    };
    this.view.lblSearchField4.accessibilityConfig = {
      a11yARIA: { tabindex: -1 },
    };
      this.view.lblPaymentType4.accessibilityConfig = {
        "a11yLabel": "Others Amount",
        a11yARIA: {
          tabindex: -1
        },
      };
      this.view.tbxFromAccount.accessibilityConfig = {
        a11yARIA: { 
          "aria-autocomplete": "list", 
          "aria-expanded": false, 
          "role": "combobox", 
          "aria-labelledby": "lblFromKeyDummy", 
          "aria-required": true, 
          "aria-controls": "flxFromAccountSegment"
        },
      };
      document.getElementsByTagName("input")[0].removeAttribute("aria-placeholder");
      this.view.tbxToAccount.accessibilityConfig = {
        a11yARIA: {
          "aria-autocomplete": "list",
          "aria-expanded": false,
          "role": "combobox",
          "aria-labelledby": "lblToKeyDummy",
          "aria-required": true,
          "aria-controls": "flxToAccountSegment"
        },
      };
      this.view.tbxRecurrences.accessibilityConfig = {
        a11yARIA: {
          "aria-required": true,
          "role": "textbox",
          "aria-labelledby": "lblRecurrences",
        },
      };
      this.view.lblRecurrences.accessibilityConfig = {
        a11yARIA: { tabindex: -1 },

      };
      this.view.tbxAccountNumber.accessibilityConfig = {
        a11yARIA: {
          "aria-required": true,
          "role": "textbox",
          "aria-labelledby": "lblAccountNumberKey",
        },
      };
      this.view.tbxReEnterAccountNumber.accessibilityConfig = {
        a11yARIA: {
          "aria-required": true,
          "role": "textbox",
          "aria-labelledby": "lblReEnterAccountNumberKey",
        },
      };
      if (kony.application.getCurrentForm.id = "frmUTFP2PTransfer") {
        this.view.tbxPayeeDetail1.accessibilityConfig = {
          a11yARIA: {
            "role": "textbox",
            "aria-labelledby": "lblPayeeDetail1",
          },
        };
        this.view.tbxPayeeDetail2.accessibilityConfig = {
          a11yARIA: {
            "role": "textbox",
            "aria-labelledby": "lblPayeeDetail2",
          },
        };
      }
      this.view.tbxPayeeDetail3.accessibilityConfig = {
        a11yARIA: {
          "role": "textbox",
          "aria-labelledby": "lblPayeeDetail3",
        },
      };
      this.view.tbxPayeeDetail4.accessibilityConfig = {
        a11yARIA: {
          "role": "textbox",
          "aria-labelledby": "lblPayeeDetail4",
        },
      };
      this.view.tbxAmount.accessibilityConfig = {
        a11yARIA: {
          "aria-required": true,
          "role": "textbox",
          "aria-labelledby": "lblAmount",
        },
      };
      this.view.tbxPaymentAmount4.accessibilityConfig = {
        a11yARIA: {
          "role": "textbox",
          "aria-labelledby": "lblPaymentType4",
        },
      };
      this.view.tbxFXRate.accessibilityConfig = {
        a11yARIA: {
          "role": "textbox",
          "aria-labelledby": "lblFXRate",
        },
      };
      this.view.tbxRecurrences.accessibilityConfig = {
        a11yARIA: {
          "aria-required": true,
          "role": "textbox",
          "aria-labelledby": "lblRecurrences",
        },
      };
      this.view.tbxIntermediaryBic.accessibilityConfig = {
        a11yARIA: {
          "role": "textbox",
          "aria-labelledby": "lblIntermediaryBic",
        },
      };
        this.view.tbxE2EReference.accessibilityConfig = {
          a11yARIA: {
            "role": "textbox",
            "aria-labelledby": "lblE2EReference",
          },
        };
      this.view.txtNotes.accessibilityConfig = {
        a11yARIA: {
          "role": "textbox",
          "aria-labelledby": "lblNotes",
          "aria-multiline": true,
        },
      };
      this.view.tbxAddressField1.accessibilityConfig = {
        a11yARIA: {
          "role": "textbox",
          "aria-labelledby": "lblAddressField1",
        },
      };
      this.view.tbxAddressField2.accessibilityConfig = {
        a11yARIA: {
          "role": "textbox",
          "aria-labelledby": "lblAddressField2",
        },
      };
      this.view.tbxAddressField3.accessibilityConfig = {
        a11yARIA: {
          "role": "textbox",
          "aria-labelledby": "lblAddressField3",
        },
      };
      this.view.tbxAddressField4.accessibilityConfig = {
        a11yARIA: {
          "role": "textbox",
          "aria-labelledby": "lblAddressField4",
        },
      };
      this.view.tbxAddressField5.accessibilityConfig = {
        a11yARIA: {
          "role": "textbox",
          "aria-labelledby": "lblAddressField5",
        },
      };
      this.view.tbxAddressField8.accessibilityConfig = {
        a11yARIA: {
          "role": "textbox",
          "aria-labelledby": "lblAddressField8",
        },
      };
      this.view.txtBoxSearchField1.accessibilityConfig = {
        a11yARIA: {
          "role": "textbox",
          "aria-labelledby": "lblSearchField1",
        },
      };
      this.view.txtBoxSearchField2.accessibilityConfig = {
        a11yARIA: {
          "role": "textbox",
          "aria-labelledby": "lblSearchField2",
        },
      };
      this.view.txtBoxSearchField3.accessibilityConfig = {
        a11yARIA: {
          "role": "textbox",
          "aria-autocomplete":"country",
          "aria-labelledby": "lblSearchField3",
        },
      };
      this.view.txtBoxSearchField4.accessibilityConfig = {
        a11yARIA: {
          "role": "textbox",
          "aria-autocomplete":"address-level2",
          "aria-labelledby": "lblSearchField4",
        },
      };

      this.view.flxAttachDocumentError.accessibilityConfig = {
        a11yARIA: {
          "role": "alert",
          "tabindex": -1
        }
      };

      this.view.flxFeesPaidByInfo.accessibilityConfig = {
        a11yARIA: {
          "role": "dialog",
          "tabindex": -1
        }
      };
      this.view.tbxPayeeBicInput.accessibilityConfig = {
        a11yARIA: {
          "role": "textbox",
          "aria-labelledby": "lblPayeeBicKey",
        }
      };
      this.view.tbxLEIInput.accessibilityConfig = {
        a11yARIA: {
          "role": "textbox",
          "aria-labelledby": "lblLEIKey",
        }
      };
      this.view.tbxAddressField9.accessibilityConfig = {
        a11yARIA: {
          "role": "textbox",
          "aria-labelledby": "lblAddressField9",
        }
      };
      this.view.tbxAddressField10.accessibilityConfig = {
        a11yARIA: {
          "role": "textbox",
          "aria-labelledby": "lblAddressField10",
        }
      };
      this.view.tbxAddressField11.accessibilityConfig = {
        a11yARIA: {
          "role": "textbox",
          "aria-labelledby": "lblAddressField11",
        }
      };
      this.view.flxInfoClickable.accessibilityConfig = {
        "a11yLabel": "Read more information about payee address details",
        a11yARIA: {
          tabindex: 0,
          role:"button"
        }
      };
      this.view.flxInfoCloseIcon.accessibilityConfig = {
        "a11yLabel": "Close this information pop-up",
        a11yARIA: {
          tabindex: 0,
          role:"button"
        }
      };
    }

    catch (err) {
      var errorObj = {
        "level": "ComponentController",
        "method": "setAccessibilityValues",
        "error": err
      };
      scope.onError(errorObj);
    }
  },
    setComponentUITextboxPlaceholder: function () {
      var scope = this;
      try {
        this.view.tbxFromAccount.placeholder = this.businessController.getDataBasedOnDataMapping("tbxFromAccount", "placeHolder");
        this.view.tbxToAccount.placeholder = this.businessController.getDataBasedOnDataMapping("tbxToAccount", "placeHolder");
        this.view.tbxAccountNumber.placeholder = this.businessController.getDataBasedOnDataMapping("tbxAccountNumber", "placeHolder");
        this.view.tbxReEnterAccountNumber.placeholder = this.businessController.getDataBasedOnDataMapping("tbxReEnterAccountNumber", "placeHolder");
        this.view.tbxPayeeName.placeholder = this.businessController.getDataBasedOnDataMapping("tbxPayeeName", "placeHolder");
        this.view.tbxPayeeDetail1.placeholder = this.businessController.getDataBasedOnDataMapping("tbxPayeeDetail1", "placeHolder");
        this.view.tbxPayeeDetail2.placeholder = this.businessController.getDataBasedOnDataMapping("tbxPayeeDetail2", "placeHolder");
        this.view.tbxPayeeDetail3.placeholder = this.businessController.getDataBasedOnDataMapping("tbxPayeeDetail3", "placeHolder");
        this.view.tbxPayeeDetail4.placeholder = this.businessController.getDataBasedOnDataMapping("tbxPayeeDetail4", "placeHolder");
        this.view.tbxPayeeDetail6.placeholder = this.businessController.getDataBasedOnDataMapping("tbxPayeeDetail6", "placeHolder");
        this.view.tbxPayeeDetail7.placeholder = this.businessController.getDataBasedOnDataMapping("tbxPayeeDetail7", "placeHolder");
        this.view.tbxAmount.placeholder = this.businessController.getDataBasedOnDataMapping("tbxAmount", "placeHolder");
        this.view.tbxPaymentAmount4.placeholder = this.businessController.getDataBasedOnDataMapping("tbxPaymentAmount4", "placeHolder");
        this.view.tbxRecurrences.placeholder = this.businessController.getDataBasedOnDataMapping("tbxRecurrences", "placeHolder");
        this.view.tbxIntermediaryBic.placeholder = this.businessController.getDataBasedOnDataMapping("tbxIntermediaryBic", "placeHolder");
        this.view.tbxE2EReference.placeholder = this.businessController.getDataBasedOnDataMapping("tbxE2EReference", "placeHolder");
        this.view.txtNotes.placeholder = this.businessController.getDataBasedOnDataMapping("txtNotes", "placeHolder");
        this.view.tbxAddressField1.placeholder = this.businessController.getDataBasedOnDataMapping("tbxAddressField1", "placeHolder");
        this.view.tbxAddressField2.placeholder = this.businessController.getDataBasedOnDataMapping("tbxAddressField2", "placeHolder");
        this.view.tbxAddressField3.placeholder = this.businessController.getDataBasedOnDataMapping("tbxAddressField3", "placeHolder");
        this.view.tbxAddressField4.placeholder = this.businessController.getDataBasedOnDataMapping("tbxAddressField4", "placeHolder");
        this.view.tbxAddressField5.placeholder = this.businessController.getDataBasedOnDataMapping("tbxAddressField5", "placeHolder");
        this.view.tbxAddressField8.placeholder = this.businessController.getDataBasedOnDataMapping("tbxAddressField8", "placeHolder");
        this.view.txtBoxSearchField1.placeholder = this.businessController.getDataBasedOnDataMapping("txtBoxSearchField1", "placeHolder");
        this.view.txtBoxSearchField2.placeholder = this.businessController.getDataBasedOnDataMapping("txtBoxSearchField2", "placeHolder");
        this.view.txtBoxSearchField3.placeholder = this.businessController.getDataBasedOnDataMapping("txtBoxSearchField3", "placeHolder");
        this.view.txtBoxSearchField4.placeholder = this.businessController.getDataBasedOnDataMapping("txtBoxSearchField4", "placeHolder");
        this.view.tbxBankClearingLookupSearch1.placeholder = this.businessController.getDataBasedOnDataMapping("tbxBankClearingLookupSearch1", "placeHolder");
        this.view.tbxBankClearingLookupSearch2.placeholder = this.businessController.getDataBasedOnDataMapping("tbxBankClearingLookupSearch2", "placeHolder");
        this.view.tbxBankClearingLookupSearch3.placeholder = this.businessController.getDataBasedOnDataMapping("tbxBankClearingLookupSearch3", "placeHolder");
        this.view.tbxPayeeBicInput.placeholder = this.businessController.getDataBasedOnDataMapping("tbxPayeeBicInput", "placeHolder");
        this.view.tbxLEIInput.placeholder = this.businessController.getDataBasedOnDataMapping("tbxLEIInput", "placeHolder");
        this.view.tbxAddressField9.placeholder = this.businessController.getDataBasedOnDataMapping("tbxAddressField9", "placeHolder");
        this.view.tbxAddressField10.placeholder = this.businessController.getDataBasedOnDataMapping("tbxAddressField10", "placeHolder");
        this.view.tbxAddressField11.placeholder = this.businessController.getDataBasedOnDataMapping("tbxAddressField11", "placeHolder");
      } catch (err) {
        var errorObj = {
          "level": "ComponentController",
          "method": "setComponentUITextboxPlaceholder",
          "error": err
        };
        scope.onError(errorObj);
      }
    },
    setComponentUIButtonTextAndTooltip: function () {
      var scope = this;
      try {
        scope.view.btn1.text = scope.businessController.getDataBasedOnDataMapping("btn1", "text");
        //scope.view.btn1.toolTip = scope.businessController.getDataBasedOnDataMapping("btn1", "toolTip");
        scope.view.btn2.text = scope.businessController.getDataBasedOnDataMapping("btn2", "text");
       // scope.view.btn2.toolTip = scope.businessController.getDataBasedOnDataMapping("btn2", "toolTip");
        scope.view.btnSearch.text = scope.businessController.getDataBasedOnDataMapping("btnSearch", "text");
        scope.view.btnSearch.toolTip = scope.businessController.getDataBasedOnDataMapping("btnSearch", "toolTip");
      } catch (err) {
        var errorObj = {
          "level": "ComponentController",
          "method": "setComponentUIButtonTextAndTooltip",
          "error": err
        };
        scope.onError(errorObj);
      }
    },
    /**
    * setDropdownValues
    * @api : setDropdownValues
    * set values in dropdown
    * @return : NA
    */
    setDropdownValues: function (seg, listValues, lblSelectedValue) {
      var scope = this;
      try {
        var segmentData = [];
        if (listValues) {
          seg.widgetDataMap = {
            "lblListValue": "value",
            "selectedKey": "key"
          };
          for (key in listValues) {
            segmentData.push({
              "key": key,
              "value": scope.businessController.getDataBasedOnDataMapping(key)
            });
          }
          lblSelectedValue.text = segmentData[0]["value"];
          seg.setData(segmentData);
        }
      } catch (err) {
        var errorObj = {
          "level": "ComponentController",
          "method": "setDropdownValues",
          "error": err
        };
        scope.onError(errorObj);
      }
    },
    setCurrencyDropdownValues: function (seg, listValues) {
      var scope = this;
      try {
        var scope = this;
        scope.view.flxTransferCurrencyDropdown.setEnabled(true);
        scope.view.flxTransferCurrencyDropdown.skin = "ICSknFlxffffffBordere3e3e31pxRadius3px";
        var segmentData = [];
        if (!scope.isEmptyNullOrUndefined(listValues)) {
          seg.widgetDataMap = {
            "lblListValue": "value",
            "selectedKey": "key"
          };
          for (key in listValues) {
            var currSymbol = scope.businessController.getCurrencySymbol(listValues[key]);
            segmentData.push({
              "key": key,
              "value": currSymbol + " " + listValues[key],
              "symbol": currSymbol
            })
          }
          seg.setData(segmentData);
          if (Object.keys(listValues).length === 1 && scope.context.transferFlow !== "Repeat" && scope.context.transferFlow !== "Edit") {
            scope.context.transferFlow = "";
            scope.view.flxTransferCurrencyDropdown.setEnabled(false);
            scope.view.flxTransferCurrencyDropdown.skin = "ICSknFlxDisabled";
            scope.view.lblSelectedTransferCurrency.text = segmentData[0].value;
            scope.view.lblSelectedCurrencySymbol.text = segmentData[0].symbol;
            scope.view.lblAmount.accessibilityConfig = {
              "a11yLabel" : "Amount: "+ segmentData[0].symbol
            }
            scope.businessController.storeInCollection({ "transactionCurrency": segmentData[0].key });
          }
        }
        this.view.lblTransferCurrency.accessibilityConfig = {
          a11yLabel: this.view.lblTransferCurrency.text + " " + this.view.lblSelectedTransferCurrency.text,
          a11yARIA: {
            tabindex: -1
          },
        };
        if (this.context.transferFlow === "Edit" || this.context.transferFlow === "EditModify") {
          this.view.flxTransferCurrency.setEnabled(false);
          this.view.flxTransferCurrencyDropdown.skin = "ICSknFlxDisabled";
        }
      } catch (err) {
        var errorObj = {
          "level": "ComponentController",
          "method": "setCurrencyDropdownValues",
          "error": err
        };
        scope.onError(errorObj);
      }
    },
    setClearingIdentifierDropdownValues: function (clearingIdentifierCodes) {
      try {
        this.view.flxPayeeDetail5Dropdown.setEnabled(true);
        this.view.flxPayeeDetail5Dropdown.skin = "ICSknFlxffffffBordere3e3e31pxRadius3px";
        this.view.lblSelectedPayeeDetail5.skin = this.labelSkin;
        var segmentData = [
          {
              key: "0",
              value: kony.i18n.getLocalizedString("i18n.common.none"),
          },
        ];
        if (!this.isEmptyNullOrUndefined(clearingIdentifierCodes)) {
          this.view.segPayeeDetail5List.widgetDataMap = {
            "lblValue": "value",
            "selectedKey": "key"
          };
          clearingIdentifierCodes.forEach((clrIdCode) => {
            segmentData.push({
                key: clrIdCode,
                value: clrIdCode,
            });
          });
          this.view.segPayeeDetail5List.setData(segmentData);
          let dropdownHeight = clearingIdentifierCodes.length*40;
          if (dropdownHeight > 200) {
            dropdownHeight = 200;
          }
          this.view.flxPayeeDetail5List.height = dropdownHeight+"px";
          if (clearingIdentifierCodes.length === 1 && this.context.transferFlow !== "Repeat" && this.context.transferFlow !== "Edit") {
            // this.context.transferFlow = "";
            this.view.flxPayeeDetail5Dropdown.setEnabled(false);
            this.view.flxPayeeDetail5Dropdown.accessibilityConfig = {
              a11yLabel: this.view.lblPayeeDetail5.text+ " "+this.view.lblSelectedPayeeDetail5.text,
              a11yARIA: {
                "aria-expanded": false,
                "role": "button",
              },
            }
            this.view.flxPayeeDetail5Dropdown.skin = "ICSknFlxDisabled";
            this.view.lblSelectedPayeeDetail5.text = segmentData[0].value;
            this.view.lblSelectedPayeeDetail5.skin = this.valueSkin;
            this.businessController.storeInCollection({ 
              "clearingIdentifierCode": segmentData[0].key.split("-")[0].trim() 
            });
          }
        }
        this.view.lblPayeeDetail5.accessibilityConfig = {
          a11yLabel: this.view.lblPayeeDetail5.text + " " + this.view.lblSelectedPayeeDetail5.text,
          a11yARIA: {
            tabindex: -1
          },
        };
      } catch (err) {
        var errorObj = {
          "level": "ComponentController",
          "method": "setClearingIdentifierDropdownValues",
          "error": err
        };
        this.onError(errorObj);
      }
    },
    setPurposeCodeDropdownValues: function (purposeCodes) {
      try {
        this.view.flxPurposeCodeDropdown.setEnabled(true);
        this.view.flxPurposeCodeDropdown.skin = "ICSknFlxffffffBordere3e3e31pxRadius3px";
        this.view.lblSelectedPurposeCode.skin = this.labelSkin;
        var segmentData = [
          {
            key: "0",
            value: kony.i18n.getLocalizedString("i18n.common.none"),
          },
        ];
        if (!this.isEmptyNullOrUndefined(purposeCodes)) {
          this.view.segPurposeCodeList.widgetDataMap = {
            "lblValue": "value",
            "selectedKey": "key"
          };
          purposeCodes.forEach((purposeCode) => {
            segmentData.push({
                key: purposeCode,
                value: purposeCode,
            });
          });
          this.view.segPurposeCodeList.setData(segmentData);
          let dropdownHeight = purposeCodes.length*40;
          if (dropdownHeight > 200) {
            dropdownHeight = 200;
          }
          this.view.flxPurposeCodeList.height = dropdownHeight+"px";
          if (purposeCodes.length === 1 && this.context.transferFlow !== "Repeat" && this.context.transferFlow !== "Edit") {
            this.context.transferFlow = "";
            this.view.flxPurposeCodeDropdown.setEnabled(false);
            this.view.flxPurposeCodeDropdown.skin = "ICSknFlxDisabled";
            this.view.lblSelectedPurposeCode.text = segmentData[0].value;
            this.view.lblSelectedPurposeCode.skin = this.valueSkin;
            this.businessController.storeInCollection({ "purposeCode": segmentData[0].key });
          }
        }
        this.view.lblPurposeCode.accessibilityConfig = {
          a11yLabel: this.view.lblPurposeCode.text + " " + this.view.lblSelectedPurposeCode.text,
          a11yARIA: {
            tabindex: -1
          },
        };
      } catch (err) {
        var errorObj = {
          "level": "ComponentController",
          "method": "setPurposeCodeDropdownValues",
          "error": err
        };
        this.onError(errorObj);
      }
    },
    /**
     * @api : setPayeeField
     * used to show the payee type fields
     * @return : NA
     */
    setPayeeField: function (payeeType) {
      var scope = this;
      scope.resetFrequencyFieldVisibility();
      this.view.flxErrorMessage.setVisibility(false);
      try {
        if (payeeType === "Existing Payee") {
          this.view.lblPayeeTypeOption1.text = "M";
          this.view.flxPayeeVerify.isVisible = true;
          if(this.context.transferFlow !== "Modify")
          this.setDefaultPayeeVerificationConfigs();
          this.view.flxPayeeDetailRow3.setVisibility(false);
          this.view.flxPayeeDetailRow4.setVisibility(false);
          this.view.flxFrequencyDropdown.setEnabled(true);
          this.view.flxFrequencyDropdown.skin = "ICSknFlxffffffBordere3e3e31pxRadius3px";
          this.view.flxPayeeTypeOption1.accessibilityConfig = {
            a11yARIA: {
              "aria-required": true,
              "aria-checked": true,
              "role": "radio",
              "aria-labelledby": "lblPayeeType1"
            },
          };
          this.view.lblPayeeTypeOption2.text = "L";
          this.view.flxPayeeTypeOption2.accessibilityConfig = {
            a11yARIA: {
              "aria-required": true,
              "role": "radio",
              "aria-checked": false,
              "aria-labelledby": "lblPayeeType2"
            },
          };
          this.view.lblPayeeTypeOption1.skin = this.enabledRadioSkin;
          this.view.lblPayeeTypeOption2.skin = this.enabledRadioSkin;
          this.view.flxToList.setVisibility(true);
          this.view.flxPayeeNameTextBox.setVisibility(false);
          this.view.flxAccountNumberField.setVisibility(false);
          this.view.flxPayeeField.skin = "slFbox";
          this.view.flxPayeeDetailWarning.setVisibility(false);
          this.view.lblLookUp.setVisibility(false);
          this.view.lblLookUp2.setVisibility(false);
          this.view.flxLookUp.setVisibility(false);
          this.view.flxLookUp2.setVisibility(false);
          this.view.flxPayeeDetails.left = "0%";
          this.view.flxPayeeDetails.width = "100%";
          for (i = 1; i <= 4; i++) {
            scope.view["tbxPayeeDetail" + i].setEnabled(false);
            if (kony.application.getCurrentBreakpoint() === 640) {
              scope.view["tbxPayeeDetail" + i].skin = "ICSknTbxDisabledSSPreg42424213px";
            } else {
              scope.view["tbxPayeeDetail" + i].skin = "ICSknTbxDisabledSSPreg42424215px";
            }
            scope.view["tbxPayeeDetail" + i].text = "";
          }
          for (i = 1; i <= 11; i++) {
            if (i === 6 || i === 7) continue;
            scope.view["tbxAddressField" + i].setEnabled(false);
            if (kony.application.getCurrentBreakpoint() === 640) {
              scope.view["tbxAddressField" + i].skin = "ICSknTbxDisabledSSPreg42424213px";
            } else {
              scope.view["tbxAddressField" + i].skin = "ICSknTbxDisabledSSPreg42424215px";
            }
            scope.view["tbxAddressField" + i].text = "";
          }
          scope.view.tbxPayeeBicInput.setEnabled(false);
          scope.view.tbxLEIInput.setEnabled(false);
          scope.view.tbxPayeeBicInput.text = "";
          scope.view.tbxLEIInput.text = "";
          scope.view.tbxPayeeBicInput.skin = "ICSknTbxDisabledSSPreg42424215px";
          scope.view.tbxLEIInput.skin = "ICSknTbxDisabledSSPreg42424215px";
          scope.view.lbxAddressField6.setEnabled(false);
          scope.view.lbxAddressField6.skin = "ICSknTbxDisabledSSPreg42424215px";
          scope.view.lbxAddressField6.selectedKey = null;
          //scope.view.lbxAddressField7.setEnabled(false);
          // scope.view.lbxAddressField7.skin = "ICSknLbxSSP42424215PxBordere3e3e3Disabled";
          //scope.view.lbxAddressField7.selectedKey = null;
          scope.view.lblToRecordField1.setVisibility(false);
          scope.view.lblToRecordField2.setVisibility(false);
          scope.view.flxBankName.setVisibility(false);
		  scope.view.lblVerifiedPayee.setVisibility(false);												   
          scope.view.tbxToAccount.text = "";
          scope.view.tbxToAccount.setVisibility(true);
          scope.view.tbxToAccount.accessibilityConfig = {
            a11yARIA: {
                "aria-autocomplete": "list",
                "aria-expanded": true,
                "role": "combobox",
                "aria-labelledby": "lblToKeyDummy",
                "aria-required": true,
                "aria-controls": "flxToAccountSegment"
            },
        };
          scope.view.flxToAccountSegment.setVisibility(false);
          scope.view.flxNoToRecords.setVisibility(false);
          scope.view.flxPayeeDetail2.setVisibility(scope.context.transferType === "Pay a Person");
          scope.view.flxPayeeDetail5.setVisibility(false);
          if (this.context.transferType === "Domestic Transfer" || this.context.transferType === "International Transfer") {
            scope.view.PayeeIdentification.disableInputFields();
            scope.view.PayeeIdentification.setContext(this.collectionObj.Collection);
          }
        } else if (payeeType === "New Payee") {
          this.view.flxPayeeVerify.isVisible = true;
          this.view.lblPayeeTypeOption1.text = "L";
          if(this.context.transferFlow !== "Modify")
          this.setDefaultPayeeVerificationConfigs();
          this.view.flxFrequencyDropdown.setEnabled(false);
          this.view.flxFrequencyDropdown.skin = "ICSknFlxDisabled";
          this.view.lblPayeeTypeOption1.skin = this.enabledRadioSkin;
          this.view.flxPayeeTypeOption1.accessibilityConfig = {
            a11yARIA: {
              "aria-required": true,
                "aria-checked": false,
              "aria-labelledby": "lblPayeeType1",
              "role": "radio",
            },
          };
          this.view.lblPayeeTypeOption2.text = "M";
          this.view.flxPayeeTypeOption2.accessibilityConfig = {
            a11yARIA: {
              "aria-required": true,
                "aria-checked": true,
              "aria-labelledby": "lblPayeeType2",
              "role": "radio",
            },
          };
          this.view.lblPayeeTypeOption2.skin = this.enabledRadioSkin;
          this.view.flxToList.setVisibility(false);
          this.view.tbxPayeeName.text = "";
          this.view.tbxAccountNumber.text = "";
          this.view.tbxReEnterAccountNumber.text = "";
          this.view.flxPayeeNameTextBox.setVisibility(true);
          this.view.flxAccountNumberField.setVisibility(true);
          this.view.flxPayeeField.skin = "slFboxBGf8f7f8B0";
          this.view.flxPayeeDetailWarning.setVisibility(true);
          this.view.lblLookUp.setVisibility(scope.context.transferType === "Domestic Transfer" || scope.context.transferType === "International Transfer");
          this.view.lblLookUp2.setVisibility(scope.context.transferType === "Domestic Transfer" || scope.context.transferType === "International Transfer");
          // Hiding the lookup option for DAC testing
          if (OLBConstants.CLIENT_PROPERTIES.HIDE_UTF_SWIFT_LOOKUP === "true") {
            this.view.flxLookUp.setVisibility(false);
          } else {
            this.view.flxLookUp.setVisibility(scope.context.transferType === "Domestic Transfer" || scope.context.transferType === "International Transfer");
          }
          this.view.flxLookUp2.setVisibility(scope.context.transferType === "Domestic Transfer" || scope.context.transferType === "International Transfer");
          if (kony.application.getCurrentBreakpoint() === 640) {
            this.view.flxPayeeDetails.left = "3%";
            this.view.flxPayeeDetails.width = "94%";
          } else {
            this.view.flxPayeeDetails.left = "1.5%";
            this.view.flxPayeeDetails.width = "97%";
          }
          for (i = 1; i <= 4; i++) {
            scope.view["tbxPayeeDetail" + i].setEnabled(true);
            if (kony.application.getCurrentBreakpoint() === 640) {
              scope.view["tbxPayeeDetail" + i].skin = "ICSknTxtE3E3E3Border1pxRad2px424242SSPRegular13px";
            } else {
              scope.view["tbxPayeeDetail" + i].skin = "ICSknTxtE3E3E3Border1px424242SSPRegular15px";
            }
            scope.view["tbxPayeeDetail" + i].text = "";
          }
          for (i = 1; i <= 11; i++) {
            if (i === 6 || i === 7) continue;
            scope.view["tbxAddressField" + i].setEnabled(true);
            if (kony.application.getCurrentBreakpoint() === 640) {
              scope.view["tbxAddressField" + i].skin = "ICSknTxtE3E3E3Border1pxRad2px424242SSPRegular13px";
            } else {
              scope.view["tbxAddressField" + i].skin = "ICSknTxtE3E3E3Border1px424242SSPRegular15px";
            }
            scope.view["tbxAddressField" + i].text = "";
          }
          scope.view.tbxPayeeBicInput.setEnabled(true);
          scope.view.tbxLEIInput.setEnabled(true);
          scope.view.tbxPayeeBicInput.text = "";
          scope.view.tbxLEIInput.text = "";
          scope.view.tbxPayeeBicInput.skin = "ICSknTxtE3E3E3Border1px424242SSPRegular15px";
          scope.view.tbxLEIInput.skin = "ICSknTxtE3E3E3Border1px424242SSPRegular15px";
          scope.view.lbxAddressField6.setEnabled(true);
          scope.view.lbxAddressField6.selectedKey = null;
          scope.view.lbxAddressField6.skin = "sknlbxaltoffffffB1R2";
          //scope.view.lbxAddressField7.setEnabled(true);
          //scope.view.lbxAddressField7.selectedKey = null;
          //scope.view.lbxAddressField7.skin = "sknlbxaltoffffffB1R2";
          scope.view.flxPayeeDetail2.setVisibility(true);
          scope.view.flxPayeeDetail5.setVisibility(true);
          if (this.context.transferType === "International Transfer") {
            this.view.flxPayeeDetailRow3.setVisibility(true);
            this.view.flxPayeeDetailRow4.setVisibility(true);
          }
          if (this.context.transferType === "Domestic Transfer" || this.context.transferType === "International Transfer") {
            scope.view.PayeeIdentification.enableInputFields();
            scope.view.PayeeIdentification.setContext(this.collectionObj.Collection);
          }
        }
        scope.view.flxPaymentAmountTypeField.setVisibility(false);
        scope.view.flxAmountField.setVisibility(true);
        scope.view.flxFrequencyField.setVisibility(true);
        scope.view.flxDueDate.setVisibility(false);
        scope.view.lblSelectedTransferCurrency.text = "";
        scope.view.lblSelectedCurrencySymbol.text = "";
        scope.enableOrDisableContinueButton(true);
        scope.businessController.storeInCollection({
          "payeeType": payeeType,
          "tbxPayeeName": "",
          "toAccountNumber": "",
          "toAccountCurrency": "",
          "formattedToAccount": "",
          "beneficiaryName": "",
          "tbxPayeeDetail1": "",
          "tbxPayeeDetail2": "",
          "tbxPayeeDetail3": "",
          "tbxPayeeDetail4": "",
          "tbxAddressField1": "",
          "tbxAddressField2": "",
          "tbxAddressField3": "",
          "tbxAddressField4": "",
          "tbxAddressField5": "",
          "lbxAddressField6": "",
          //"lbxAddressField7": "",
          "tbxAddressField8": "",
          "tbxAddressField9": "",
          "tbxAddressField10": "",
          "tbxAddressField11": "",
          "transactionCurrency": "",
          "transactionType": payeeType === "New Payee" ? "ExternalTransfer" : "",
          "tbxAccountNumber": "",
          "tbxReEnterAccountNumber": ""
        });
        if (scope.context.transferType === "Same Bank") {
          scope.setTransferCurrencyFieldFromAccounts(payeeType === "Existing Payee");
        }
        if (this.context.transferType === "Domestic Transfer" || this.context.transferType === "International Transfer") {
          this.view.flxPayeeDetail3.setVisibility(true);
          this.view.flxPayeeDetail4.setVisibility(false);
        } else{
          this.view.flxPayeeDetail3.setVisibility(false);
        }
        scope.view.lblPayeeDetail4.left = "0dp";
        scope.view.tbxPayeeDetail4.left = "0dp";
      } catch (err) {
        var errorObj = {
          "level": "ComponentController",
          "method": "setPayeeField",
          "error": err
        };
        scope.onError(errorObj);
      }
    },
    /**
     * @api : showInfoPopup
     * turns on flxInfoWidget
     * @return : NA
     */
    showInfoPopup: function (flxInfoWidget) {
      if (flxInfoWidget.isVisible === false) {
        flxInfoWidget.isVisible = true;
        this.view.lblVerifyInfoHeader.setActive(true);
        if( flxInfoWidget.id === "flxPaymentMethodInfo"){
         this.view.lblPaymentMethodInfoHeader.setActive(true);
        }else if(flxInfoWidget.id === "flxInfo"){
          this.view.lblInfoHeader.setActive(true);
          if (!isEmptyNullUndefined(this.updateTouchEndSubscriber)) {
            this.updateTouchEndSubscriber(
                "payeeAddressInfo",
                { shouldBeVisible: true }
            );
        }
        }else{
        this.view.lblFeesPaidByInfoHeader.setActive(true);
        }
      }
      else {
        flxInfoWidget.isVisible = false;
      }
    },
    /**
     * @api : hideInfoPopup
     * turns off flxInfoWidget
     * @return : NA
     */
    hideAddressInfoPopup: function () {
      this.view.flxInfo.isVisible = false;
      this.view.flxInfoClickable.setActive(true);
    },
    /**
     * @api : hideInfoPopup
     * turns off flxInfoWidget
     * @return : NA
     */
    hideInfoPopup: function (flxInfoWidget) {
      flxInfoWidget.isVisible = false;
      this.view.flxVerifyInfoIcon.setActive(true);
      if(flxInfoWidget.id === "flxFeesPaidByInfo"){
        this.view.flxFeesPaidByInfoIcon.setActive(true);
      }
      if(flxInfoWidget.id === "flxPaymentMethodInfo"){
        this.view.flxPaymentMethodInfoIcon.setActive(true);
      }
    },
    /**
    * @api : enableContinueButton
    * enables the button
    * @return : NA
    */
    enableButton: function (btnWidget) {
      btnWidget.setEnabled(true);
      btnWidget.skin = "sknbtnSSPffffff0278ee15pxbr3px";
    },
    /**
    * @api : disableButton
    * disables the button
    * @return : NA
    */
    disableButton: function (btnWidget) {
      btnWidget.setEnabled(false);
      btnWidget.skin = "ICSknbtnDisablede2e9f036px";
    },
    restrictSpecialCharacters: function () {
      var scope = this;
      try {
        var specialCharactersSet = "~#^|$%&*!@()_-+=}{][/|?,.><`':;\"\\";
        var alphabetsSet = "abcdefghijklmnopqrstuvwxyz";
        var numbersSet = "0123456789";
        var alphaValue = "{}|`_";
		var space = " ";
        this.view.tbxPayeeName.restrictCharactersSet = specialCharactersSet;
        if (this.context.transferType === "Same Bank") {
          this.view.tbxAccountNumber.restrictCharactersSet = specialCharactersSet + alphabetsSet + alphabetsSet.toUpperCase();
          this.view.tbxReEnterAccountNumber.restrictCharactersSet = specialCharactersSet + alphabetsSet + alphabetsSet.toUpperCase();
        } else {
          this.view.tbxAccountNumber.restrictCharactersSet = specialCharactersSet + space;
          this.view.tbxReEnterAccountNumber.restrictCharactersSet = specialCharactersSet + space;
        }
        if (this.context.transferType !== "Pay a Person") {
          this.view.tbxPayeeDetail1.restrictCharactersSet = specialCharactersSet;
        }
        this.view.tbxIntermediaryBic.restrictCharactersSet = specialCharactersSet;
        this.view.tbxAmount.restrictCharactersSet = specialCharactersSet.replace(',.', '') + alphabetsSet + alphabetsSet.toUpperCase();
        if (this.context.transferType !== "Same Bank" && this.context.transferType !== "Pay a Person") {
          this.view.tbxPayeeBicInput.restrictCharactersSet = specialCharactersSet; //Payee BIC
          this.view.tbxLEIInput.restrictCharactersSet = alphaValue; //LEI
        }
        this.view.tbxAddressField8.restrictCharactersSet = alphaValue; //Postal code
        this.view.tbxAddressField9.restrictCharactersSet = alphaValue; //Bulinding Number
        this.view.tbxAddressField10.restrictCharactersSet = alphaValue; //Street Name
        this.view.tbxAddressField11.restrictCharactersSet = alphaValue; //Post Box
      } catch (err) {
        var errorObj = {
          "level": "ComponentController",
          "method": "restrictSpecialCharacters",
          "error": err
        };
        scope.onError(errorObj);
      }
    },
    /**
    * @api : setBankDate
    * sets the bank date for calendar widget
    * @return : NA
    */
    setBankDate: function () {
      var scope = this;
      try {
        if (!scope.isEmptyNullOrUndefined(this.bankDateObj.currentWorkingDate)) {
          this.disableOldDaySelection(this.view.calStartDate, this.bankDateObj.currentWorkingDate);
          this.disableOldDaySelection(this.view.calEndDate, this.bankDateObj.currentWorkingDate);
        }
        if (scope.context.transferFlow !== "Edit") {
          let dateFormatted = scope.getLocaleBasedDateString(scope.view.calStartDate, true);
          var startDate = scope.businessController.getDateObjectFromCalendarString(dateFormatted, "YYYY-MM-DD");
                    
          scope.businessController.storeInCollection({
            "scheduledDate": startDate.toISOString(),
            "frequencyStartDate": startDate.toISOString(),
            "formattedSendOnDate": scope.view.calStartDate.formattedDate,
            "localeBasedSendOnDate": scope.getLocaleBasedDateString(scope.view.calStartDate),
          });
        }
      } catch (err) {
        var errorObj = {
          "level": "ComponentController",
          "method": "setBankDate",
          "error": err
        };
        scope.onError(errorObj);
      }
    },
    /**
    * @api : disableOldDaySelection
    * disables the old day selection for calendar widget
    * @return : NA
    */
    disableOldDaySelection: function (calWidgetId, bankDate) {
      var scope = this;
      try {
        var numberOfYearsAllowed = 3;
        var startDate = new Date(bankDate);
        var futureDate = new Date(startDate.getTime() + (1000 /*sec*/ * 60 /*min*/ * 60 /*hour*/ * 24 /*day*/ * 365 /*days*/ * numberOfYearsAllowed));
        calWidgetId.enableRangeOfDates([startDate.getDate(), startDate.getMonth() + 1, startDate.getFullYear()], [futureDate.getDate(), futureDate.getMonth() + 1, futureDate.getFullYear()], "skn", true);
        if (scope.context.transferFlow !== "Modify" && scope.context.transferFlow !== "Edit" && scope.context.transferFlow !== "EditModify") {
          calWidgetId.dateComponents = [startDate.getDate(), startDate.getMonth() + 1, startDate.getFullYear()];
        }
      } catch (err) {
        var errorObj = {
          "level": "ComponentController",
          "method": "disableOldDaySelection",
          "error": err
        };
        scope.onError(errorObj);
      }
    },
    /**
     * toggleDropdownVisibility
     * @api : toggleDropdownVisibility
     * toggle dropdown visibility
     * @return : NA
     */
    toggleDropdownVisibility: function (flxDropdown, flxDropdwonList, lblDropdownIcon, text) {
      flxDropdwonList.accessibilityConfig = {
        a11yARIA: {
            tabindex: -1
        },
    };
      if (flxDropdwonList.isVisible) {
        flxDropdwonList.isVisible = false;
        lblDropdownIcon.text = "O";
     flxDropdown.accessibilityConfig = {
        a11yARIA: {
            "aria-expanded": false,
          "role": "button",
           "aria-labelledby": text
                },
      };
      } else {
        flxDropdwonList.isVisible = true;
        lblDropdownIcon.text = "P";
       flxDropdown.accessibilityConfig = {
        a11yARIA: {
            "aria-expanded": true,
          "role": "button",
           "aria-labelledby": text
                },
      };
      }
    },
    toggleFrequencyDropdown: function(){
      if (this.view.flxFrequencyList.isVisible) {
        this.hideFrequencyDropdown();
      } else {
        this.showFrequencyDropdown();
      }
    },
    showFrequencyDropdown: function(){
      this.view.flxFrequencyList.isVisible = true;
      this.updateTouchEndSubscriber("flxFrequencyList", { shouldBeVisible: true });
      this.view.flxFrequencyList.accessibilityConfig = {
        a11yARIA: {
          tabindex: -1,
        },
      };
      this.view.lblFrequencyDropdownIcon.text = "P";
      this.view.flxFrequencyDropdown.accessibilityConfig = {
        a11yARIA: {
          "aria-expanded": true,
          "role": "button",
          "aria-labelledby": "lblFrequency"
        },
      };
    },
    hideFrequencyDropdown: function(){
      this.view.flxFrequencyList.isVisible = false;
      this.view.flxFrequencyList.accessibilityConfig = {
        a11yARIA: {
          tabindex: -1,
        },
      };
      this.view.lblFrequencyDropdownIcon.text = "O";
      this.view.flxFrequencyDropdown.accessibilityConfig = {
        a11yARIA: {
          "aria-expanded": false,
          "role": "button",
          "aria-labelledby": "lblFrequency"
        },
      };
    },
    toggleCurrencyDropdown: function(){
      if (this.view.flxTransferCurrencyList.isVisible) {
        this.hideCurrencyDropdown();
      } else {
        this.showCurrencyDropdown();
      }
    },
    showCurrencyDropdown: function(){
      this.view.flxTransferCurrencyList.isVisible = true;
      this.updateTouchEndSubscriber("flxTransferCurrencyList", { shouldBeVisible: true });
      this.view.flxTransferCurrencyList.accessibilityConfig = {
        a11yARIA: {
          tabindex: -1,
        },
      };
      this.view.lblTransferCurrencyDropdownIcon.text = "P";
      this.view.flxTransferCurrencyDropdown.accessibilityConfig = {
        a11yLabel: this.view.lblTransferCurrency.text+ " "+this.view.lblSelectedTransferCurrency.text,
        a11yARIA: {
          "aria-expanded": true,
          //"aria-required": true,
          "role": "button",
        },
      };
    },
    hideCurrencyDropdown: function(){
      this.view.flxTransferCurrencyList.isVisible = false;
      this.view.flxTransferCurrencyList.accessibilityConfig = {
        a11yARIA: {
          tabindex: -1,
        },
      };
      this.view.lblTransferCurrencyDropdownIcon.text = "O";
      this.view.flxTransferCurrencyDropdown.accessibilityConfig = {
        a11yLabel: this.view.lblTransferCurrency.text+ " "+this.view.lblSelectedTransferCurrency.text,
        a11yARIA: {
          "aria-expanded": false,
          "role": "button",
          //"aria-required": true,
        },
      };
    },
   onFrequencySelection: function () {
      var scope = this;
      try {
        var selectedData = this.view.segFrequencyList.selectedRowItems[0];
        this.view.lblSelectedFrequency.text = selectedData["value"];
        this.hideFrequencyDropdown();
        this.view.lblFrequencyDropdownIcon.text = "O";
        if (selectedData["key"] === "Once") {
          this.view.flxStartDate.setVisibility(true);
          this.view.flxTransferDuration.setVisibility(false);
          this.view.flxEndDate.setVisibility(false);
          this.view.flxRecurrences.setVisibility(false);
          this.view.lblStartDate.text = kony.i18n.getLocalizedString("i18n.transfers.send_on") + ":";
          scope.view.tbxRecurrences.text = "";
          if (!scope.isEmptyNullOrUndefined(this.bankDateObj) && !scope.isEmptyNullOrUndefined(this.bankDateObj.currentWorkingDate)) {
            var bankDate = this.bankDateObj.currentWorkingDate;
          } else {
            var bankDate = this.view.calStartDate.formattedDate;
          }
          scope.businessController.storeInCollection({
            "frequencyType": selectedData["key"],
            "frequencyEndDate": "",
            "formattedEndOnDate": "",
            "localeBasedEndOnDate": "",
            "tbxRecurrences": "",
            "isScheduled": scope.view.calStartDate.formattedDate !== scope.businessController.getFormattedDate(bankDate) ? "1" : "0"
          });
        } else {
          this.view.flxStartDate.setVisibility(true);
          this.view.flxDueDate.setVisibility(false);
          this.view.flxTransferDuration.setVisibility(true);
          if (!scope.view.flxEndDate.isVisible && !scope.view.flxRecurrences.isVisible) {
            scope.view.lblSelectedTransferDuration.text = scope.view.segTransferDurationList.data[0]["value"];
            scope.view.lblStartDate.text = kony.i18n.getLocalizedString("i18n.transfers.start_date") + ":";
            scope.view.flxEndDate.setVisibility(true);
            scope.view.flxRecurrences.setVisibility(false);
            scope.view.tbxRecurrences.text = "";
          }
          let dateFormatted = scope.getLocaleBasedDateString(scope.view.calEndDate, true);
          var endDate = scope.businessController.getDateObjectFromCalendarString(dateFormatted, "YYYY-MM-DD");
          scope.businessController.storeInCollection({
            "frequencyType": selectedData["key"],
            "frequencyEndDate": scope.view.flxEndDate.isVisible ? endDate.toISOString() : "",
            "formattedEndOnDate": scope.view.flxEndDate.isVisible ? scope.view.calEndDate.formattedDate : "",
            "localeBasedEndOnDate": scope.view.flxEndDate.isVisible ? scope.getLocaleBasedDateString(scope.view.calEndDate) : "",
            "tbxRecurrences": scope.view.flxRecurrences.isVisible ? scope.view.tbxRecurrences.text : "",
            "isScheduled": "1"
          });
          this.view.lblFrequency.accessibilityConfig = {
            a11yLabel: this.view.lblFrequency.text + " " + this.view.lblSelectedFrequency.text,
            a11yARIA: { tabindex: -1 },
          };
          this.view.lblTransferDuration.accessibilityConfig = {
            a11yLabel: this.view.lblTransferDuration.text + " " + this.view.lblSelectedTransferDuration.text,
            a11yARIA: {
              tabindex: -1
            },
          };
        }
        this.view.flxFrequencyDropdown.setActive(true);
        this.view.flxFrequencyDropdown.accessibilityConfig = {
          a11yARIA: {
            "aria-expanded": false,
            "role": "button",
            "aria-labelledby": "lblFrequency"
          },
        }
  
      } catch (err) {
        var errorObj = {
          "level": "ComponentController",
          "method": "onFrequencySelection",
          "error": err
        };
        scope.onError(errorObj);
      }
    },
    onTransferDurationSelection: function () {
      var scope = this;
      try {
        var selectedData = this.view.segTransferDurationList.selectedRowItems[0];
        this.view.lblSelectedTransferDuration.text = selectedData["value"];
        this.view.flxTransferDurationList.isVisible = false;
        this.view.lblTransferDurationDropdownIcon.text = "O";
        if (selectedData["key"] === "NO_OF_RECURRENCES") {
          this.view.lblStartDate.text = kony.i18n.getLocalizedString("i18n.transfers.send_on") + ":";
          this.view.flxEndDate.setVisibility(false);
          this.view.flxRecurrences.setVisibility(true);
          scope.businessController.storeInCollection({
            "frequencyEndDate": "",
            "formattedEndOnDate": "",
            "localeBasedEndOnDate": "",
          });
        } else if (selectedData["key"] === "UNTIL_I_CANCEL") {
          this.view.lblStartDate.text = kony.i18n.getLocalizedString("i18n.transfers.start_date") + ":";
          this.view.flxEndDate.setVisibility(false);
          this.view.flxRecurrences.setVisibility(false);
          scope.view.tbxRecurrences.text = "";
          scope.businessController.storeInCollection({
            "howLong":"Until I cancel", //RIRB-11931 issue fix
            "frequencyEndDate": "",
            "formattedEndOnDate": "Until I cancel",
            "localeBasedEndOnDate": "Until I cancel",
            "tbxRecurrences": ""
          });
        } else {
          this.view.lblStartDate.text = kony.i18n.getLocalizedString("i18n.transfers.start_date") + ":";
          this.view.flxEndDate.setVisibility(true);
          this.view.flxRecurrences.setVisibility(false);
          scope.view.tbxRecurrences.text = "";
          let dateFormatted = scope.getLocaleBasedDateString(scope.view.calEndDate, true);
          var endDate = scope.businessController.getDateObjectFromCalendarString(dateFormatted, "YYYY-MM-DD");
          scope.businessController.storeInCollection({
            "frequencyEndDate": endDate.toISOString(),
            "formattedEndOnDate": this.view.calEndDate.formattedDate,
            "localeBasedEndOnDate": scope.getLocaleBasedDateString(scope.view.calEndDate),
            "tbxRecurrences": ""
          });
        }
        this.view.lblTransferDuration.accessibilityConfig = {
          a11yLabel: this.view.lblTransferDuration.text + " " + this.view.lblSelectedTransferDuration.text,
          a11yARIA: {
            tabindex: -1
          },
        };
        this.view.flxTransferDurationDropdown.setActive(true);
        this.view.flxTransferDurationDropdown.accessibilityConfig = {
          a11yARIA: {
            "aria-expanded": false,
            "role": "button",
            "aria-labelledby": "lblTransferDuration"
          },
        };
  
      } catch (err) {
        var errorObj = {
          "level": "ComponentController",
          "method": "onTransferDurationSelection",
          "error": err
        };
        scope.onError(errorObj);
      }
    },
    togglePurposeCodeDropdown: function(){
      if (this.view.flxPurposeCodeList.isVisible) {
        this.hidePurposeCodeDropdown();
      } else {
        this.showPurposeCodeDropdown();
      }
    },
    showPurposeCodeDropdown: function(){
      this.view.flxPurposeCodeList.isVisible = true;
      this.updateTouchEndSubscriber("flxPurposeCodeList", { shouldBeVisible: true });
      this.view.flxPurposeCodeList.accessibilityConfig = {
        a11yARIA: {
          tabindex: -1,
        },
      };
      this.view.lblPurposeCodeDropdownIcon.text = "P";
      this.view.flxPurposeCodeDropdown.accessibilityConfig = {
        a11yLabel: this.view.lblPurposeCode.text+ " "+this.view.lblSelectedPurposeCode.text,
        a11yARIA: {
          "aria-expanded": true,
          "role": "button",
        },
      };
    },
    hidePurposeCodeDropdown: function(){
      this.view.flxPurposeCodeList.isVisible = false;
      this.view.flxPurposeCodeList.accessibilityConfig = {
        a11yARIA: {
          tabindex: -1,
        },
      };
      this.view.lblPurposeCodeDropdownIcon.text = "O";
      this.view.flxPurposeCodeDropdown.accessibilityConfig = {
        a11yLabel: this.view.lblPurposeCode.text+ " "+this.view.lblSelectedPurposeCode.text,
        a11yARIA: {
          "aria-expanded": false,
          "role": "button"
        },
      };
    },
    onPurposeCodeSelection : function(){
      try{
        let selectedData = this.view.segPurposeCodeList.selectedRowItems[0];
        if (selectedData.key === "0") {
            this.view.lblSelectedPurposeCode.text = kony.i18n.getLocalizedString("i18n.UnifiedTransfers.SelectPurposeCode");
            this.view.lblSelectedPurposeCode.skin = this.labelSkin;
            this.businessController.storeInCollection({
              "purposeCode": ""
            });
        } else {
            this.view.lblSelectedPurposeCode.text = selectedData["value"];
            this.view.lblSelectedPurposeCode.skin = this.valueSkin;
            this.businessController.storeInCollection({
              "purposeCode": selectedData["value"]
            });
        }
        this.hidePurposeCodeDropdown();
        this.view.flxPurposeCodeDropdown.setActive(true);
      }
      catch (err) {
        var errorObj = {
          "level": "ComponentController",
          "method": "onPurposeCodeSelection",
          "error": err
        };
        this.onError(errorObj);
      }
    },
    togglePayeeDetail5Dropdown: function(){
      if (this.view.flxPayeeDetail5List.isVisible) {
        this.hidePayeeDetail5Dropdown();
      } else {
        this.showPayeeDetail5Dropdown();
      }
    },
    showPayeeDetail5Dropdown: function(){
      this.view.flxPayeeDetail5List.isVisible = true;
      this.updateTouchEndSubscriber("flxPayeeDetail5List", { shouldBeVisible: true });
      this.view.flxPayeeDetail5List.accessibilityConfig = {
        a11yARIA: {
          tabindex: -1,
        },
      };
      this.view.lblPayeeDetail5DropdownIcon.text = "P";
      this.view.flxPayeeDetail5Dropdown.accessibilityConfig = {
        a11yLabel: this.view.lblPayeeDetail5.text+ " "+this.view.lblSelectedPayeeDetail5.text,
        a11yARIA: {
          "aria-expanded": true,
          "role": "button"
        },
      };
    },
    hidePayeeDetail5Dropdown: function(){
      this.view.flxPayeeDetail5List.isVisible = false;
      this.view.flxPayeeDetail5List.accessibilityConfig = {
        a11yARIA: {
          tabindex: -1,
        },
      };
      this.view.lblPayeeDetail5DropdownIcon.text = "O";
      this.view.flxPayeeDetail5Dropdown.accessibilityConfig = {
        a11yLabel: this.view.lblPayeeDetail5.text+ " "+this.view.lblSelectedPayeeDetail5.text,
        a11yARIA: {
          "aria-expanded": false,
          "role": "button",
        },
      };
    },
    onPayeeDetail5Selection : function(){
      try{
        let selectedData = this.view.segPayeeDetail5List.selectedRowItems[0];
        if (selectedData.key === "0") {
            this.view.lblSelectedPayeeDetail5.text = kony.i18n.getLocalizedString("i18n.UnifiedTransfer.selectClearingIdentifierCode");
            this.view.lblSelectedPayeeDetail5.skin = this.labelSkin;
            this.businessController.storeInCollection({
              "clearingIdentifierCode": ""
            });
        } else {
            this.view.lblSelectedPayeeDetail5.text =
                selectedData["value"].length > 40 ? selectedData["value"].substr(0, 39) + "..." : selectedData["value"];
            this.view.lblSelectedPayeeDetail5.skin = this.valueSkin;
            this.businessController.storeInCollection({
              "clearingIdentifierCode": selectedData["value"].split("-")[0].trim()
            });
        }
        this.hidePayeeDetail5Dropdown();
        this.view.flxPayeeDetail5Dropdown.setActive(true);
        if( this.view.tbxPayeeDetail1.text ==="" && this.verifyPayeeConfigValueForSelectedPaymentType === "Optional"){
          var countryCode="";
          if(this.view.lblSelectedPayeeDetail5.text!="")
           countryCode=this.view.lblSelectedPayeeDetail5.text.substring(0,2);
           this.selectVerifyPayeeForMandatoryCountryCode(countryCode);
        }
        this.enableOrDisableContinueButton();
      }
      catch (err) {
        var errorObj = {
          "level": "ComponentController",
          "method": "onPayeeDetail5Selection",
          "error": err
        };
        this.onError(errorObj);
      }
    },

    setPaymentMethodData: function () {
      try {
        let paymentMethods = this.dataMapping["paymentMethodsNew"];
        //1
        this.view.flxPaymentMethodOption1.accessibilityConfig = {
          a11yARIA: {
            "aria-required": true,
            "aria-checked": true,
            "role": "radio",
            "aria-labelledby": "lblPaymentMethod1"
          },
        };
        this.view.lblPaymentMethod1.text = paymentMethods[0];
        this.view.lblPaymentMethodOption1.text = "M";
        this.view.lblPaymentMethodOption1.skin = this.enabledRadioSkin;
        //2
        this.view.flxPaymentMethodOption2.accessibilityConfig = {
          a11yARIA: {
            "aria-required": true,
            "aria-checked": false,
            "role": "radio",
            "aria-labelledby": "lblPaymentMethod2"
          },
        };
        this.view.lblPaymentMethod2.text = paymentMethods[1];
        this.view.lblPaymentMethodOption2.text = "L";
        this.view.lblPaymentMethodOption2.skin = this.enabledRadioSkin;
        //3
        this.view.flxPaymentMethodOption3.accessibilityConfig = {
          a11yARIA: {
            "aria-required": true,
            "aria-checked": false,
            "role": "radio",
            "aria-labelledby": "lblPaymentMethod3"
          },
        };
        this.view.lblPaymentMethod3.text = paymentMethods[2];
        this.view.lblPaymentMethodOption3.text = "L";
        this.view.lblPaymentMethodOption3.skin = this.disabledRadioSkin;
        this.view.flxPaymentMethodOption3.setEnabled(false);
        this.view.flxPaymentMethod3.setEnabled(false);
        //4
        this.view.flxPaymentMethod4.setVisibility(false);
        //others
        this.view.flxE2EReference.setVisibility(true);
        var paymentType = this.view.lblPaymentMethod1.text;
        var localInstrumentProprietary = "";
        if (paymentType === "Instant"){
          paymentType = "Instant";
          localInstrumentProprietary = "INST";
        }
        this.businessController.storeInCollection({
          "paymentMethod": this.view.lblPaymentMethod1.text,
          "paymentType": paymentType,
          "localInstrumentProprietary":localInstrumentProprietary,
          "tbxE2EReference": this.view.tbxE2EReference.text
        });
      } catch (err) {
        var errorObj = {
          "level": "ComponentController",
          "method": "setPaymentMethodData",
          "error": err
        };
        this.onError(errorObj);
      }
    },
    onCurrencySelection: function () {
      var scope = this;
      try {
        let selectedData = this.view.segTransferCurrencyList.selectedRowItems[0];
        this.view.lblSelectedTransferCurrency.text = selectedData["value"];
        this.view.lblSelectedCurrencySymbol.text = selectedData["symbol"];
        this.hideCurrencyDropdown();
        scope.businessController.storeInCollection({
          "transactionCurrency": selectedData["key"],
          "tbxE2EReference": scope.view.tbxE2EReference.text
        });
        this.updateServiceLevelProp();
        this.view.flxTransferCurrencyDropdown.setActive(true);
      } catch (err) {
        var errorObj = {
          "level": "ComponentController",
          "method": "onCurrencySelection",
          "error": err
        };
        scope.onError(errorObj);
      }
    },
    onPaymentMethodSelect: function (idx) {
      var scope = this;
      try {
        for (let i = 1; i <= 2; i++) {
          if (this.view["flxPaymentMethod" + i].isVisible) {
            if (i === idx) {
              text = "lblPaymentMethod" + i;
              this.view["flxPaymentMethodOption" + i].accessibilityConfig = {
                a11yARIA: {
                  "aria-required": true,
                  "aria-checked": true,
                  "role": "radio",
                  "aria-labelledby": "text"
                },
              };
              this.view["lblPaymentMethodOption" + i].text = "M";
              this.view["lblPaymentMethodOption" + i].skin = this.enabledRadioSkin;
            } else {
              text = "lblPaymentMethod" + i;
              this.view["flxPaymentMethodOption" + i].accessibilityConfig = {
                a11yARIA: {
                  "aria-required": true,
                    "aria-checked": false,
                  "role": "radio",
                  "aria-labelledby": "text"
                },
              };
              this.view["lblPaymentMethodOption" + i].text = "L";
              this.view["lblPaymentMethodOption" + i].skin = this.enabledRadioSkin;
            }
          }
        }
        var paymentType = this.view["lblPaymentMethod" + idx].text;
        var localInstrumentProprietary = "";
        if (paymentType === "Instant"){
          localInstrumentProprietary = "INST";
        }
        scope.businessController.storeInCollection({
          "paymentMethod": scope.view["lblPaymentMethod" + idx].text,
          "paymentType": paymentType,
          "localInstrumentProprietary":localInstrumentProprietary,
          "tbxE2EReference": scope.view.tbxE2EReference.text
        });
        this.updateServiceLevelProp();
        this.enableOrDisableContinueButton();
      } catch (err) {
        var errorObj = {
          "level": "ComponentController",
          "method": "onPaymentMethodSelect",
          "error": err
        };
        scope.onError(errorObj);
      }
    },
    updateServiceLevelProp : function(){
      try{
        if (this.context.transferType !== "Domestic Transfer") {
          return;
        }
        let serviceLevelProprietary = "";
        let paymentType = this.collectionObj.Collection.Transaction.paymentType;
        let transactionCurrency = this.collectionObj.Collection.Transaction.transactionCurrency;
        if (paymentType !== "Instant" && transactionCurrency === "EUR") {
          serviceLevelProprietary = "SEPA"
        }
        this.businessController.storeInCollection({
          "serviceLevelProprietary": serviceLevelProprietary
        });
      } catch (err) {
        var errorObj = {
          "level": "ComponentController",
          "method": "updateServiceLevelProp",
          "error": err
        };
        this.onError(errorObj);
      }
    },
    onFeesPaidBySelect: function (idx) {
      var scope = this;
      try {
        for (let i = 1; i <= 3; i++) {
          text1 = this.view["flxFeesPaidBy" + i].id;
          if (i === idx) {
            
          this.view["flxFeesPaidByOption" + i].accessibilityConfig = {
            a11yARIA: {
              "aria-required": true,
                "aria-checked": true,
              "role": "radio",
              "aria-labelledby": text1
            },
          };
            this.view["lblFeesPaidByOption" + i].text = "M";
            this.view["lblFeesPaidByOption" + i].skin = this.enabledRadioSkin;
          } else {
            text = "lblFeesPaidBy" + i
          this.view["flxFeesPaidByOption" + i].accessibilityConfig = {
            a11yARIA: {
              "aria-required": true,
                "aria-checked": false,
              "role": "radio",
              "aria-labelledby": text1
            },
          };
            this.view["lblFeesPaidByOption" + i].text = "L";
            this.view["lblFeesPaidByOption" + i].skin = this.enabledRadioSkin;
          }
        }
        var paidBy = idx === 1 ? "OUR" : idx === 2 ? "BEN" : "SHA";
        let feesPaidByDisplayText = "";
        switch(idx){
          case 1: 
            feesPaidByDisplayText = scope.view["lblFeesPaidBy" + idx].text;
            break;
          case 2:
            feesPaidByDisplayText = scope.view["lblFeesPaidBy" + idx].text;
            break;
          case 3:
            feesPaidByDisplayText = "Shared";
            break;
          default:
            feesPaidByDisplayText = scope.view["lblFeesPaidBy" + idx].text;
        }
        scope.businessController.storeInCollection({
          "feesPaidBy": scope.view["lblFeesPaidBy" + idx].text,
          "feesPaidByDisplayText":feesPaidByDisplayText,
          "paidBy": paidBy
        });
      } catch (err) {
        var errorObj = {
          "level": "ComponentController",
          "method": "onFeesPaidBySelect",
          "error": err
        };
        scope.onError(errorObj);
      }
    },
    renderCalendars: function () {
      var context1 = {
        "widget": this.view.flxCalStartDate,
        "anchor": "bottom"
      };
      this.view.calStartDate.setContext(context1);
      var context2 = {
        "widget": this.view.flxCalEndDate,
        "anchor": "bottom"
      };
      this.view.calEndDate.setContext(context2);
    },
      updateNotesLengthIndicator: function() {
            this.view.lblNotesLength.text =  this.view.txtNotes.text.length + "/140";
            this.view.lblNotesLength.accessibilityConfig = {
              "a11yLabel": "Used "+ this.view.txtNotes.text.length +" " + " of 140 characters",
              a11yARIA: {
                tabindex: -1,
                "aria-live": "polite",
              },
            }
        },
    /**
     * method to set the formatted BIC details
     * @param {object} tbxWidget textbox widget
     */
    setFormattedBicDetails: function (tbxWidget) {
      var value = this.view[tbxWidget].text;
      if (value) {
        this.view[tbxWidget].text = value.toUpperCase();
      }
    },
    /**
     * method to validate the BIC details
     * @param {object} tbxWidget textbox widget
     */
    validateBicDetails: function (tbxWidget) {
      var scope = this;
      try {
        var value = scope.view[tbxWidget].text;
        scope.isSwiftValid = true;
        if (value === "" && tbxWidget === "tbxPayeeDetail1") {
          //reset bank name field
          scope.view.tbxPayeeDetail2.text = "";
          scope.view.tbxPayeeDetail2.skin = "ICSknTxtE3E3E3Border1px424242SSPRegular15px";
          scope.view.tbxPayeeDetail2.setEnabled(true);
        } 
        if (value) {
          var isBicValid = scope.businessController.isValidSwiftCode(value);
          if (isBicValid) {
            scope.resetTextBoxSkin(scope.view[tbxWidget]);
            if (tbxWidget === "tbxIntermediaryBic") {
              scope.businessController.invokeCustomVerbforValidateIntermediaryBicCode(tbxWidget);
            } else if(tbxWidget === "tbxPayeeBicInput"){
              scope.businessController.invokeCustomVerbforValidateIntermediaryBicCode(tbxWidget);
            } else {
              scope.businessController.invokeCustomVerbforValidateSwiftCode(tbxWidget);
            }
          } else {
            scope.isSwiftValid = false;
            scope.setErrorTextBoxSkin(scope.view[tbxWidget]);
            scope.view.rtxErrorMessage.text = kony.i18n.getLocalizedString("i18n.UnifiedTransfer.InvalidBIC");
            scope.view.rtxErrorMessage.accessibilityConfig = {
              a11yARIA: {
                  tabindex: -1
              }
            }
            scope.view.flxErrorMessage.accessibilityConfig = {
              a11yARIA: {
                  tabindex: -1
              }
            }
            scope.view.flxErrorMessage.setVisibility(true);
          }
          scope.enableOrDisableContinueButton();
        }
      } catch (err) {
        var errorObj = {
          "level": "ComponentController",
          "method": "validateBicDetails",
          "error": err
        };
        scope.onError(errorObj);
      }
    },
    browseSupportingDocument: function () {
      var scope = this;
      scope.view.flxAttachDocumentError.setVisibility(false);
      var config = {
        selectMultipleFiles: false,
        filter: []
      };
      kony.io.FileSystem.browse(config, scope.selectedFileCallback.bind(scope));
      scope.documentCount = scope.filesToBeUploaded.length;
    },
    getBase64: function (file, successCallback) {
      var reader = new FileReader();
      reader.onloadend = function () {
        successCallback(reader.result);
      };
      reader.readAsDataURL(file);
    },
    selectedFileCallback: function (events, files) {
      var scope = this;
      try {
        var maxAttachmentsAllowed = 5;
        scope.view.flxAttachDocumentError.setVisibility(false);
        var fileNameRegex = new RegExp("^[a-zA-Z0-9]*[.][.a-zA-Z0-9]*[^.]$");
        if (this.documentCount === scope.filesToBeUploaded.length) {
          if (files.length > 0) {
            var fileName = files[0].file.name;
            var extension = files[0].file.name.split('.');
            if (extension.length > 0 && extension[extension.length - 1] !== "jpeg" && extension[extension.length - 1] !== "pdf") {
              scope.view.flxAttachDocumentError.setVisibility(true);
              scope.view.lblAttachDocumentError.text = kony.i18n.getLocalizedString("i18n.TransfersEur.AttachmentTypeErrorMsg1") + " " + files[0].name + " " + kony.i18n.getLocalizedString("i18n.TransfersEur.AttachmentTypeErrorMsg2");
              scope.view.forceLayout();
              return;
            }
            if (files[0].file.size >= 2000000) {
              scope.view.flxAttachDocumentError.setVisibility(true);
              scope.view.lblAttachDocumentError.text = kony.i18n.getLocalizedString("i18n.TransfersEur.AttachmentTypeErrorMsg1") + " " + files[0].name + " " + kony.i18n.getLocalizedString("i18n.TransfersEur.AttachmentSizeErrorMsg");
              scope.view.forceLayout();
              return;
            } else if (fileName !== null && (!fileNameRegex.test(fileName) || extension.length > 2)) {
              scope.view.flxAttachDocumentError.setVisibility(true);
              scope.view.lblAttachDocumentError.text = kony.i18n.getLocalizedString("i18n.TransfersEur.AttachmentFileNameErrorMsg");
              scope.view.forceLayout();
              return;
            } else if (scope.filesToBeUploaded.length >= maxAttachmentsAllowed) {
              scope.view.flxAttachDocumentError.setVisibility(true);
              scope.view.lblAttachDocumentError.text = kony.i18n.getLocalizedString("i18n.TransfersEur.AttachmentLimitExceededErrorMsg");
              scope.view.forceLayout();
              return;
            } else if (fileName.length > 150){
              scope.view.flxAttachDocumentError.setVisibility(true);
              scope.view.lblAttachDocumentError.text = kony.i18n.getLocalizedString("i18n.TransfersEur.AttachmentFileNameErrorMsg1");
              scope.view.forceLayout();
              return;
           }else {
              var fileData = {};
              scope.filesToBeUploaded.push([files[0].name, (extension[extension.length - 1] === "pdf") ? "pdf_image.png" : "jpeg_image.png"]);
              fileData.fileName = files[0].name;
              fileData.fileType = files[0].file.type;
              scope.getBase64(files[0].file, function (base64String) {
                scope.attachments = [];
                base64String = base64String.replace("data:;base64\,", "");
                base64String = base64String.replace("data:application\/octet-stream;base64\,", "");
                base64String = base64String.replace("data:image\/jpeg;base64\,", "");
                fileData.fileContents = base64String.replace("data:application/pdf;base64\,", "");
                scope.attachments.push(fileData);
                var fileDataItemParsed = scope.attachments.map(function (item) {
                  return item['fileName'] + "-" + item['fileType'] + "-" + item['fileContents'];
                });
                scope.uploadedAttachments.push(fileDataItemParsed);
                scope.base64Content.push(fileData.fileContents);
                scope.businessController.storeAttachmentDataInCollection(scope.uploadedAttachments, scope.filesToBeUploaded);
              });
            }
          }
        } else
          return;
        if (scope.filesToBeUploaded.length <= maxAttachmentsAllowed) {
          scope.setAttachmentsDataToSegment();
        }
        scope.view.forceLayout();
      } catch (err) {
        var errorObj = {
          "level": "ComponentController",
          "method": "selectedFileCallback",
          "error": err
        };
        scope.onError(errorObj);
      }
    },
    setAttachmentsDataToSegment: function () {
      var scope = this;
      try {
        scope.view.flxDocumentList.setVisibility(true);
        var attachmentsData = [];
        for (var i = 0; i < scope.filesToBeUploaded.length; i++) {
          attachmentsData[i] = {
            "imgDocumentTypeIcon": {
              "src": scope.filesToBeUploaded[i][1]
            },
            "filename": scope.filesToBeUploaded[i][0],
            "imgRemoveAttachment": {
              "src": "bbcloseicon.png"
            },
            "removeAction": {
              "onClick": scope.setPopup,
              "accessibilityConfig":{
                "a11yLabel": "remove "+scope.filesToBeUploaded[i][0]+" document",
                "a11yARIA":{
                  "aria-hidden": true
                }
              }
            }
          };
        }
        scope.view.segDocumentList.widgetDataMap = {
          "imgDocumentTypeIcon": "imgDocumentTypeIcon",
          "lblDocumentName": "filename",
          "imgRemoveAttachment": "imgRemoveAttachment",
          "btnRemoveAttachment": "removeAction",
          "flxRemoveAttachment": "flxRemoveAttachment",
          
        };
        scope.view.segDocumentList.setData(attachmentsData);
        scope.view.forceLayout();
        scope.view.flxAttachDocumentsIcon.setActive(true);
      } catch (err) {
        var errorObj = {
          "level": "ComponentController",
          "method": "setAttachmentsDataToSegment",
          "error": err
        };
        scope.onError(errorObj);
      }
    },
    setPopup: function(widgetInfo, context) {
      this.rowId = context.rowIndex;
      this.sectionId = context.sectionIndex;
      this.showCancelPopup(false,{rowIndex : context.rowIndex,sectionIndex: context.sectionIndex});
    },
    deleteAttachment: function (widgetInfo,indexInfo) {
      var scope = this;
      try {
        var sectionIndex=indexInfo.sectionIndex;
        var rowIndex=indexInfo.rowIndex;
        var deletedAttachment = scope.view.segDocumentList.data[rowIndex];
        scope.view.segDocumentList.removeAt(rowIndex, sectionIndex);
        scope.removeAttachments(deletedAttachment);
      } catch (err) {
        var errorObj = {
          "level": "ComponentController",
          "method": "deleteAttachment",
          "error": err
        };
        scope.onError(errorObj);
      }
    },
    removeAttachments: function (data) {
      var scope = this;
      try {
        for (var i = 0; i < scope.filesToBeUploaded.length; i++) {
          if (scope.filesToBeUploaded[i][0] === data.filename) {
            scope.filesToBeUploaded.splice(i, 1);
            scope.attachments.splice(i, 1);
            scope.uploadedAttachments.splice(i, 1);
            break;
          }
        }
        scope.view.flxAttachDocumentError.setVisibility(false);
        scope.setAttachmentsDataToSegment();
        scope.businessController.storeAttachmentDataInCollection(scope.uploadedAttachments, scope.filesToBeUploaded);
      } catch (err) {
        var errorObj = {
          "level": "ComponentController",
          "method": "removeAttachments",
          "error": err
        };
        scope.onError(errorObj);
      }
    },
    togglePayeeAddressVisibility: function (flxWidget, imgWidget) {
      if (flxWidget.isVisible) {
        flxWidget.setVisibility(false);
        this.view.lblChevron.text = "O";
        //imgWidget.src = "minus_blue.png";
      this.view.flxChevron.accessibilityConfig = {
        "a11yLabel": "Payee Address Details",
        a11yARIA: {
          "role": "button",
          "aria-expanded": false,
        },
      };

      } else {
        flxWidget.setVisibility(true);
        this.view.lblChevron.text = "P";
        //imgWidget.src = "plus_blue.png";
      this.view.flxChevron.accessibilityConfig = {
        "a11yLabel": "Payee Address Details",
                    a11yARIA: {
          "role": "button",
          "aria-expanded": true,
                    },
                };
      
      }
    },
    /**
    * @api : setCountryDataForPayeeDetails
    * sets countries and states into list box
    * @return : NA
    */
    setCountryDataForPayeeDetails: function () {
      try {
        const selectedKey = this.view.lbxPayeeDetail8.selectedKey
        this.view.lbxPayeeDetail8.masterData = this.collectionObj.Collection.countries;
        if (selectedKey !== null) {
          this.view.lbxPayeeDetail8.selectedKey = selectedKey;
        } else {
          this.view.lbxPayeeDetail8.selectedKey = this.collectionObj.Collection.countries[0][0];
        }
      } catch (err) {
        var errorObj = {
          "level": "ComponentController",
          "method": "setCountryDataForPayeeDetails",
          "error": err
        };
        this.onError(errorObj);
      }
    },
    /**
    * @api : setCountryAndStateMasterData
    * sets countries and states into list box
    * @return : NA
    */
    setCountryAndStateMasterData: function () {
      var scope = this;
      try {
        if (scope.view.lbxAddressField6.selectedKey !== null) {
          scope.view.lbxAddressField6.selectedKey = scope.view.lbxAddressField6.selectedKeyValue[0];
          scope.view.lbxAddressField6.skin ="ICSknlbxSSPR72727215px";
          /*if (scope.view.lbxAddressField7.selectedKeyValue[0] === "0") {
            scope.view.lbxAddressField6.masterData = [["0", "Select a State"]];
            scope.view.lbxAddressField6.selectedKey = scope.view.lbxAddressField6.masterData[0][0];
            scope.view.lbxAddressField6.setEnabled(false);
          }*/
        }
        if (scope.view.lbxAddressField6.selectedKey === null) {
          scope.view.lbxAddressField6.masterData = scope.collectionObj.Collection.countries;
          scope.view.lbxAddressField6.selectedKey = scope.collectionObj.Collection.countries[0][0];
          scope.view.lbxAddressField6.skin ="ICSknlbxSSPR72727215px";
          //scope.view.lbxAddressField6.masterData = [["0", "Select a State"]];
          //scope.view.lbxAddressField6.selectedKey = scope.view.lbxAddressField6.masterData[0][0];
          //scope.view.lbxAddressField6.setEnabled(false);
        }
        /*if (!scope.isEmptyNullOrUndefined(scope.collectionObj.Collection.regions)) {
          scope.view.lbxAddressField6.masterData = scope.collectionObj.Collection.regions.states;
          scope.view.lbxAddressField6.selectedKey = (scope.view.lbxAddressField6.selectedKey != null) ? scope.view.lbxAddressField6.selectedKeyValue[0] : scope.view.lbxAddressField6.masterData[0][0];
          scope.businessController.resetCollection("regions");
        }*/
      } catch (err) {
        var errorObj = {
          "level": "ComponentController",
          "method": "setCountryAndStateMasterData",
          "error": err
        };
        scope.onError(errorObj);
      }
    },
    /**
    * @api : updateStateList
    * updates state list based on the selected country
    * @return : NA
    */
    updateStateList: function () {
      var scope = this;
      try {
        if (scope.view.lbxAddressField6.selectedKeyValue[0] === "0") {
          //scope.view.lbxAddressField6.masterData = [["0", "Select a State"]];
          //scope.view.lbxAddressField6.selectedKey = scope.view.lbxAddressField6.masterData[0][0];
          scope.view.lbxAddressField6.selectedKey = scope.view.lbxAddressField6.selectedKeyValue[0];
          scope.view.lbxAddressField6.skin ="ICSknlbxSSPR72727215px";
          //scope.view.lbxAddressField6.setEnabled(false);
          scope.businessController.storeInCollection({
            "lbxAddressField6": ""
          });
        } else {
          //scope.view.lbxAddressField6.selectedKey = null;
          //scope.view.lbxAddressField6.setEnabled(true);
          scope.view.lbxAddressField6.selectedKey = scope.view.lbxAddressField6.selectedKeyValue[0];
          scope.view.lbxAddressField6.skin = "sknlbxaltoffffffB1R2";
          //scope.businessController.getSpecifiedStates(scope.view.lbxAddressField6.selectedKeyValue[0]);
          scope.businessController.storeInCollection({
            "lbxAddressField6": scope.view.lbxAddressField6.selectedKeyValue[1]
          });
        }
        this.enableOrDisableContinueButton();
      } catch (err) {
        var errorObj = {
          "level": "ComponentController",
          "method": "updateStateList",
          "error": err
        };
        scope.onError(errorObj);
      }
    },
    /**
    * @api : savePayeeBankCountry
    * saves selected payee bank country in collection
    * @return : NA
    */
    savePayeeBankCountry: function () {
      try {
        if (this.view.lbxPayeeDetail8.selectedKeyValue[0] === "0") {
          this.businessController.storeInCollection({
            "payeeBankCountry": ""
          });
        } else {
          this.businessController.storeInCollection({
            "payeeBankCountry": this.view.lbxPayeeDetail8.selectedKeyValue[1],
            "payeeBankCountryID": this.view.lbxPayeeDetail8.selectedKeyValue[0]
          });
        }
        if(this.view.tbxPayeeDetail1.text === "" && this.view.lblSelectedPayeeDetail5.text === "" && this.payeeVerification === "optional"){
          this.selectVerifyPayeeForMandatoryCountryCode(this.countryId);
        } 
        this.enableOrDisableContinueButton();
      } catch (err) {
        var errorObj = {
          "level": "ComponentController",
          "method": "savePayeeBankCountry",
          "error": err
        };
        this.onError(errorObj);
      }
    },
    /**
    * @api : selectState
    * updates the selected state
    * @return : NA
    */
    selectState: function () {
      var scope = this;
      try {
        scope.businessController.storeInCollection({
          "lbxAddressField6": scope.view.lbxAddressField6.selectedKeyValue[0] === "0" ? "" : scope.view.lbxAddressField6.selectedKeyValue[1]
        });
      } catch (err) {
        var errorObj = {
          "level": "ComponentController",
          "method": "selectState",
          "error": err
        };
        scope.onError(errorObj);
      }
    },
    /**
    * @api : performValidation
    * performs data validation for text boxes in tab 2
    * @return : NA
    */
    performValidation: function () {
      var scope = this;
      var form = kony.application.getCurrentForm();
      try {
        this.view.tbxFromAccount.onBeginEditing = function () {
          scope.setFlexFocusSkin(scope.view.flxFromTextBox);
          if (scope.fromKeyFromCall) {
            scope.updateTouchEndSubscriber("flxFromAccountSegment", { shouldBeVisible: false });
            scope.updateTouchEndSubscriber("flxNoFromRecords", { shouldBeVisible: false });
            scope.fromKeyFromCall = false;
          } else {
            scope.updateTouchEndSubscriber("flxFromAccountSegment", { shouldBeVisible: true });
            scope.updateTouchEndSubscriber("flxNoFromRecords", { shouldBeVisible: true });
          }
          scope.filterFromAccounts();
        };
        this.view.tbxFromAccount.onEndEditing = function () {
          scope.resetFlexFocusSkin(scope.view.flxFromTextBox);
        };
        this.view.tbxToAccount.onBeginEditing = function () {
          scope.setFlexFocusSkin(scope.view.flxToTextBox);
          scope.filterAccounts("To");

          scope.setFlexFocusSkin(scope.view.flxToTextBox);
          if (scope.fromKeyToCall) {
            scope.updateTouchEndSubscriber("flxToAccountSegment", { shouldBeVisible: false });
            scope.updateTouchEndSubscriber("flxNoToRecords", { shouldBeVisible: false });
            scope.fromKeyToCall = false;
          } else {
            scope.updateTouchEndSubscriber("flxToAccountSegment", { shouldBeVisible: true });
            scope.updateTouchEndSubscriber("flxNoToRecords", { shouldBeVisible: true });
          }
          scope.filterToAccounts();
        };
        this.view.tbxToAccount.onEndEditing = function () {
          scope.resetFlexFocusSkin(scope.view.flxToTextBox);
        };
        this.view.tbxPayeeName.onEndEditing = function () {
          scope.resetTextBoxSkin(scope.view.tbxPayeeName);
          scope.processDataValidation(scope.view.tbxPayeeName, "tbxPayeeName");
        };
        this.view.tbxAccountNumber.onEndEditing = function () {
          scope.resetTextBoxSkin(scope.view.tbxAccountNumber);
          scope.isAccountNumbersMatch(scope.view.tbxAccountNumber, scope.view.tbxReEnterAccountNumber);
          scope.processDataValidation(scope.view.tbxAccountNumber, "tbxAccountNumber");
        };
        this.view.tbxReEnterAccountNumber.onEndEditing = function () {
          scope.resetTextBoxSkin(scope.view.tbxReEnterAccountNumber);
          scope.isAccountNumbersMatch(scope.view.tbxReEnterAccountNumber, scope.view.tbxAccountNumber);
          scope.processDataValidation(scope.view.tbxReEnterAccountNumber, "tbxReEnterAccountNumber");
        };
        this.view.tbxAmount.onEndEditing = function () {
          scope.view.tbxAmount.text = scope.businessController.getFormattedAmount(scope.view.tbxAmount.text);
          scope.processDataValidation(scope.view.tbxAmount, "tbxAmount");
        };
        this.view.tbxPaymentAmount4.onBeginEditing = function () {
          scope.resetTextBoxSkin(scope.view.tbxPaymentAmount4);
        };
        this.view.tbxPaymentAmount4.onEndEditing = function () {
          scope.resetTextBoxSkin(scope.view.tbxPaymentAmount4);
          scope.view.tbxPaymentAmount4.text = scope.businessController.getFormattedAmount(scope.view.tbxPaymentAmount4.text);
          scope.processDataValidation(scope.view.tbxPaymentAmount4, "tbxPaymentAmount4");
          scope.validateLoanAmount(scope.businessController.getDeformattedAmount(scope.view.tbxPaymentAmount4.text));
          scope.enableOrDisableContinueButton();
        };
        this.view.tbxAddressField1.onEndEditing = function () {
          scope.resetTextBoxSkin(scope.view.tbxAddressField1);
          scope.processDataValidation(scope.view.tbxAddressField1, "tbxAddressField1");
        };
        this.view.tbxAddressField2.onEndEditing = function () {
          scope.resetTextBoxSkin(scope.view.tbxAddressField2);
          scope.processDataValidation(scope.view.tbxAddressField2, "tbxAddressField2");
        };
        this.view.tbxAddressField3.onEndEditing = function () {
          scope.resetTextBoxSkin(scope.view.tbxAddressField3);
          scope.processDataValidation(scope.view.tbxAddressField3, "tbxAddressField3");
        };
        this.view.tbxAddressField4.onEndEditing = function () {
          scope.resetTextBoxSkin(scope.view.tbxAddressField4);
          scope.processDataValidation(scope.view.tbxAddressField4, "tbxAddressField4");
        };
        this.view.tbxAddressField5.onEndEditing = function () {
          scope.resetTextBoxSkin(scope.view.tbxAddressField5);
          scope.processDataValidation(scope.view.tbxAddressField5, "tbxAddressField5");
          scope.enableOrDisableContinueButton();
        };
        this.view.tbxAddressField8.onEndEditing = function () {
          scope.resetTextBoxSkin(scope.view.tbxAddressField8);
          scope.processDataValidation(scope.view.tbxAddressField8, "tbxAddressField8");
          scope.enableOrDisableContinueButton();
        };
        this.view.tbxAddressField9.onEndEditing = function () {
          scope.resetTextBoxSkin(scope.view.tbxAddressField9);
          scope.processDataValidation(scope.view.tbxAddressField9, "tbxAddressField9");
          scope.enableOrDisableContinueButton();
        };
        this.view.tbxAddressField10.onEndEditing = function () {
          scope.resetTextBoxSkin(scope.view.tbxAddressField10);
          scope.processDataValidation(scope.view.tbxAddressField10, "tbxAddressField10");
          scope.enableOrDisableContinueButton();
        };
        this.view.tbxAddressField11.onEndEditing = function () {
          scope.resetTextBoxSkin(scope.view.tbxAddressField11);
          scope.processDataValidation(scope.view.tbxAddressField11, "tbxAddressField11");
          scope.enableOrDisableContinueButton();
        };
        this.view.txtBoxSearchField1.onEndEditing = function () {
          scope.resetTextBoxSkin(form.txtBoxSearchField1);
          scope.processDataValidation(form.txtBoxSearchField1, "txtBoxSearchField1");
        };
        this.view.txtBoxSearchField2.onEndEditing = function () {
          scope.resetTextBoxSkin(form.txtBoxSearchField2);
          scope.processDataValidation(form.txtBoxSearchField2, "txtBoxSearchField2");
        };
        this.view.txtBoxSearchField3.onEndEditing = function () {
          scope.resetTextBoxSkin(form.txtBoxSearchField3);
          scope.processDataValidation(form.txtBoxSearchField3, "txtBoxSearchField3");
        };
        this.view.txtBoxSearchField4.onEndEditing = function () {
          scope.resetTextBoxSkin(form.txtBoxSearchField4);
          scope.processDataValidation(form.txtBoxSearchField4, "txtBoxSearchField4");
        };
        this.view.tbxPayeeDetail1.onEndEditing = function () {
          scope.resetTextBoxSkin(scope.view.tbxPayeeDetail1);
          if (scope.context.transferType !== "Pay a Person") {
            scope.businessController.storeInCollection({ "tbxPayeeDetail1": scope.view.tbxPayeeDetail1.text });
            scope.validateBicDetails("tbxPayeeDetail1");
            if(scope.verifyPayeeConfigValueForSelectedPaymentType === "Optional"){
              var countryCode="";
              if(scope.view.tbxPayeeDetail1.text!="")
               countryCode=scope.view.tbxPayeeDetail1.text.substring(4,6);
              scope.selectVerifyPayeeForMandatoryCountryCode(countryCode);
            }
          } else {
            scope.processDataValidation(scope.view.tbxPayeeDetail1, "tbxPayeeDetail1");
          }
          scope.srcWidget = scope.view.flxPayeeDetail2;
        };
        this.view.tbxPayeeDetail1.onKeyPress = function (eventObject, eventPayload) {
          var self = this;
          if (eventPayload.keyCode === 27) {
            this.srcWidget = self.view.flxPayeeDetail2;
          }
          else if (eventPayload.shiftKey) {
            eventPayload.preventDefault();
            this.view.flxLookUp.setActive(true);
          }
        };
        this.view.tbxPayeeDetail2.onEndEditing = function () {
          scope.resetTextBoxSkin(scope.view.tbxPayeeDetail2);
          scope.processDataValidation(scope.view.tbxPayeeDetail2, "tbxPayeeDetail2");
        };
        this.view.tbxPayeeDetail3.onEndEditing = function () {
          scope.resetTextBoxSkin(scope.view.tbxPayeeDetail3);
          scope.processDataValidation(scope.view.tbxPayeeDetail3, "tbxPayeeDetail3");
        };
        this.view.tbxPayeeDetail4.onEndEditing = function () {
          scope.resetTextBoxSkin(scope.view.tbxPayeeDetail4);
          scope.processDataValidation(scope.view.tbxPayeeDetail4, "tbxPayeeDetail4");
        };
        this.view.tbxPayeeDetail6.onEndEditing = function () {
          scope.resetTextBoxSkin(scope.view.tbxPayeeDetail6);
          scope.businessController.storeInCollection({ "payeeBankStreet": scope.view.tbxPayeeDetail6.text });
          // scope.processDataValidation(scope.view.tbxPayeeDetail6, "tbxPayeeDetail6");
          scope.enableOrDisableContinueButton();
        };
        this.view.tbxPayeeDetail7.onEndEditing = function () {
          scope.resetTextBoxSkin(scope.view.tbxPayeeDetail7);
          scope.businessController.storeInCollection({ "payeeBankTown": scope.view.tbxPayeeDetail7.text });
          // scope.processDataValidation(scope.view.tbxPayeeDetail7, "tbxPayeeDetail7");
          scope.enableOrDisableContinueButton();
        };
        this.view.tbxIntermediaryBic.onEndEditing = function () {
          scope.resetTextBoxSkin(scope.view.tbxIntermediaryBic);
          scope.businessController.storeInCollection({ "tbxIntermediaryBic": scope.view.tbxIntermediaryBic.text });
          scope.validateBicDetails("tbxIntermediaryBic");
        };
        this.view.tbxE2EReference.onEndEditing = function () {
          scope.resetTextBoxSkin(scope.view.tbxE2EReference);
          scope.businessController.storeInCollection({ "tbxE2EReference": scope.view.tbxE2EReference.text });
        };
        this.view.tbxRecurrences.onEndEditing = function () {
          scope.resetTextBoxSkin(scope.view.tbxRecurrences);
          scope.businessController.storeInCollection({ "tbxRecurrences": scope.view.tbxRecurrences.text });
        };
        this.view.txtNotes.onEndEditing = function () {
          scope.businessController.storeInCollection({ "txtNotes": scope.view.txtNotes.text });
        };
        this.view.tbxPayeeBicInput.onEndEditing = function () {
          scope.resetTextBoxSkin(scope.view.tbxPayeeBicInput);
          scope.businessController.storeInCollection({ "payeeBIC": scope.view.tbxPayeeBicInput.text });
          scope.validateBicDetails("tbxPayeeBicInput");
        };
        this.view.tbxLEIInput.onEndEditing = function () {
          scope.businessController.storeInCollection({ "creditorLEI": scope.view.tbxLEIInput.text });
        };
        this.view.calStartDate.onSelection = function () {
          let dateFormatted = scope.getLocaleBasedDateString(scope.view.calStartDate, true);
          var startDate = scope.businessController.getDateObjectFromCalendarString(dateFormatted, "YYYY-MM-DD");
          if (!scope.isEmptyNullOrUndefined(scope.bankDateObj) && !scope.isEmptyNullOrUndefined(scope.bankDateObj.currentWorkingDate)) {
            var bankDate = scope.bankDateObj.currentWorkingDate;
          } else {
            var bankDate = scope.view.calStartDate.formattedDate;
          }
          const isScheduled = ((scope.collectionObj.Collection.Transaction.frequencyType !== "Once") || (scope.view.calStartDate.formattedDate !== scope.businessController.getFormattedDate(bankDate))) ? "1" : "0";
          scope.businessController.storeInCollection({
            "scheduledDate": startDate.toISOString(),
            "frequencyStartDate": startDate.toISOString(),
            "formattedSendOnDate": scope.view.calStartDate.formattedDate,
            "localeBasedSendOnDate": scope.getLocaleBasedDateString(scope.view.calStartDate),
            "isScheduled": isScheduled
          });
          scope.validateLoanDate(startDate);
          scope.enableOrDisableContinueButton();
        };
        this.view.calEndDate.onSelection = function () {
          var collectionObj = UnifiedTransferStore.getState();
          var transactionObj = collectionObj.Collection["Transaction"];
          if(transactionObj.numberOfRecurrences !== "") { //Empty end date in payload if No.of recurrences selected
            scope.businessController.storeInCollection({
              "frequencyEndDate": "",
              "formattedEndOnDate": "",
              "localeBasedEndOnDate": "",
            });
          } else {
            let dateFormatted = scope.getLocaleBasedDateString(scope.view.calEndDate, true);
            var endDate = scope.businessController.getDateObjectFromCalendarString(dateFormatted, "YYYY-MM-DD");
            scope.businessController.storeInCollection({
              "frequencyEndDate": endDate.toISOString(),
              "formattedEndOnDate": scope.view.calEndDate.formattedDate,
              "localeBasedEndOnDate": scope.getLocaleBasedDateString(scope.view.calEndDate),
            });
          }
          scope.enableOrDisableContinueButton();
        };
        this.view.tbxBankClearingLookupSearch1.onEndEditing = function () {
          scope.resetTextBoxSkin(form.tbxBankClearingLookupSearch1);
          scope.processDataValidation(form.tbxBankClearingLookupSearch1, "tbxBankClearingLookupSearch1");
        };
        this.view.tbxBankClearingLookupSearch2.onEndEditing = function () {
          scope.resetTextBoxSkin(form.tbxBankClearingLookupSearch2);
          scope.processDataValidation(form.tbxBankClearingLookupSearch2, "tbxBankClearingLookupSearch2");
        };
        this.view.tbxBankClearingLookupSearch3.onEndEditing = function () {
          scope.resetTextBoxSkin(form.tbxBankClearingLookupSearch3);
          scope.processDataValidation(form.tbxBankClearingLookupSearch3, "tbxBankClearingLookupSearch3");
        };
      } catch (err) {
        var errorObj = {
          "level": "ComponentController",
          "method": "performValidation",
          "error": err
        };
        scope.onError(errorObj);
      }
    },

    getLocaleBasedDateString: function (widget, returnOnlyDate) {
      const year = widget.year;
      const month = String(widget.month).padStart(2, '0');
      const day = String(widget.day).padStart(2, '0');

      let dateValue = `${year}-${month}-${day}`;
      if (!kony.sdk.isNullOrUndefined(returnOnlyDate) && returnOnlyDate) {
        return dateValue;
      } else return applicationManager.getFormatUtilManager().getDateTimeBasedOnLocale(dateValue, false);

    },

    validateLoanAmount: function(amount){
      if (this.isLoanAccountSelected && this.loanAccountDetails !== undefined) {
        if (amount === "") {
          this.loanErrors.delete("LOAN_ERR_01");
          this.loanErrors.delete("LOAN_ERR_02");
          this.loanWarnings.delete("LOAN_WARN_02");
          this.view.flxAmountWarn.isVisible = false;
        } else{
          amount = parseFloat(amount);
          if(amount < this.MIN_PAY_OTHER_VALUE){
            this.loanErrors.add("LOAN_ERR_01");
          } else{
            this.loanErrors.delete("LOAN_ERR_01");
          }
          if(amount >= parseFloat(this.loanAccountDetails.totalDueAmount)){
            this.loanErrors.add("LOAN_ERR_02");
          } else{
            this.loanErrors.delete("LOAN_ERR_02");
          }
          if(amount < parseFloat(this.loanAccountDetails.totalDueAmount)){
            this.loanWarnings.add("LOAN_WARN_02");
            this.view.rtxAmountWarn.text = kony.i18n.getLocalizedString("i18n.paydue.warning02");
            this.view.flxAmountWarn.isVisible = true;
          }else{
            this.loanWarnings.delete("LOAN_WARN_02");
            this.view.flxAmountWarn.isVisible = false;
          }
        }
        if (this.loanErrors.has("LOAN_ERR_01") || this.loanErrors.has("LOAN_ERR_02")) {
          this.setErrorTextBoxSkin(this.view.tbxPaymentAmount4);
        } else {
          this.resetTextBoxSkin(this.view.tbxPaymentAmount4);
        }
        if (this.loanErrors.size === 0) {
          this.view.flxErrorMessage.setVisibility(false);
        }
      }
    },
    validateLoanDate : function(selectedDateObj){
      if (this.isLoanAccountSelected && this.loanAccountDetails !== undefined) {
        if(selectedDateObj >= this.loanAccountDetails.dueDateObj){
          this.loanWarnings.add("LOAN_WARN_01");
          this.view.rtxDateWarn.text = kony.i18n.getLocalizedString("i18n.paydue.warning01");
          this.view.flxDateWarn.isVisible = true;
        } else {
          this.loanWarnings.delete("LOAN_WARN_01");
          this.view.flxDateWarn.isVisible = false;
        }
      }
    },
    /**
    * @api : processDataValidation
    * makes data ready for performing data valodation
    * @return : NA
    */
    processDataValidation: function (widgetScope, widgetName) {
      var scope = this;
      try {
        var mappedValueForWidget = scope.getMappedValueForWidget(widgetName, scope.dataMapping);
        var inputData = widgetScope.text;
        if (inputData) {
          scope.businessController.performDataValidation(inputData, mappedValueForWidget, widgetName);
        } else {
          scope.businessController.storeInCollection({
            [widgetName]: inputData
          });
        }
      } catch (err) {
        var errorObj = {
          "level": "ComponentController",
          "method": "processDataValidation",
          "error": err
        };
        scope.onError(errorObj);
      }
    },
    /**
    * @api : resetTextBoxSkin
    * reset the original skin of the textbox after validation success
    * @return : NA
    */
    resetTextBoxSkin: function (widgetScope) {
      if (kony.application.getCurrentBreakpoint() === 640) {
        widgetScope.skin = "ICSknTxtE3E3E3Border1pxRad2px424242SSPRegular13px";
      } else {
        widgetScope.skin = "ICSknTxtE3E3E3Border1px424242SSPRegular15px";
      }
    },
    /**
    * @api : setErrorTextBoxSkin
    * set the error skin of the textbox after validation fails
    * @return : NA
    */
    setErrorTextBoxSkin: function (widgetScope) {
      widgetScope.skin = "ICSknTextBoxEE0005";
    },
    /**
    * @api : setFlexFocusSkin
    * set the skin of flex when focused
    * @return : NA
    */
    setFlexFocusSkin: function (flxWidget) {
      flxWidget.skin = kony.application.getCurrentBreakpoint() === 640 ? "ICSknFlxffffffBorder003e751pxRadius2px" : "ICSknFlxffffffBorder003e751pxRadius3px";
    },
    /**
    * @api : resetFlexFocusSkin
    * reset the skin of flex when focus is removed
    * @return : NA
    */
    resetFlexFocusSkin: function (flxWidget) {
      flxWidget.skin = kony.application.getCurrentBreakpoint() === 640 ? "ICSknFlxffffffBordere3e3e31pxRadius2px" : "ICSknFlxffffffBordere3e3e31pxRadius3px";
    },
    /**
    * @api : setErrorFlexSkin
    * set the error skin of the flex after validation fails
    * @return : NA
    */
    setErrorFlexSkin: function (flxWidget) {
      flxWidget.skin = "sknborderff0000error";
    },
    /**
     * @api : getMappedValueForWidget
     * Get mapped data of the corresponding widget
     * @return : mapped value
     */
    getMappedValueForWidget: function (widget, dataMapping) {
      var scope = this;
      try {
        for (var record in dataMapping) {
          var keyValues = dataMapping[record];
          if (!(widget in keyValues)) continue;
          for (var key in keyValues) {
            if (widget === key) {
              if (dataMapping[record][widget].mapping) {
                var fieldMapping = dataMapping[record][widget].mapping;
                fieldMapping = fieldMapping.split(".")[2].replace("}", "");
                return fieldMapping;
              } else {
                var fieldValue = dataMapping[record][widget];
                fieldValue = fieldValue.split(".")[3].replace("}", "");
                return fieldValue;
              }
            }
          }
        }
      } catch (err) {
        var errorObj = {
          "level": "ComponentController",
          "method": "getMappedValueForWidget",
          "error": err
        };
        scope.onError(errorObj);
      }
    },
    showFromAccountsDropdown: function () {
      try {
        this.view.flxFromTextBox.accessibilityConfig = {
          a11yARIA: {
            tabindex: 0,
            "role":"combobox",
          "aria-expanded": "true",
          "aria-labelledby": "lblFromKeyDummy"
          }
        };
        this.view.flxClearFromText.setVisibility(false);
        this.view.tbxFromAccount.setVisibility(true);
        this.view.tbxFromAccount.accessibilityConfig = {
          a11yARIA: {
              "aria-autocomplete": "list",
              "aria-expanded": true,
              "role": "combobox",
              "aria-labelledby": "lblFromKeyDummy",
              "aria-required": true,
              "aria-controls": "flxFromAccountSegment"
          },
      };
        this.view.tbxFromAccount.setFocus(true);
        var segData = this.view.segFromAccounts.data;
        if (segData.length != 0) {
          this.view.flxFromAccountSegment.setVisibility(true);
          this.updateTouchEndSubscriber("flxFromAccountSegment",{"shouldBeVisible":true})
        } else {
          this.view.flxNoFromRecords.setVisibility(true);
          this.updateTouchEndSubscriber("flxNoFromRecords",{"shouldBeVisible":true})
        }
        this.view.lblFromRecordField1.setVisibility(false);
      } catch (err) {
        var errorObj = {
          "level": "ComponentController",
          "method": "showFromAccountsDropdown",
          "error": err
        };
        this.onError(errorObj);
      }
    },
    showToAccountsDropdown: function () {
      try {
        this.view.flxToTextBox.accessibilityConfig = {
          a11yARIA: {
            tabindex: 0,
            "role":"combobox",
          "aria-expanded": "true",
          "aria-labelledby": "lblToKeyDummy"
          }
        };
        this.view.flxClearToText.setVisibility(false);
        this.view.flxToDropdown.setVisibility(true);
        this.view.tbxToAccount.setVisibility(true);
        this.view.tbxToAccount.accessibilityConfig = {
          a11yARIA: {
              "aria-autocomplete": "list",
              "aria-expanded": true,
              "role": "combobox",
              "aria-labelledby": "lblToKeyDummy",
              "aria-required": true,
              
              "aria-controls": "flxToAccountSegment"
          },
      };
        this.view.tbxToAccount.setFocus(true);
        var segData = this.view.segToAccounts.data;
        if (segData.length != 0) {
          this.view.flxToAccountSegment.setVisibility(true);
          this.updateTouchEndSubscriber("flxToAccountSegment",{"shouldBeVisible":true})
        } else {
          this.view.flxNoToRecords.setVisibility(true);
          this.updateTouchEndSubscriber("flxNoToRecords",{"shouldBeVisible":true})
          this.view.flxToTextBox.accessibilityConfig = {
            a11yARIA: {
              tabindex: 0,
              "role":"combobox",
            "aria-expanded": "true",
            "aria-labelledby": "lblToKeyDummy"
            }
          };
        }
        this.view.lblToRecordField1.setVisibility(false);
      } catch (err) {
        var errorObj = {
          "level": "ComponentController",
          "method": "showToAccountsDropdown",
          "error": err
        };
        this.onError(errorObj);
      }
    },
    toggleAccountsDropdown: function (fieldType) {
      var scope = this;
      try {
        scope.view["flxClear" + fieldType + "Text"].setVisibility(false);
        if (!(scope.view["flx" + fieldType + "AccountSegment"].isVisible) && !(scope.view["flxNo" + fieldType + "Records"].isVisible)) {
          scope.view["tbx" + fieldType + "Account"].setVisibility(true);
          scope.view["tbx" + fieldType + "Account"].setFocus(true);
          var segData = scope.view["seg" + fieldType + "Accounts"].data;
          if (segData.length != 0) {
            this.view["flx" + fieldType + "AccountSegment"].setVisibility(true);
          } else {
            this.view["flxNo" + fieldType + "Records"].setVisibility(true);
          }
          this.view["lbl" + fieldType + "RecordField1"].setVisibility(false);
        } else {
          this.view["flx" + fieldType + "AccountSegment"].setVisibility(false);
          this.view["flxNo" + fieldType + "Records"].setVisibility(false);
        }
      } catch (err) {
        var errorObj = {
          "level": "ComponentController",
          "method": "toggleAccountsDropdown",
          "error": err
        };
        scope.onError(errorObj);
      }
    },
    setFromAccountsList: function () {
      this.collectionObj = UnifiedTransferStore.getState();
      var scope = this;
      try {
        scope.setAccountsSegmentTemplateAndWidgetMap(scope.view.segFromAccounts);
        var segData = scope.performSegmentDataMapping("segFromAccounts");
        var icon1Visibility = scope.hasMixAccounts(segData);
        for (var i = 0; i < segData.length; i++) {
          segData[i]["flxRecordFieldTypeIcon1"] = {
            "isVisible": icon1Visibility
          };
          segData[i]["flxRecordFieldTypeIcon2"] = {
            "isVisible": false
          };
          segData[i]["lblRecordFieldTypeIcon1"] = {
            "text": (segData[i].isBusinessAccount === "true") || (segData[i].isBusinessPayee === "1") ? "r" : "s"
          };
          segData[i]["imgRecordFieldTypeIcon2"] = {
            "src": ""
          };
          segData[i]["flxAccountsDropdownList"] = {
            "accessibilityConfig": {
                "a11yLabel": "Account Name" +" "+ segData[i].lblRecordField1.text +" "+
                "Account Type" +" "+ segData[i].lblRecordField3.text + " "
                 + "Amount" +" "+ segData[i].lblRecordField2.text,
                 "a11yARIA": {
                    "tabindex": 0,
                    "role":"button"
                }
              },
            "height": "60dp"
        };
          segData[i]["flxAccountsDropdownListMobile"] = {
            "height": "60dp"
          };
          if (!this.isSingleCustomerProfile) {
            segData[i].lblRecordField4 = {
              isVisible: true,
              text: this.getTruncatedCustomerNameAndId(segData[i].MembershipName, segData[i].Membership_id),
              skin: "ICSknLbl72727213PX",
              left: "10dp"
            }
          }
          if(scope.isLargeAccounts()) {
            segData[i].lblRecordField2.isVisible = false;
          } else {
            segData[i].lblRecordField2.isVisible = true;
          }
        }
        scope.FromRecords = segData;
        if (!scope.isEmptyNullOrUndefined(scope.groupIdentifier)) {
          scope.groupedFromRecords = scope.prepareAccountsSegmentData(segData, "From");
        } else {
          scope.groupedFromRecords = segData;
        }
        scope.view.segFromAccounts.setData(scope.groupedFromRecords);
        scope.showLoadingIndicator(false, "From");
        scope.setAccountsDropdownHeight("From");
      } catch (err) {
        var errorObj = {
          "level": "ComponentController",
          "method": "setFromAccountsList",
          "error": err
        };
        scope.onError(errorObj);
      }
    },
    setAccountsSegmentTemplateAndWidgetMap: function (segWidget) {
      var scope = this;
      try {
        if (kony.application.getCurrentBreakpoint() === 640) {
          segWidget.sectionHeaderTemplate = "flxAccountsDropdownHeaderMobile";
          segWidget.rowTemplate = "flxAccountsDropdownListMobile";
        } else {
          segWidget.sectionHeaderTemplate = "flxAccountsDropdownHeader";
          segWidget.rowTemplate = "flxAccountsDropdownList";
        }
        segWidget.widgetDataMap = {
          "lblRecordType": "lblRecordType",
          "lblDropdownIcon": "lblDropdownIcon",
          "flxRecordFieldType": "flxRecordFieldType",
          "lblRecordField1": "lblRecordField1",
          "lblRecordField2": "lblRecordField2",
          "flxRecordFieldTypeIcon1": "flxRecordFieldTypeIcon1",
          "flxRecordFieldTypeIcon2": "flxRecordFieldTypeIcon2",
          "lblRecordFieldTypeIcon1": "lblRecordFieldTypeIcon1",
          "imgRecordFieldTypeIcon2": "imgRecordFieldTypeIcon2",
          "lblRecordField3": "lblRecordField3",
          "lblRecordField4": "lblRecordField4",
          "flxAccountsDropdownList": "flxAccountsDropdownList",
          "flxAccountsDropdownListMobile": "flxAccountsDropdownListMobile",
          "flxDropdownIcon": "flxDropdownIcon"
        };
      } catch (err) {
        var errorObj = {
          "level": "ComponentController",
          "method": "setAccountsSegmentTemplateAndWidgetMap",
          "error": err
        };
        scope.onError(errorObj);
      }
    },
    hasBuisnessAccounts: function (data) {
      var scope = this;
      try {
        var businessAccountFlag = false;
        for (var i = 0; i < data.length; i++) {
          if (!(scope.isEmptyNullOrUndefined(data[i]["isBusinessAccount"]))) {
            if (data[i]["isBusinessAccount"] == "true") {
              businessAccountFlag = true;
              break;
            }
          }
        }
        return businessAccountFlag;
      } catch (err) {
        var errorObj = {
          "level": "ComponentController",
          "method": "hasBuisnessAccounts",
          "error": err
        };
        scope.onError(errorObj);
      }
    },
    hasMixAccounts: function (data) {
      var scope = this;
      try {
        var businessAccountFlag = false, personalAccountFlag = false;
        for (var i = 0; i < data.length; i++) {
          if (!(scope.isEmptyNullOrUndefined(data[i]["isBusinessAccount"]))) {
            if (data[i]["isBusinessAccount"] == "true") {
              businessAccountFlag = true;
            } else {
              personalAccountFlag = true;
            }
          }
        }
        return businessAccountFlag && personalAccountFlag;
      } catch (err) {
        var errorObj = {
          "level": "ComponentController",
          "method": "hasMixAccounts",
          "error": err
        };
        scope.onError(errorObj);
      }
    },
    setToAccountsList: function () {
      this.collectionObj = UnifiedTransferStore.getState();
      var scope = this;
      try {
        scope.setAccountsSegmentTemplateAndWidgetMap(scope.view.segToAccounts);
        var segData = scope.performSegmentDataMapping("segToAccounts");
        var icon1Visibility = scope.hasMixAccounts(segData);
        for (var i = 0; i < segData.length; i++) {
            if(scope.context.transferType === "Same Bank") {
              segData[i]["lblRecordField3"]["isVisible"] = !segData[i]["isExternalAccount"];
              if (!this.isSingleCustomerProfile && segData[i].accountType !== "CreditCard" && !segData[i].isSameBankAccount) {  
                segData[i].lblRecordField4 = {
                  isVisible: true,
                  text: this.getTruncatedCustomerNameAndId(segData[i].MembershipName, segData[i].Membership_id),
                  skin: "ICSknLbl72727213PX",
                  left: "10dp"
                }
              }
              if(scope.isLargeAccounts()) {
                segData[i].lblRecordField2.isVisible = false;
              } else {
                segData[i].lblRecordField2.isVisible = true;
              }
            } else {
              segData[i]["lblRecordField3"]["isVisible"] = true;
              segData[i]["lblRecordField3"]["text"] = segData[i].lblRecordField2.text;
              segData[i].lblRecordField2.isVisible = false;
              segData[i]["lblRecordField3"]["skin"] = "ICSknLbl72727213PX";
              segData[i]["lblRecordField3"]["left"] = "0dp";
            }
            segData[i]["flxRecordFieldTypeIcon1"] = {
              "isVisible": icon1Visibility && !segData[i]["isExternalAccount"]
            };
          segData[i]["flxRecordFieldTypeIcon2"] = {
            "isVisible": false
          };
          segData[i]["lblRecordFieldTypeIcon1"] = {
            "text": (segData[i].isBusinessAccount === "true") || (segData[i].isBusinessPayee === "1") ? "r" : "s"
          };
          segData[i]["imgRecordFieldTypeIcon2"] = {
            "src": ""
          };
          segData[i]["flxAccountsDropdownList"] = {
            "accessibilityConfig": {
                "a11yLabel":  (segData[i].lblRecordField2.text !== undefined) && (segData[i].lblRecordField1.text !== undefined)? "Account Name "  + segData[i].lblRecordField1.text + " Account Type "+ segData[i].lblRecordField3.text  +" Amount "+ segData[i].lblRecordField2.text : "Account Name " + segData[i].lblRecordField1.text + "",
                "a11yARIA": {
                    "tabindex": 0,
                    "role": "button"
                }
            },
            "height": "60dp"
          };
          if(segData[i].lblRecordField2.isVisible === false) {
            segData[i]["flxAccountsDropdownList"] = {
              "accessibilityConfig": {
                  "a11yLabel":  (segData[i].lblRecordField2.text !== undefined) && (segData[i].lblRecordField1.text !== undefined)? "Account Name "  + segData[i].lblRecordField1.text + " Account Type "+ segData[i].lblRecordField3.text  : "Account Name " + segData[i].lblRecordField1.text + "",
                  "a11yARIA": {
                      "tabindex": 0,
                      "role": "button"
                  }
              },
              "height": "60dp"
            };
          }
          if (kony.application.getCurrentForm().id === "frmUTFDomesticTransfer" || kony.application.getCurrentForm().id === "frmUTFInternationalTransfer") {
            segData[i]["flxAccountsDropdownList"] = {
              "accessibilityConfig": {
                "a11yLabel": segData[i].lblRecordField3.isVisible === true ? "Account Name " + segData[i].lblRecordField1.text + " Account Type " + segData[i].lblRecordField3.text + " Amount " + segData[i].lblRecordField2.text : "Account Name " + segData[i].lblRecordField1.text + " Bank name " + segData[i].lblRecordField2.text,
                "a11yARIA": {
                  "tabindex": 0,
                  "role": "button"
                }
              },
              "height": "60dp"
            }
            if(segData[i].lblRecordField2.isVisible === false) {
              segData[i]["flxAccountsDropdownList"] = {
                "accessibilityConfig": {
                    "a11yLabel":  (segData[i].lblRecordField2.text !== undefined) && (segData[i].lblRecordField1.text !== undefined)? "Account Name "  + segData[i].lblRecordField1.text + " Account Type "+ segData[i].lblRecordField3.text  : "Account Name " + segData[i].lblRecordField1.text + "",
                    "a11yARIA": {
                        "tabindex": 0,
                        "role": "button"
                    }
                },
                "height": "60dp"
              };
            }
          }
          segData[i]["flxAccountsDropdownListMobile"] = {
            "height": "60dp"
          };
        }
        scope.ToRecords = segData;
        if (!scope.isEmptyNullOrUndefined(scope.groupIdentifier)) {
          scope.groupedToRecords = scope.prepareAccountsSegmentData(segData, "To");
        } else {
          scope.groupedToRecords = segData;
        }
        scope.view.segToAccounts.setData(scope.groupedToRecords);
        scope.showLoadingIndicator(false, "To");
        scope.setAccountsDropdownHeight("To");
      } catch (err) {
        var errorObj = {
          "level": "ComponentController",
          "method": "setToAccountsList",
          "error": err
        };
        scope.onError(errorObj);
      }
    },
    setSwiftLookUp: function () {
      this.collectionObj = UnifiedTransferStore.getState();
      var scope = this;
      try {
        if (kony.application.getCurrentBreakpoint() === 640) {
          this.view.segLookupRecords.rowTemplate = "flxMobLookupRecord";
          this.view.flxMobLookupHeader.setVisibility(true);
          this.view.flxLookupHeader.setVisibility(false);
          this.view.segLookupRecords.widgetDataMap = {
            "lblLookupColumn1Value": "lblLookupColumn1Value",
            "lblLookupColumnValue2": "lblLookupColumnValue2",
            "lblLookupColumnValue3": "lblLookupColumnValue3",
            "lblColumn1": "lblColumn1",
            "lblColumn2": "lblColumn2",
            "flxLookupRow": "flxLookupRow"
          };
        } else {
          this.view.segLookupRecords.rowTemplate = "ResourcesMA/flxLookupRecordList";
          this.view.flxMobLookupHeader.setVisibility(false);
          this.view.flxLookupHeader.setVisibility(true);
          this.view.segLookupRecords.widgetDataMap = {
            "lblLookupColumn1Value": "lblLookupColumn1Value",
            "lblLookupColumnValue2": "lblLookupColumnValue2",
            "lblLookupColumnValue3": "lblLookupColumnValue3",
            "flxColumn3Value": "flxColumn3Value",
            "flxLookupRecordList": "flxLookupRecordList",
            "flxLookupRecordValues": "flxLookupRecordValues",
            "flxColumn1Value": "flxColumn1Value",
            "flxColumn2Value": "flxColumn2Value",
            "flxColumn3Value": "flxColumn3Value"
          };
        }
        var segData = scope.performSegmentDataMapping("segLookupRecords");
        for (var i = 0; i < segData.length; i++) {
          segData[i]["flxColumn3Value"] = {
            "onClick": scope.getSwiftData.bind(scope.view.segLookupRecords.selectedRowItems)
          };
          segData[i]["lblLookupColumnValue2"] = {
            "text": segData[i].bankName + ", " + segData[i].city + ", " + segData[i].country
          };

        }
        kony.application.getCurrentForm().segLookupRecords.setData(segData);
      } catch (err) {
        var errorObj = {
          "level": "ComponentController",
          "method": "setSwiftLookUp",
          "error": err
        };
        scope.onError(errorObj);
      }
    },
    /**
     * getSwiftData
     * @api : getSwiftData
     * Method to get selected data from lookup table once row cliked in look up table
     * @return : NA
     */
    getSwiftData: function (scope, args) {
      var form = kony.application.getCurrentForm();
      var selectedRowItem = form.segLookupRecords.data[args.rowIndex]
      var bankAddress = selectedRowItem.lblLookupColumnValue2.text;
      var bic = selectedRowItem.bic;
      form.remove(kony.application.getCurrentForm().flxLookups);
      this.view.tbxPayeeDetail2.text = bankAddress || "";
      this.view.tbxPayeeDetail2.skin = "ICSknTbxDisabledSSPreg42424215px";
      this.view.tbxPayeeDetail1.text = bic || "";
      this.businessController.storeInCollection({
        "tbxPayeeDetail2": this.view.tbxPayeeDetail2.text,
        "tbxPayeeDetail1": this.view.tbxPayeeDetail1.text
      });
      if (!scope.isEmptyNullOrUndefined(bic)) {
        scope.businessController.invokeCustomVerbforValidateSwiftCode("tbxPayeeDetail1");
      }
    },
     /**
      * moveToFirst
      * Method to move the item to 0th index
      * @return : data
      */
    moveToFirst: function(data, item) {
       index = data.indexOf(item);
       if (index > -1) {
        data.splice(index, 1);
        data.unshift(item);
       }
      return data;
    },   

    prepareAccountsSegmentData: function (recordsList, fieldType) {
      var scope = this;
      try {
        var data = [];
        var groupedRecordsList = this.groupAccountsData(recordsList, fieldType);
        var types = [];
        if(fieldType === "From") {
          types = this.moveToFirst(Object.keys(groupedRecordsList), "Favourite");
        } else if (fieldType === "To") { // Conditon to move the Recently Used Accounts to the start of the list
          types = this.moveToFirst(Object.keys(groupedRecordsList), "RecentlyUsed");
        } else {
          types = Object.keys(groupedRecordsList);
        }
        if (types.length != 0) {
          for (var i = 0; i < types.length; i++) {
            var displayText;
            if (types[i] != "undefined") {
              displayText = this.groupIdentifier["segregation"][types[i]];
            } else {
              displayText = this.groupIdentifier["segregation"]["default"];
            }
            if (scope.isEmptyNullOrUndefined(displayText)) {
              displayText = types[i];
            }
            let headerDisplayText = !this.isSingleCustomerProfile ? this.getTruncatedHeaderText(displayText) : displayText;
            // Logic to Display the header text without number for Recently Used
            let hearderText = "";
            if(headerDisplayText === 'Recently Used'){
              hearderText = headerDisplayText;
            } else {
              hearderText = headerDisplayText + " (" + groupedRecordsList[types[i]].length + ")";
            }
            data[i] = [{
              "lblRecordType": {
                "text": hearderText
              },
              "lblDropdownIcon": {
              "text": "P",
                "accessibilityConfig": { "a11yHidden": true }
              },
              "flxDropdownIcon": {
                "accessibilityConfig":{ 
                  a11yLabel: "ShowMore"+" "+ hearderText,
                                    a11yARIA: {
                                    "aria-expanded": true,
                                    "role": "button",
                                    tabindex:0
                                }
                                },
                "onClick": scope.showOrHideAccountSection.bind(scope, fieldType)
              }
            },
            groupedRecordsList[types[i]]]
          }
        }
        return data;
      } catch (err) {
        var errorObj = {
          "level": "ComponentController",
          "method": "prepareAccountsSegmentData",
          "error": err
        };
        scope.onError(errorObj);
      }
    },
    groupAccountsData: function (data, fieldType) {
      var scope = this;
      try {
        var internalContract = this.groupIdentifier["internal"];
        if (!scope.isEmptyNullOrUndefined(internalContract)) {
          var interalKey = internalContract.identifier;
        }
        var externalContract = this.groupIdentifier["external"];
        if (!scope.isEmptyNullOrUndefined(externalContract)) {
          var externalKey = externalContract.identifier;
        }
        if (data !== undefined) {
          var hasBuisnessAccounts = this.hasBuisnessAccounts(data);
          if (hasBuisnessAccounts) {
            return data.reduce(function (value, obj) {
              if (obj.isBusinessAccount == "true") {
                (value[obj["MembershipName"]] = value[obj["MembershipName"]] || []).push(obj);
                return value;
              } else {
                if (!(obj.isBusinessAccount === null || obj.isBusinessAccount === undefined || obj.isBusinessAccount === "")) {
                  (value[obj["otherAccounts"]] = value[obj["otherAccounts"]] || []).push(obj);
                  return value;
                } else {
                  (value[obj["GroupField"]] = value[obj["GroupField"]] || []).push(obj);
                  return value;
                }
              }
            }, {});
          } else if (!this.isSingleCustomerProfile) {
            return data.reduce(function (value, obj) {
              if (obj.isExternalAccount == false) {
                if (fieldType === "From" && obj.favouriteStatus === "1") {
                  (value["Favourite"] = value["Favourite"] || []).push(obj);
                }
                // Adding the condition to group  RecentlyUsed Accounts
                if (fieldType === "To" && obj.isRecentlyUsed === "true") {
                  (value["RecentlyUsed"] = value["RecentlyUsed"] || []).push(obj);
                }
                if (obj.MembershipName) {
                  (value[obj["MembershipName"] + " - "+ obj["Membership_id"]] = value[obj["MembershipName"] + " - "+ obj["Membership_id"]] || []).push(obj);
                } else if (!kony.sdk.isNullOrUndefined(interalKey) || interalKey === "") {
                    (value[obj[interalKey]] = value[obj[interalKey]] || []).push(obj);
                  } else {
                    (value[obj["GroupField"]] = value[obj["GroupField"]] || []).push(obj);
                  }
                return value;
              } else {
                if (!(externalKey === null || externalKey === undefined || externalKey === "")) {
                  if (!externalKey.includes(",")) {
                    (value[obj[externalKey]] = value[obj[externalKey]] || []).push(obj);
                    return value;
                  } else {
                    var indentifierKey = externalKey.split(",");
                    for (var i = 0; i < indentifierKey.length; i++) {
                      if (obj[indentifierKey[i]]) {
                        (value[obj[indentifierKey[i]]] = value[obj[indentifierKey[i]]] || []).push(obj);
                        return value;
                      }
                    }
                  }
                } else {
                  // Adding the condition to group  RecentlyUsed Accounts
                  if (fieldType === "To" && obj.isRecentlyUsed === "true") {
                    (value["RecentlyUsed"] = value["RecentlyUsed"] || []).push(obj);
                  }
                  (value[obj["GroupField"]] = value[obj["GroupField"]] || []).push(obj);
                  return value;
                }
              }
            }, {});
          } else {
            return data.reduce(function (value, obj) {
              if (obj.isExternalAccount == false) {
                if (!(interalKey === null || interalKey === undefined || interalKey === "")) {
                  if(fieldType === "From" && obj.favouriteStatus === "1") {
                    (value["Favourite"] = value["Favourite"] || []).push(obj); 
                  }
                  // Adding the condition to group  RecentlyUsed Accounts
                  if (fieldType === "To" && obj.isRecentlyUsed === "true") {
                    (value["RecentlyUsed"] = value["RecentlyUsed"] || []).push(obj);
                  }
                  (value[obj[interalKey]] = value[obj[interalKey]] || []).push(obj);
                  return value;
                } else {
                  (value[obj["GroupField"]] = value[obj["GroupField"]] || []).push(obj);
                  return value;
                }
              } else {
                if (!(externalKey === null || externalKey === undefined || externalKey === "")) {
                  if(fieldType === "From" && obj.favouriteStatus === "1") {
                    (value["Favourite"] = value["Favourite"] || []).push(obj); 
                  }
                  // Adding the condition to group  RecentlyUsed Accounts
                  if (fieldType === "To" && obj.isRecentlyUsed === "true") {
                    (value["RecentlyUsed"] = value["RecentlyUsed"] || []).push(obj);
                  }
                  if (!externalKey.includes(",")) {
                    (value[obj[externalKey]] = value[obj[externalKey]] || []).push(obj);
                    return value;
                  } else {
                    var indentifierKey = externalKey.split(",");
                    for (var i = 0; i < indentifierKey.length; i++) {
                      if (obj[indentifierKey[i]]) {
                        (value[obj[indentifierKey[i]]] = value[obj[indentifierKey[i]]] || []).push(obj);
                        return value;
                      }
                    }
                  }
                } else {
                  // Adding the condition to group  RecentlyUsed Accounts
                  if (fieldType === "To" && obj.isRecentlyUsed === "true") {
                    (value["RecentlyUsed"] = value["RecentlyUsed"] || []).push(obj);
                  }
                  (value[obj["GroupField"]] = value[obj["GroupField"]] || []).push(obj);
                  return value;
                }
              }
            }, {});
          }
        }
        else return {};
      } catch (err) {
        var errorObj = {
          "level": "ComponentController",
          "method": "groupAccountsData",
          "error": err
        };
        scope.onError(errorObj);
      }
    },
    onFromAccountSelection: function () {
      var scope = this;
      try {
        var selectedRecord = this.view["segFromAccounts"].selectedRowItems[0];
        scope.view["flxClearFromText"].setVisibility(false);
        scope.view["flxFromDropdown"].setVisibility(true);
        scope.view["tbxFromAccount"].setVisibility(false);
        scope.view["lblFromRecordField1"].setVisibility(true);
        scope.view["lblFromRecordField2"].setVisibility(false);
        scope.view["tbxFromAccount"].text = selectedRecord.lblRecordField1.text || "";
        scope.view["lblFromRecordField1"].text = selectedRecord.lblRecordField1.text || "";
        if(scope.isLargeAccounts() && selectedRecord && selectedRecord.accountID) {
          scope.getLatestBalance(selectedRecord.accountID, scope.view["lblAvailableBalanceValue"], scope.view["flxAvailableBalance"]);
        } else {
          scope.view["lblAvailableBalanceValue"].text = selectedRecord.lblRecordField2.text || "";
          scope.view["flxAvailableBalance"].setVisibility(true);
        }
        var breakpoint = kony.application.getCurrentBreakpoint();
        if(breakpoint === 640) {
        scope.view.flxFromAccountField.height = "80dp";
        scope.view.flxFromAccountTextBoxAndIcon.height = "80dp";
        scope.view.flxFromAccountSegment.top = "-38dp";
        scope.view.flxNoFromRecords.top = "-38dp";
        }
        if (scope.view.flxFromAccountSegment.isVisible === true) {
          scope.view.flxFromTextBox.accessibilityConfig = {
           // "a11yLabel" : this.view["lblFromRecordField1"].text,
            a11yARIA: {
              tabindex: 0,
              "role":"combobox",
            "aria-expanded": "false",
            "aria-labelledby": "lblFromKeyDummy"
            }
          };
        }
        scope.view.flxFromAccountSegment.setVisibility(false);
        if (scope.FromSearchApplied) {
          scope.view["segFromAccounts"].removeAll();
          scope.view["segFromAccounts"].setData(scope["groupedFromRecords"]);
        }
        if (scope.context.transferType !== "Pay a Person" || kony.application.getCurrentForm().id === "frmUTFP2PTransfer") {
          scope.view.flxFromTextBox.setActive(true);
        }
        scope.businessController.storeSelectedAccountDataInCollection(selectedRecord, "From");
        if (scope.context.transferType === "Same Bank") {
          scope.view.segToAccounts.removeAll();
          scope.businessController.filterAccountRecordsOnSelection(selectedRecord, scope.context.transferType, "From");
        }
        if (scope.context.transferType === "Same Bank") {
          scope.setTransferCurrencyFieldFromAccounts(true);
        }
        if (scope.context.transferType === "Pay a Person") {
          scope.view.lblSelectedCurrencySymbol.text = scope.businessController.getCurrencySymbol(selectedRecord.currencyCode);
          scope.view.lblSelectedTransferCurrency.text = scope.view.lblSelectedCurrencySymbol.text + " " + selectedRecord.currencyCode;
          scope.view.flxTransferCurrencyDropdown.setEnabled(false);
          scope.view.flxTransferCurrencyDropdown.skin = "ICSknFlxDisabled";
          scope.view.lblTransferCurrencyDropdownIcon.setVisibility(false);
          scope.businessController.storeInCollection({ "transactionCurrency": selectedRecord.currencyCode });
        }
        scope.view.lblTransferCurrency.accessibilityConfig = { 
                    a11yLabel: scope.view.lblTransferCurrency.text + " " + scope.view.lblSelectedTransferCurrency.text,
                    a11yARIA: {
                      tabindex: -1
                    },
                  };
        scope.setDropdownLabel("From"); 
        //Show or Hide the CBPR fields based on spotlight configuration  
        scope.setDefaultOtherOptionalDetails(false); 
      } catch (err) {
        var errorObj = {
          "level": "ComponentController",
          "method": "onFromAccountSelection",
          "error": err
        };
        scope.onError(errorObj);
      }
    },
    onToAccountSelection: function () {
      var scope = this;
      try {
        this.isLoanAccountSelected = false;
        this.businessController.storeInCollection({
          loanRepayOrderInitiationType : null
        });
        var selectedRecord = this.view["segToAccounts"].selectedRowItems[0];
        scope.view["flxClearToText"].setVisibility(false);
        scope.view["tbxToAccount"].setVisibility(false);
        scope.view["lblToRecordField1"].setVisibility(true);
        scope.view["lblToRecordField2"].setVisibility(false);
        scope.view["tbxToAccount"].text = selectedRecord.lblRecordField1.text || "";
        scope.view["lblToRecordField1"].text = selectedRecord.lblRecordField1.text || "";
        scope.view["lblToRecordField2"].text = selectedRecord.lblRecordField2.text || "";
        scope.setBankName();
        var breakpoint = kony.application.getCurrentBreakpoint();
        if(breakpoint === 640) {
         scope.view.flxToAccountTextBoxAndIcon.height = "70dp";
         scope.view.flxToAccountField.height = "160dp";
         scope.view.flxToAccountSegment.top = "-30dp";
         scope.view.flxNoToRecords.top = "-30dp";
        }
		if(undefined !== selectedRecord.payeeVerification && "Success" === selectedRecord.payeeVerification){
          scope.view["lblVerifiedPayee"].setVisibility(true);
          scope.view["lblToRecordField2"].right = "50px";  
          this.view.lblVerifyCheckbox.text = this.CHECBOX_UNSELECTED;
          this.view.lblVerifyCheckbox.skin = this.CHECKBOX_UNSELECTED_SKIN;
          this.view.flxVerifyCheckbox.setEnabled(true);
          this.view.flxVerifyCheckbox.accessibilityConfig = {
                  a11yARIA: {
                    role: "checkbox",
                    "aria-labelledby":"lblVerifyPayeeTxt",
                    "aria-checked": false,
                  },}
        }else{
          scope.view["lblVerifiedPayee"].setVisibility(false);
          scope.view["lblToRecordField2"].right = "30px";
          this.view.lblVerifyCheckbox.text=this.CHECBOX_SELECTED; 
          this.view.lblVerifyCheckbox.skin=this.CHECKBOX_SELECTED_SKIN;
          if(scope.payeeVerification === "mandatory"){
              this.view.lblVerifyCheckbox.text=this.CHECBOX_SELECTED;
              this.view.lblVerifyCheckbox.skin=this.CHECKBOX_SELECTED_DISABLED_SKIN;
              this.view.flxVerifyCheckbox.setEnabled(false);
          }
        }																								  
        var countryID;
        if(selectedRecord.bankCountryName!=""){
        var countriesList= this.collectionObj.Collection.countries;
        countryID = countriesList.find(item => item[1] === selectedRecord.bankCountryName);
        }
        if(selectedRecord.country!=""){
          var countriesList= this.collectionObj.Collection.countries;
          payeeCountryID = countriesList.find(item => item[1] === selectedRecord.country);
        }
        scope.businessController.storeInCollection({
          "payeeBankStreet": selectedRecord.streetName || "",
          "payeeBankTown": selectedRecord.townName || "",
          "payeeBankCountry": selectedRecord.bankCountryName || "",
          "payeeBankCountryID": countryID?countryID[0] : "",
          "payeeCountryID": payeeCountryID?payeeCountryID[0] : ""
        })
        if (scope.view.flxToAccountSegment.isVisible === true) {
          scope.view.flxToTextBox.accessibilityConfig = {
            a11yARIA: {
              tabindex: 0,
              "role":"combobox",
            "aria-expanded": "false",
            "aria-labelledby": "lblToKeyDummy"
            }
          };
        }
        if(scope.payeeVerification==="optional")
        scope.checkVerifyPayeeConfigForCountryCode(selectedRecord,countryID);
        scope.view.flxToAccountSegment.setVisibility(false);
        scope.businessController.storeSelectedAccountDataInCollection(selectedRecord, "To");
        if (selectedRecord.isExternalAccount === true) {
          scope.setPayeeDetailFields(selectedRecord);
          if (scope.context.transferType !== "Pay a Person") {
            scope.setPayeeAddressDetailsFields(selectedRecord);
          } else {
            scope.view.flxPayeeAddressField.setVisibility(false);
          }
        } else {
          scope.view.flxPayeeAddressField.setVisibility(false);
        }
        if (scope.context.transferFlow !== "Edit") {
          this.resetFrequencyFieldVisibility();
          if (scope.context.transferType === "Same Bank") {
            if (selectedRecord.accountType == "CreditCard") {
              this.view.tbxAmount.text = "";
              this.setCreditCardView(selectedRecord);
              this.onPaymentAmountTypeSelect(1);
            } else if (selectedRecord.accountType == "Loan") {
              this.view.tbxAmount.text = "";
              this.setLoanView(selectedRecord);
              this.onPaymentAmountTypeSelect(1);
            } else {
              this.view.flxPaymentAmountTypeField.setVisibility(false);
              this.view.flxAmountField.setVisibility(true);
              this.view.flxFrequencyField.setVisibility(true);
              this.view.flxEndDate.setVisibility(false);
              this.view.flxRecurrences.setVisibility(false);
              this.view.flxDueDate.setVisibility(false);
            }
            if (scope.context.transferFlow !== "Repeat") {
              scope.businessController.storeInCollection({
                "frequencyType": "Once",
                "frequencyEndDate": "",
                "formattedEndOnDate": "",
                "localeBasedEndOnDate": "",
                "tbxRecurrences": ""
              });
            }
            if (selectedRecord.accountType === "Savings" || selectedRecord.accountType === "Checking") {
              scope.view.segFromAccounts.removeAll();
              scope.businessController.filterAccountRecordsOnSelection(selectedRecord, scope.context.transferType, "To");
            }
          }
          if (scope.ToSearchApplied) {
            scope.view["segToAccounts"].removeAll();
            scope.view["segToAccounts"].setData(scope["groupedToRecords"]);
            
          }
          if (scope.context.transferType === "Same Bank") {
            if (selectedRecord.accountType === "External") {
              //this.setDefaultPayeeVerificationConfigs();
              if(this.view.flxPayeeVerify.isVisible === false) {
                scope.businessController.invokeCustomVerbforGetBeneficiaryCurrency();
              }
            } else {
              this.view.lblVerifyCheckbox.text=this.CHECBOX_UNSELECTED;
              this.view.lblVerifyCheckbox.skin=this.CHECKBOX_GREY_SKIN;
              this.view.flxVerifyCheckbox.setEnabled(false);
              this.view.lblVerifyPayeeTxt.skin=this.labelSkin;
              scope.setTransferCurrencyFieldFromAccounts(true);
            }
          }
          if (!scope.isEmptyNullOrUndefined(selectedRecord.swiftCode)) {
            scope.businessController.invokeCustomVerbforValidateSwiftCode();
          }
        }
        scope.view.flxToTextBox.setActive(true);
        scope.setDropdownLabel("To");
      } catch (err) {
        var errorObj = {
          "level": "ComponentController",
          "method": "onToAccountSelection",
          "error": err
        };
        scope.onError(errorObj);
      }
    },
    checkVerifyPayeeConfigForCountryCode: function (selectedRecord, countryID) {
      var countryCode = selectedRecord.swiftCode ? selectedRecord.swiftCode.substring(4, 6) : "";
      if (countryCode == "") {
        countryCode = selectedRecord.clearingIdentifierCode ? selectedRecord.clearingIdentifierCode.substring(0, 2) : countryID ? countryID[0] : "";
      }
      this.selectVerifyPayeeForMandatoryCountryCode(countryCode);
    },
    hideFromDropdown : function(){
      this.view.flxFromAccountSegment.setVisibility(false);
      this.view.flxNoFromRecords.setVisibility(false);
      this.view.flxClearFromText.setVisibility(false);
      this.setDropdownLabel("From");
      this.view.flxFromDropdown.setVisibility(true);
      this.view.tbxFromAccount.setVisibility(false);
      this.view.lblFromRecordField1.setVisibility(true);
      this.view.flxFromDropdown.accessibilityConfig = {
        "a11yLabel" : "collapsed button",             
      }
      var breakpoint = kony.application.getCurrentBreakpoint();
      if(breakpoint === 640 && this.view.flxAvailableBalance.isVisible === false) {
        this.adjustAlignmentForFromFieldForMobileBreakpoint();
      }
    },
    hideToDropdown : function(){
      this.view.flxToAccountSegment.setVisibility(false);
      this.view.flxNoToRecords.setVisibility(false);
      this.view.flxClearToText.setVisibility(false);
      this.setDropdownLabel("To");
      this.view.flxToDropdown.setVisibility(true);
      this.view.tbxToAccount.setVisibility(false);
      this.view.lblToRecordField1.setVisibility(true);
      var breakpoint = kony.application.getCurrentBreakpoint();
      if(breakpoint === 640 && this.view.flxBankName.isVisible === false) {
       this.adjustAlignmentForToFieldForMobileBreakpoint();
      }
    },
    iconSeg: function(params) {
      if (params[2].sectionIndex === params[2].widgetInfo.data.length - 1) {
              if (params[2].widgetInfo.data[params[2].sectionIndex][0].lblDropdownIcon.text === "O") {
                  if (this.view.flxFromAccountSegment.isVisible === true) {
                      params[1].preventDefault();
                      this.view.flxFromAccountSegment.setVisibility(false);
                      this.view.tbxFromAccount.setVisibility(false);
                      this.view.tbxFromAccount.accessibilityConfig = {
                          a11yARIA: {
                              "aria-autocomplete": "list",
                              "aria-expanded": false,
                              "role": "combobox",
                              "aria-labelledby": "lblFromKeyDummy",
                              "aria-required": true,
                              "aria-controls": "flxFromAccountSegment"
                          },
                      };
                      this.view.flxFromTextBox.setActive(true);
                      this.view.lblFromDropdown.text = "O";
                  }
                  if (this.view.flxToAccountSegment.isVisible === true) {
                      params[1].preventDefault();
                      this.hideCurrencyDropdown();
                      this.view.flxToAccountSegment.setVisibility(false);
                      // if (!this.view.flxTransferCurrencyDropdown.enable) {
                      //     this.view.tbxAmount.setActive(true);
                      //     this.view.flxTransferCurrencyList.setVisibility(false);
                      // } else { 
                      this.view.tbxToAccount.setVisibility(false);
                      this.view.tbxToAccount.accessibilityConfig = {
                          a11yARIA: {
                              "aria-autocomplete": "list",
                              "aria-expanded": false,
                              "role": "combobox",
                              "aria-labelledby": "lblToKeyDummy",
                              "aria-required": true,
                              "aria-controls": "flxToAccountSegment"
                          },
                      };
                      this.view.flxToTextBox.setActive(true);
                      this.view.lblToDropdown.text = "O";
                  }
              }
      }
  },
    
    /**
     * filters from account dropdown segment
     * @returns NA
     */
    filterFromAccounts: function () {
      var scope = this;
      if (event && event.keyCode === 27) {
        this.hideFromDropdown();
        this.view.tbxFromAccount.setActive(true);
        return;
      }
      try {
        this.view.flxClearFromText.setVisibility(true);
        this.view.flxFromDropdown.setVisibility(false);
        var searchText = this.view.tbxFromAccount.text.toLowerCase();
        this.FromsearchApplied = false;
        this.view.tbxFromAccount.accessibilityConfig = {
          a11yARIA: {
            "aria-autocomplete": "list",
            "aria-expanded": true,
            "role": "combobox",
            "aria-labelledby": "lblFromKeyDummy",
            "aria-required": true,
            "aria-controls": "flxFromAccountSegment"
          },
        };
        if (searchText != "") {
          if(searchText.includes("..")) {
            let splitText = searchText.split("....");
            searchText = splitText.length === 2 ? splitText[1] : splitText[0];
          }
          var data = this.FromRecords;
          let searchCriteria = [{field:"accountID"},{field:"accountName"}]; 
          let result = this.filterData(data, searchText, searchCriteria);
          if (!(result.length > 0)) {
            this.view.flxFromAccountSegment.setVisibility(false);
            this.view.flxNoFromRecords.setVisibility(true);
          } else {
            this.FromsearchApplied = true;
            //result = this.prepareAccountsSegmentData(result, "From");
            this.view.segFromAccounts.removeAll();
            this.view.segFromAccounts.setData(result);
            this.view.flxFromAccountSegment.setVisibility(true);
            this.view.flxNoFromRecords.setVisibility(false);
          }
        } else {
          this.FromsearchApplied = false;
          this.view.segFromAccounts.removeAll();
          this.view.segFromAccounts.setData(this.groupedFromRecords);
          this.view.flxFromAccountSegment.setVisibility(true);
          this.view.flxNoFromRecords.setVisibility(false);
          this.view.flxClearFromText.setVisibility(false);
          this.view.flxFromDropdown.setVisibility(true);
          this.view.lblFromRecordField1.text = "";
          this.view.lblFromRecordField2.text = "";
          this.view.flxAvailableBalance.setVisibility(false);
        }
        scope.setAccountsDropdownHeight("From");
        scope.enableOrDisableContinueButton();
        scope.setDropdownLabel("From");
      } catch (err) {
        var errorObj = {
          "level": "ComponentController",
          "method": "filterFromAccounts",
          "error": err
        };
        scope.onError(errorObj);
      }
    },

    filterToAccounts: function () {
      var scope = this;
      if (event && event.keyCode === 27) {
        this.hideToDropdown();
        this.view.tbxToAccount.setActive(true);
        return;
      }
      try {
        if(this.ToRecords.length == 0){
          this.view.flxToAccountSegment.setVisibility(false);
          this.view.flxNoToRecords.setVisibility(true);
          this.view.flxToTextBox.accessibilityConfig = {
            a11yARIA: {
              tabindex: 0,
              "role":"combobox",
            "aria-expanded": "true",
            "aria-labelledby": "lblToKeyDummy"
            }
          };
          return;
        }
        this.view.flxClearToText.setVisibility(true);
        this.view.flxToDropdown.setVisibility(false);
        var searchText = this.view.tbxToAccount.text.toLowerCase();
        this.TosearchApplied = false;
        this.view.tbxToAccount.accessibilityConfig = {
          a11yARIA: {
            "aria-autocomplete": "list",
            "aria-expanded": true,
            "role": "combobox",
            "aria-labelledby": "lblToKeyDummy",
            "aria-required": true,
            "aria-controls": "flxToAccountSegment"
          },
        };
        if (searchText != "") {
          if(searchText.includes("..")) {
            let splitText = searchText.split("....");
            searchText = splitText.length === 2 ? splitText[1] : splitText[0];
          }
          var data = this.ToRecords;
          let searchCriteria = this.getSearchCriteriaForToAcc();
          let result = this.filterData(data, searchText, searchCriteria);
          if (!(result.length > 0)) {
            this.view.flxToAccountSegment.setVisibility(false);
            this.view.flxNoToRecords.setVisibility(true);
            this.view.flxToTextBox.accessibilityConfig = {
              a11yARIA: {
                tabindex: 0,
                "role":"combobox",
              "aria-expanded": "true",
              "aria-labelledby": "lblToKeyDummy"
              }
            };
          } else {
            this.TosearchApplied = true;
            //result = this.prepareAccountsSegmentData(result, "To");
            this.view.segToAccounts.removeAll();
            this.view.segToAccounts.setData(result);
            this.view.flxToAccountSegment.setVisibility(true);
            this.view.flxNoToRecords.setVisibility(false);
          }
        } else {
          this.TosearchApplied = false;
          this.view.segToAccounts.removeAll();
          this.view.segToAccounts.setData(this.groupedToRecords);
          this.view.flxToAccountSegment.setVisibility(true);
          this.view.flxNoToRecords.setVisibility(false);
          this.view.flxClearToText.setVisibility(false);
          this.view.flxToDropdown.setVisibility(true);
          this.view.lblToRecordField1.text = "";
          this.view.lblToRecordField2.text = "";
          this.view.flxBankName.setVisibility(false);	
		  this.view.lblVerifiedPayee.setVisibility(false);							   
        }
        scope.enableOrDisableContinueButton();
        scope.setDropdownLabel("To");
      } catch (err) {
        var errorObj = {
          "level": "ComponentController",
          "method": "filterToAccounts",
          "error": err
        };
        scope.onError(errorObj);
      }
    },

    filterAccounts: function (fieldType) {
      var scope = this;
      try {
        this.view["flx"+ fieldType + "Dropdown"].setVisibility(false);
        this.view["flxClear" + fieldType + "Text"].setVisibility(true);
        var searchText = this.view["tbx" + fieldType + "Account"].text.toLowerCase();
        this[fieldType + "searchApplied"] = false;
        this.view.tbxFromAccount.accessibilityConfig = {
          a11yARIA: {
            "aria-autocomplete": "list",
            "aria-expanded": true,
            "role": "combobox",
            "aria-labelledby": "lblFromKeyDummy",
            "aria-required": true,
            "aria-controls": "flxFromAccountSegment"
          },
        };
        if (searchText != "") {
          if(searchText.includes("..")) {
            let splitText = searchText.split("....");
            searchText = splitText.length === 2 ? splitText[1] : splitText[0];
          }
          var data = this[fieldType + "Records"];
          let searchCriteria = this.getSearchCriteriaForToAcc();
          let result = this.filterData(data, searchText, searchCriteria);
          if (!(result.length > 0)) {
            this.view["flx" + fieldType + "AccountSegment"].setVisibility(false);
            this.view["flxNo" + fieldType + "Records"].setVisibility(true);
          } else {
            this[fieldType + "searchApplied"] = true;
            result = this.prepareAccountsSegmentData(result, fieldType);
            this.view["seg" + fieldType + "Accounts"].removeAll();
            this.view["seg" + fieldType + "Accounts"].setData(result);
            this.view["flx" + fieldType + "AccountSegment"].setVisibility(true);
            this.view["flxNo" + fieldType + "Records"].setVisibility(false);
          }
        } else {
          this[fieldType + "searchApplied"] = false;
          this.view["seg" + fieldType + "Accounts"].removeAll();
          this.view["seg" + fieldType + "Accounts"].setData(this["grouped" + fieldType + "Records"]);
          this.view["flx" + fieldType + "AccountSegment"].setVisibility(true);
          this.view["flxNo" + fieldType + "Records"].setVisibility(false);
          this.view["flxClear" + fieldType + "Text"].setVisibility(false);
          this.view["lbl" + fieldType + "RecordField1"].text = "";
          this.view["lbl" + fieldType + "RecordField2"].text = "";
          this.view["flx"+ fieldType + "Dropdown"].setVisibility(true);
          this.view.flxBankName.setVisibility(false);	
        }
        scope.setAccountsDropdownHeight("To");
        scope.enableOrDisableContinueButton();
        scope.setDropdownLabel(fieldType);
      } catch (err) {
        var errorObj = {
          "level": "ComponentController",
          "method": "filterAccounts",
          "error": err
        };
        scope.onError(errorObj);
      }
    },

 /**
  * Method to get the search criteria for To account field
  */
   getSearchCriteriaForToAcc: function() {
    let scope = this;
    let searchCriteria = "";
    if (scope.context.transferType === "Same Bank") {
      searchCriteria = [{
          field: "accountNumber"
      }, {
          field: "beneficiaryName"
      }, {
          field: "accountID"
      }, {
          field: "accountName"
      }];
    } else if (scope.context.transferType === "Pay a Person") {
      searchCriteria = [{
          field: "name"
      }, {
          field: "phone"
      }, {
          field: "email"
      }
      ];
    } else {
      searchCriteria = [{
          field: "accountNumber"
      }, {
          field: "beneficiaryName"
      }];
    }
    return searchCriteria;
   },

 /**
  * Method to used to filter the search data
  */
   filterData: function (accounts, filterBy, searchCriteria) {
    let filteredData = [];
    filteredData = accounts.filter(function (record) {
        for (var i = 0; i < searchCriteria.length; i++) {
            try {
                if (record[searchCriteria[i].field] &&
                    record[searchCriteria[i].field].toUpperCase().includes(filterBy.toUpperCase()))
                    return true;
            } catch (err) {
                //implicit non-match, skip to next field or record
            }
        }
        return false;
     });
    return filteredData;
   },
    /**
     * clears textbox
     * @param {string} fieldType - dropdown type - From or To
     */
    clearAccountTextboxTexts: function (fieldType) {
      var scope = this;
      try {
        if (fieldType === "From") {
          scope.view.tbxFromAccount.text = "";
          scope.view.flxClearFromText.setVisibility(false);
          scope.view.flxFromDropdown.setVisibility(true);
          scope.FromsearchApplied = false;
          scope.view.segFromAccounts.removeAll();
          scope.view.segFromAccounts.setData(this.groupedFromRecords);
          scope.view.flxFromAccountSegment.setVisibility(true);
          scope.view.flxNoFromRecords.setVisibility(false);
          scope.view.tbxFromAccount.setActive(true);
          this.view.lblFromDropdown.text = "O";
          var breakpoint = kony.application.getCurrentBreakpoint();
          if(breakpoint === 640) {
           scope.adjustAlignmentForFromFieldForMobileBreakpoint();
          }
        }
        if (fieldType === "To") {
          scope.view.tbxToAccount.text = "";
          scope.view.flxClearToText.setVisibility(false);
          scope.TosearchApplied = false;
          scope.view.segToAccounts.removeAll();
          scope.view.segToAccounts.setData(this.groupedToRecords);
          scope.view.flxToAccountSegment.setVisibility(true);
          scope.view.flxNoToRecords.setVisibility(false);
          scope.view.tbxToAccount.setActive(true);
          var breakpoint = kony.application.getCurrentBreakpoint();
          if(breakpoint === 640) {
           scope.adjustAlignmentForToFieldForMobileBreakpoint();
          }
        }
        scope.enableOrDisableContinueButton();
      } catch (err) {
        var errorObj = {
          "level": "ComponentController",
          "method": "clearAccountTextboxTexts",
          "error": err
        };
        scope.onError(errorObj);
      }
    },
    /**
    * @api : validateData
    * responsible for performing data validation
    * @return : NA
    */
    validateData: function (dataValidator, widgetId) {
      var scope = this;
      var form = kony.application.getCurrentForm();
      try {
        var dataValidator, widgetId;
        if (!scope.isEmptyNullOrUndefined(scope.collectionObj.Collection.dvfError)) {
          dataValidator = scope.collectionObj.Collection.dvfError.dvfError;
          widgetId = scope.collectionObj.Collection.dvfError.widgetId;
        }
        if (widgetId && widgetId === "tbxPayeeDetail1") {
          scope.resetTextBoxSkin(scope.view[widgetId]);
        }
        if (scope.isEmptyNullOrUndefined(dataValidator)) {
          if (scope.isNewAccountNumberValid && scope.isSwiftValid) scope.view.flxErrorMessage.setVisibility(false);
          if ("flxLookupErrorMessage" in form) form.flxLookupErrorMessage.setVisibility(false);
        } else if (!scope.isEmptyNullOrUndefined(dataValidator)) {
          this.invokedvfFieldErrorParser(dataValidator);
        }
      } catch (err) {
        var errorObj = {
          "level": "ComponentController",
          "method": "validateData",
          "error": err
        };
        scope.onError(errorObj);
      }
    },
    /**
     * invokedvfFieldErrorParser
     * @api : invokedvfFieldErrorParser
     * gets invoked when validation fails
     * @return : NA
     */
    invokedvfFieldErrorParser: function (dvfError) {
      var scope = this;
      try {
        var txtField;
        var form = kony.application.getCurrentForm();
        for (var iterator in dvfError) {
          switch (iterator) {
            case "tbxPayeeName":
              scope.setErrorTextBoxSkin(scope.view.tbxPayeeName);
              txtField = kony.i18n.getLocalizedString("i18n.StopCheckPayments.PayeeName");
              break;
            case "tbxAccountNumber":
              scope.setErrorTextBoxSkin(scope.view.tbxAccountNumber);
              txtField = kony.i18n.getLocalizedString("i18n.common.accountNumber");
              break;
            case "tbxReEnterAccountNumber":
              scope.setErrorTextBoxSkin(scope.view.tbxReEnterAccountNumber);
              txtField = kony.i18n.getLocalizedString("i18n.common.accountNumber");
              break;
            case "tbxAddressField1":
              scope.setErrorTextBoxSkin(scope.view.tbxAddressField1);
              txtField = kony.i18n.getLocalizedString("i18n.konybb.manageUser.PhoneNo");
              break;
            case "tbxAddressField2":
              scope.setErrorTextBoxSkin(scope.view.tbxAddressField2);
              txtField = kony.i18n.getLocalizedString("i18n.konybb.manageUser.EmailID");
              break;
            case "tbxAddressField3":
              scope.setErrorTextBoxSkin(scope.view.tbxAddressField3);
              txtField = kony.i18n.getLocalizedString("i18n.TransfersEur.AddressLine01");
              break;
            case "tbxAddressField4":
              scope.setErrorTextBoxSkin(scope.view.tbxAddressField4);
              txtField = kony.i18n.getLocalizedString("i18n.TransfersEur.AddressLine02");
              break;
            case "tbxAddressField5":
              scope.setErrorTextBoxSkin(scope.view.tbxAddressField5);
              txtField = kony.i18n.getLocalizedString("i18n.TransfersEur.City");
              break;
            case "tbxAddressField8":
              scope.setErrorTextBoxSkin(scope.view.tbxAddressField8);
              txtField = kony.i18n.getLocalizedString("i18n.common.zipcode");
              break;
            case "tbxAddressField9":
              scope.setErrorTextBoxSkin(scope.view.tbxAddressField9);
              txtField = kony.i18n.getLocalizedString("i18n.UnifiedTransfers.BuildingNumber");
              break;
            case "tbxAddressField10":
              scope.setErrorTextBoxSkin(scope.view.tbxAddressField10);
              txtField = kony.i18n.getLocalizedString("i18n.UnifiedTransfers.StreetName");
              break;
            case "tbxAddressField11":
              scope.setErrorTextBoxSkin(scope.view.tbxAddressField11);
              txtField = kony.i18n.getLocalizedString("i18n.UnifiedTransfers.PostBox");
              break;
            case "tbxPayeeDetail1":
              scope.setErrorTextBoxSkin(scope.view.tbxPayeeDetail1);
              txtField = (scope.context.transferType === "Pay a Person") ? kony.i18n.getLocalizedString("i18n.konybb.manageUser.PhoneNo") : kony.i18n.getLocalizedString("i18n.TransfersEur.BICSWIFT");
              if (scope.context.transferType !== "Pay a Person") scope.isSwiftValid = false;
              break;
            case "tbxPayeeDetail2":
              scope.setErrorTextBoxSkin(scope.view.tbxPayeeDetail2);
              txtField = (scope.context.transferType === "Pay a Person") ? kony.i18n.getLocalizedString("i18n.konybb.manageUser.EmailID") : kony.i18n.getLocalizedString("i18n.transfers.bankName");
              break;
            case "tbxPayeeDetail3":
              scope.setErrorTextBoxSkin(scope.view.tbxPayeeDetail3);
              txtField = kony.i18n.getLocalizedString("i18n.UnifiedTransfer.ClearingCode2");
              break;
            case "tbxPayeeDetail4":
              scope.setErrorTextBoxSkin(scope.view.tbxPayeeDetail4);
              txtField = kony.i18n.getLocalizedString("i18n.transfers.bankName");
              break;
            case "tbxIntermediaryBic":
              scope.setErrorTextBoxSkin(scope.view.tbxIntermediaryBic);
              txtField = kony.i18n.getLocalizedString("i18n.UnifiedTransfer.IntermediaryBIC");
              if (scope.context.transferType !== "Pay a Person") scope.isSwiftValid = false;
              break;
            case "tbxE2EReference":
              scope.setErrorTextBoxSkin(scope.view.tbxE2EReference);
              txtField = kony.i18n.getLocalizedString("i18n.UnifiedTransfer.E2EReference");
              break;
            case "txtBoxSearchField1":
              scope.setErrorTextBoxSkin(form.txtBoxSearchField1);
              txtField = kony.i18n.getLocalizedString("i18n.transfers.bankName");
              break;
            case "txtBoxSearchField2":
              scope.setErrorTextBoxSkin(form.txtBoxSearchField2);
              txtField = kony.i18n.getLocalizedString("i18n.LocateUs.BranchName");
              break;
            case "txtBoxSearchField3":
              scope.setErrorTextBoxSkin(form.txtBoxSearchField3);
              txtField = kony.i18n.getLocalizedString("i18n.TransfersEur.Country");
              break;
            case "txtBoxSearchField4":
              scope.setErrorTextBoxSkin(form.txtBoxSearchField4);
              txtField = kony.i18n.getLocalizedString("i18n.TransfersEur.City");
              break;
            case "tbxAmount":
              scope.setErrorFlexSkin(scope.view.flxAmountTextBox);
              txtField = kony.i18n.getLocalizedString("i18n.konybb.Common.Amount");
              break;
            case "tbxPaymentAmount4":
              scope.setErrorTextBoxSkin(scope.view.tbxPaymentAmount4);
              txtField = kony.i18n.getLocalizedString("i18n.konybb.Common.Amount");
              break;
          }
        }
        var errorTxt = dvfError[iterator];
        errorTxt = errorTxt.replace(iterator, txtField);
        if (iterator === "txtBoxSearchField1" || iterator === "txtBoxSearchField2" || iterator === "txtBoxSearchField3" || iterator === "txtBoxSearchField4") {
          form.rtxLookupErrorMessage.text = errorTxt;
          form.flxLookupErrorMessage.setVisibility(true);
        } else {
          if (iterator === "tbxAccountNumber" || iterator === "tbxReEnterAccountNumber"){
            scope.view.tbxAccountNumber.text = "";
            scope.view.tbxReEnterAccountNumber.text = "";
			scope.setErrorTextBoxSkin(this.view.tbxAccountNumber);
            scope.setErrorTextBoxSkin(this.view.tbxReEnterAccountNumber);
            scope.view.tbxAccountNumber.setFocus(true);
          }
          this.view.rtxErrorMessage.text = errorTxt;
        scope.view.rtxErrorMessage.accessibilityConfig = {
          a11yARIA: {
              tabindex: -1
          }
        }
          this.view.flxErrorMessage.setVisibility(true);
        }
        scope.enableOrDisableContinueButton(false);
        scope.businessController.resetCollection("dvfError");
      } catch (err) {
        var errorObj = {
          "level": "ComponentController",
          "method": "invokedvfFieldErrorParser",
          "error": err
        };
        scope.onError(errorObj);
      }
    },
    /**
 * @api : inValidIbanError
 * show the error message
 * @return : NA
 */
    inValidIbanError: function () {
      this.view.rtxErrorMessage.text = kony.i18n.getLocalizedString("i18n.UnifiedTransfer.InvalidIBANFormatMessage");
      this.view.rtxErrorMessage.accessibilityConfig = {
        a11yARIA: {
          tabindex: -1
        }
      }
      this.view.tbxAccountNumber.text = "";
      this.view.tbxReEnterAccountNumber.text = "";
      this.view.tbxAccountNumber.setFocus(true);
      this.view.flxErrorMessage.setVisibility(true);
      this.isNewAccountNumberValid = false;
    }, 
    /**
    * @api : isAccountNumbersMatch
    * validates whether account number and re-enter account number matches
    * @return : NA
    */
    isAccountNumbersMatch: function (tbx1Widget, tbx2Widget) {
      var scope = this;
      try {
        if (tbx1Widget.text !== "" && tbx2Widget.text !== "") {
          scope.isNewAccountNumberValid = true;
          if (tbx2Widget.text !== tbx1Widget.text) {
            scope.view.rtxErrorMessage.text = kony.i18n.getLocalizedString("i18n.UnifiedTransfer.AccountNumberMismatchMessage");
          scope.view.rtxErrorMessage.accessibilityConfig = {
            a11yARIA: {
                tabindex: -1
            }
          }
            scope.view.tbxAccountNumber.text = "";
            scope.view.tbxReEnterAccountNumber.text = "";
            scope.view.tbxAccountNumber.setFocus(true);
            scope.view.flxErrorMessage.setVisibility(true);
            scope.isNewAccountNumberValid = false;
          } else {
            if (scope.context.transferType === "Same Bank") {
              var isAccountNumberValid = scope.businessController.isValidAccountNumber(tbx1Widget.text);
              if (isAccountNumberValid) {
                var isExistingAccount = scope.businessController.checkExistingAccount(tbx1Widget.text);
                if (isExistingAccount) {
                  scope.view.rtxErrorMessage.text = kony.i18n.getLocalizedString("i18n.UnifiedTransfer.AccountAlreadyExistMessage");
                scope.view.rtxErrorMessage.accessibilityConfig = {
                  a11yARIA: {
                      tabindex: -1
                  }
                } 
                  scope.view.tbxAccountNumber.text = "";
                  scope.view.tbxReEnterAccountNumber.text = "";
                  scope.view.tbxAccountNumber.setFocus(true);
                  scope.view.flxErrorMessage.setVisibility(true);
                  scope.isNewAccountNumberValid = false;
                } else {
                    scope.businessController.invokeCustomVerbforGetBeneficiaryName();
                }
              } else {
                scope.view.rtxErrorMessage.text = kony.i18n.getLocalizedString("i18n.UnifiedTransfer.InvalidAccountNumberFormatMessage");
              scope.view.rtxErrorMessage.accessibilityConfig = {
                a11yARIA: {
                    tabindex: -1
                }
              }
                scope.view.tbxAccountNumber.text = "";
                scope.view.tbxReEnterAccountNumber.text = "";
                scope.view.tbxAccountNumber.setFocus(true);
                scope.view.flxErrorMessage.setVisibility(true);
                scope.isNewAccountNumberValid = false;
              }
            } else if (scope.context.transferType === "Domestic Transfer" || scope.context.transferType === "International Transfer") {
              var isAccountNumberValid = scope.businessController.isValidAccountNumber(tbx1Widget.text);
				if (!isAccountNumberValid && /^[a-z]{2}/i.test((tbx1Widget.text).slice(0, 2)) && tbx1Widget.text.length < 35 ) {
					scope.businessController.invokeCustomVerbforValidateIban();
				}
				else if(!isAccountNumberValid &&( !(/^[a-z]{2}/i.test((tbx1Widget.text).slice(0, 2))) || !tbx1Widget.text.length < 35 ) ){
					scope.inValidIbanError();
				}
            }
          }
          if (scope.isNewAccountNumberValid) {
            scope.resetTextBoxSkin(tbx1Widget);
            scope.resetTextBoxSkin(tbx2Widget);
          } else {
            scope.setErrorTextBoxSkin(tbx1Widget);
            scope.setErrorTextBoxSkin(tbx2Widget);
          }
          scope.enableOrDisableContinueButton();
        }
      } catch (err) {
        var errorObj = {
          "level": "ComponentController",
          "method": "isAccountNumbersMatch",
          "error": err
        };
        scope.onError(errorObj);
      }
    },
    setSwiftCodeDetailFields: function () {
      var scope = this;
      try {
        scope.collectionObj = UnifiedTransferStore.getState();
        var swiftCodeObj = scope.collectionObj.Collection["BankDetails"];
        if (scope.collectionObj.Collection["Transaction"]["payeeType"] === "New Payee") {
          if (!scope.isEmptyNullOrUndefined(swiftCodeObj["bankName"])) {
            scope.view.tbxPayeeDetail2.text = swiftCodeObj["bankName"];
            scope.view.tbxPayeeDetail2.setEnabled(false);
            scope.view.tbxPayeeDetail2.skin = "ICSknTbxDisabledSSPreg42424215px";
          } else {
            scope.view.tbxPayeeDetail2.text = "";
            scope.view.tbxPayeeDetail2.setEnabled(true);
          }
          if (!scope.isEmptyNullOrUndefined(swiftCodeObj["swiftCode"])) {
            scope.view.tbxPayeeDetail1.text = swiftCodeObj["swiftCode"];
            if(scope.verifyPayeeConfigValueForSelectedPaymentType === "Optional"){
              var countryCode="";
              if(scope.view.tbxPayeeDetail1.text!="")
               countryCode=scope.view.tbxPayeeDetail1.text.substring(4,6);
              scope.selectVerifyPayeeForMandatoryCountryCode(countryCode);
            }
            // if (scope.isEmptyNullOrUndefined(swiftCodeObj["countryCode"])) {
            //   scope.businessController.invokeCustomVerbforValidateSwiftCode("tbxPayeeDetail1");
            // }
          }
        }
        if(scope.srcWidget!== null){
          scope.srcWidget.setActive(true);
        }
        scope.srcWidget = null;
        //scope.businessController.resetCollection("BankDetails");
      } catch (err) {
        var errorObj = {
          "level": "ComponentController",
          "method": "setSwiftCodeDetailFields",
          "error": err
        };
        scope.onError(errorObj);
      }
    },
    setLoanView: function (selectedRecord) {
      try {
          this.isLoanAccountSelected = true;
          let configMgr = applicationManager.getConfigurationManager();
          const isPayDueVisible = configMgr.checkUserPermission("PAY_DUE_CREATE");
          const isPayOtherVisible = configMgr.checkUserPermission("PAY_OTHER_CREATE");
          if (!isPayDueVisible && !isPayOtherVisible) {
            kony.print("ERROR: User doesn't have both loan pay permissions");
            return;
          }
          if (!isPayDueVisible) {
            this.view.flxPaymentAmountType1.isVisible = false;
          }
          if (!isPayOtherVisible) {
            this.view.flxPaymentAmountType4.isVisible = false;
          }
          
          var transactionCurrency = selectedRecord["currencyCode"];
          var currencySymbol = this.businessController.getCurrencySymbol(selectedRecord["currencyCode"]);
          this.view.flxPaymentAmountType2.isVisible = false;
          this.view.flxPaymentAmountType3.isVisible = false;
          this.view.flxDueMessages.isVisible = true;
          this.view.lblPaymentType1.text = kony.i18n.getLocalizedString("i18n.Accounts.ContextualActions.payDueAmount");
          this.view.lblPaymentType4.text = kony.i18n.getLocalizedString("i18n.TransfersEur.PayOtherAmount");
          //to use nextPaymentAmount for Pay Due Amount
          //nextPaymentDate for due on
          //paymentDue for total overdue
          this.view.lblPaymentAmount1.info.currencySymbol = currencySymbol;
          this.view.lblPaymentAmount1.text = "";//will be set in setAccountDetailsResponse 
          this.view.lblPaymentAmount4Currency.text = currencySymbol;
          this.businessController.invokeCustomVerbforGetAccountDetails();
          this.view.flxPaymentAmountTypeField.setVisibility(true);
          this.view.flxAmountField.setVisibility(false);
          this.view.flxFrequencyField.setVisibility(false);
          this.businessController.storeInCollection({
            transactionCurrency: transactionCurrency,
            loanRepayOrderInitiationType : configMgr.getLoanRepayOrderInitiationType()
          });
          this.enableOrDisableContinueButton();
      } catch (err) {
          var errorObj = {
              level: "ComponentController",
              method: "setLoanView",
              error: err,
          };
          this.onError(errorObj);
      }
    },
    setCreditCardView: function (selectedRecord) {
      try {
          var transactionCurrency = selectedRecord["currencyCode"];
          var currencySymbol = this.businessController.getCurrencySymbol(selectedRecord["currencyCode"]);
          this.view.lblPaymentType1.text = kony.i18n.getLocalizedString("i18n.unifiedTransfer.outstandingDue");
          this.view.lblPaymentType4.text = kony.i18n.getLocalizedString("i18n.UnifiedTransfers.OthersAmount");
          this.view.flxPaymentAmountType1.isVisible = true;
          this.view.flxPaymentAmountType2.isVisible = true;
          this.view.flxPaymentAmountType3.isVisible = true;
          this.view.flxPaymentAmountType4.isVisible = true;
          this.view.flxDueMessages.isVisible = false;
          this.view.lblPaymentAmount1.text = currencySymbol + this.businessController.getFormattedAmount(selectedRecord["outstandingBalance"]);
          this.view.lblPaymentAmount2.text = currencySymbol + this.businessController.getFormattedAmount(selectedRecord["paymentDue"]);
          this.view.lblPaymentAmount3.text = currencySymbol + this.businessController.getFormattedAmount(selectedRecord["minimumDue"]);
          this.view.lblPaymentAmount4Currency.text = currencySymbol;
          if (!this.isEmptyNullOrUndefined(selectedRecord["dueDate"])) {
              var dueDate =  applicationManager.getFormatUtilManager().getDateTimeBasedOnLocale(selectedRecord["dueDate"], false);
              this.view.lblDueDate.text = "(" + kony.i18n.getLocalizedString("i18n.transfers.lblDate") + " " + dueDate + ")";
              this.view.flxEndDate.setVisibility(false);
              this.view.flxRecurrences.setVisibility(false);
              this.view.flxDueDate.setVisibility(true);
          } else {
              this.view.flxEndDate.setVisibility(false);
              this.view.flxRecurrences.setVisibility(false);
              this.view.flxDueDate.setVisibility(false);
          }
          this.view.flxPaymentAmountTypeField.setVisibility(true);
          this.view.flxAmountField.setVisibility(false);
          this.view.flxFrequencyField.setVisibility(false);
          this.businessController.storeInCollection({ transactionCurrency: transactionCurrency });
          this.enableOrDisableContinueButton();
      } catch (err) {
          var errorObj = {
              level: "ComponentController",
              method: "setCreditCardView",
              error: err,
          };
          this.onError(errorObj);
      }
    },
    setCreditCardOrLoanView: function (selectedRecord) {
      var scope = this;
      try {
        var transactionCurrency = selectedRecord["currencyCode"];
        var currencySymbol = scope.businessController.getCurrencySymbol(selectedRecord["currencyCode"]);
        var accountType = selectedRecord["accountType"];
        if (accountType === "Loan") {
          this.view.lblPaymentAmount1.text = currencySymbol + scope.businessController.getFormattedAmount(selectedRecord["outstandingBalance"]);
          this.view.lblPaymentAmount2.text = currencySymbol + scope.businessController.getFormattedAmount(selectedRecord["paymentDue"]);
          this.view.lblPaymentAmount3.text = currencySymbol + scope.businessController.getFormattedAmount(selectedRecord["currentAmountDue"]);
        } else {
          this.view.lblPaymentAmount1.text = currencySymbol + scope.businessController.getFormattedAmount(selectedRecord["outstandingBalance"]);
          this.view.lblPaymentAmount2.text = currencySymbol + scope.businessController.getFormattedAmount(selectedRecord["paymentDue"]);
          this.view.lblPaymentAmount3.text = currencySymbol + scope.businessController.getFormattedAmount(selectedRecord["minimumDue"]);
        }
        this.view.lblPaymentAmount4Currency.text = currencySymbol;
        if (accountType == "CreditCard") {
          if (!scope.isEmptyNullOrUndefined(selectedRecord["dueDate"])) {
            var dueDate = scope.businessController.getFormattedDate(selectedRecord["dueDate"]);
            this.view.lblDueDate.text = "(" + kony.i18n.getLocalizedString("i18n.transfers.lblDate") + " " + dueDate + ")";
            this.view.flxEndDate.setVisibility(false);
            this.view.flxRecurrences.setVisibility(false);
            this.view.flxDueDate.setVisibility(true);
          } else {
            this.view.flxEndDate.setVisibility(false);
            this.view.flxRecurrences.setVisibility(false);
            this.view.flxDueDate.setVisibility(false);
          }
        } else {
          scope.businessController.invokeCustomVerbforGetAccountDetails();
        }
        this.view.flxPaymentAmountTypeField.setVisibility(true);
        this.view.flxAmountField.setVisibility(false);
        this.view.flxFrequencyField.setVisibility(false);
        scope.businessController.storeInCollection({ "transactionCurrency": transactionCurrency });
        scope.enableOrDisableContinueButton();
      } catch (err) {
        var errorObj = {
          "level": "ComponentController",
          "method": "setCreditCardOrLoanView",
          "error": err
        };
        scope.onError(errorObj);
      }
    },
    setAccountDetailsResponse: function () {
      this.collectionObj = UnifiedTransferStore.getState();
      var scope = this;
      try {
        if (!scope.isEmptyNullOrUndefined(scope.collectionObj.Collection["accountDetails"])) {
          var accDetails = scope.collectionObj.Collection["accountDetails"];
          if (!scope.isEmptyNullOrUndefined(accDetails["nextPaymentDate"]) && !this.isLoanAccountSelected) {
            var dueDate = applicationManager.getFormatUtilManager().getDateTimeBasedOnLocale(accDetails["nextPaymentDate"], false);
            this.view.lblDueDate.text = "(" + "Due Date:" + dueDate + ")";
            this.view.flxEndDate.setVisibility(false);
            this.view.flxRecurrences.setVisibility(false);
            this.view.flxDueDate.setVisibility(true);
          } else {
            this.view.flxEndDate.setVisibility(false);
            this.view.flxRecurrences.setVisibility(false);
            this.view.flxDueDate.setVisibility(false);
          }
          if (this.isLoanAccountSelected) {
            //to use nextPaymentAmount for Pay Due Amount
            //nextPaymentDate for due on
            //paymentDue for total overdue
            this.loanAccountDetails = accDetails;
            const dueDate = applicationManager.getFormatUtilManager().getDateTimeBasedOnLocale(accDetails["nextPaymentDate"], false);
            this.loanAccountDetails.dueAmount = accDetails["nextPaymentAmount"];
            if(parseFloat(this.loanAccountDetails.dueAmount) === 0){
              this.loanErrors.add("LOAN_ERR_03");
            } else{
              this.loanErrors.delete("LOAN_ERR_03");
            }
            this.loanAccountDetails.dueDateObj = new Date(accDetails["nextPaymentDate"]);
            let totalDueAmount = parseFloat(accDetails.nextPaymentAmount) + parseFloat(accDetails.paymentDue) + "";
            this.loanAccountDetails.totalDueAmount = totalDueAmount;
            const dueAmountRTX = "<b>"+this.view.lblPaymentAmount1.info.currencySymbol + this.businessController.getFormattedAmount(accDetails.nextPaymentAmount)+"</b>";
            const totalOverDueRTX = "<b>"+this.view.lblPaymentAmount1.info.currencySymbol + this.businessController.getFormattedAmount(accDetails.paymentDue)+"</b>"
            this.view.lblPaymentAmount1.text = this.view.lblPaymentAmount1.info.currencySymbol + this.businessController.getFormattedAmount(totalDueAmount);
            this.view.rtxDueMessage.info = {
              dueDate : dueDate,
              dueAmountRTX : dueAmountRTX,
              totalOverDueRTX : totalOverDueRTX,
            };
            const breakpoint = kony.application.getCurrentBreakpoint();
            if (breakpoint === 640) {
              this.view.rtxDueMessage.text = kony.i18n.getLocalizedString("i18n.loan.dueOn") +" "+ dueDate + ": "+dueAmountRTX + "</br>" +kony.i18n.getLocalizedString("kony.mb.Loans.TotalOverdue")+ ": "+ totalOverDueRTX;
            } else{
              this.view.rtxDueMessage.text = kony.i18n.getLocalizedString("i18n.loan.dueOn") +" "+ dueDate + ": "+dueAmountRTX +", " + kony.i18n.getLocalizedString("kony.mb.Loans.TotalOverdue")+ ": "+ totalOverDueRTX;
            }
            scope.businessController.resetCollection("accountDetails");
            this.onPaymentAmountTypeSelect(1);
          }
        }
      } catch (err) {
        var errorObj = {
          "level": "ComponentController",
          "method": "setAccountDetailsResponse",
          "error": err
        };
        scope.onError(errorObj);
      }
    },
    onPaymentAmountTypeSelect: function (idx) {
      var scope = this;
      try {
        for (let i = 1; i <= 4; i++) {
        text1 = this.view["lblPaymentType" + i].id
          if (i === idx) {
          this.view["flxPaymentTypeOption" + i].accessibilityConfig = {
            a11yARIA: {
              "aria-required": true,
              "aria-checked": true,
              "role": "radio",
              "aria-labelledby": text1
            },
          };
            this.view["lblPaymentTypeOption" + i].text = "M";
            this.view["lblPaymentTypeOption" + i].skin = this.enabledRadioSkin;
          } else {
          this.view["flxPaymentTypeOption" + i].accessibilityConfig = {
            a11yARIA: {
              "aria-required": true,
              "aria-checked": false,
              "role": "radio",
              "aria-labelledby": text1
            },
          };
            this.view["lblPaymentTypeOption" + i].text = "L";
            this.view["lblPaymentTypeOption" + i].skin = this.enabledRadioSkin;
          }
        }
        if (idx === 4) {
          this.view.tbxPaymentAmount4.setEnabled(true);
          this.view.tbxPaymentAmount4.skin = "ICSknTxtE3E3E3Border1px424242SSPRegular15px";
        } else{
          this.view.tbxPaymentAmount4.setEnabled(false);
          this.view.tbxPaymentAmount4.text = "";
          this.view.tbxPaymentAmount4.skin = "ICSknTbxDisabledSSPreg42424215px";
        }
        if (this.isLoanAccountSelected) {
          let transferSubType = idx === 4 ? "PayOther" : "PayDue";
          if (idx !== 4) {
            this.loanErrors.delete("LOAN_ERR_01");
            this.loanErrors.delete("LOAN_ERR_02");
            this.loanWarnings.delete("LOAN_WARN_02");
            this.view.flxAmountWarn.isVisible = false;
            if (!this.loanErrors.has("LOAN_ERR_03")) {
              this.view.flxErrorMessage.setVisibility(false);
            }
          }
          this.businessController.storeInCollection({
            "transferSubType": transferSubType
          });
        }
        var amount = idx !== 4 ? scope.businessController.getFormattedAmount(scope.view["lblPaymentAmount" + idx].text) : "";
        scope.businessController.storeInCollection({
          "tbxPaymentAmount4": amount
        });
        scope.enableOrDisableContinueButton();
      } catch (err) {
        var errorObj = {
          "level": "ComponentController",
          "method": "onPaymentAmountTypeSelect",
          "error": err
        };
        scope.onError(errorObj);
      }
    },
    setPayeeDetailFields: function (selectedRecord) {
      var scope = this;
      try {
        if (scope.context.transferType === "Domestic Transfer" || scope.context.transferType === "International Transfer") {
          scope.view.tbxPayeeDetail1.text = selectedRecord.swiftCode || "";
          scope.view.tbxPayeeDetail2.text = selectedRecord.bankName || "";
          scope.view.tbxPayeeDetail3.text = selectedRecord.clearingCode || "";
          scope.view.tbxPayeeBicInput.text = selectedRecord.payeeBIC || "";
          scope.view.tbxLEIInput.text = selectedRecord.legalEntityIdentification || "";
          scope.businessController.storeInCollection({
            "tbxPayeeDetail1": scope.view.tbxPayeeDetail1.text,
            "tbxPayeeDetail2": scope.view.tbxPayeeDetail2.text,
            "tbxPayeeDetail3": scope.view.tbxPayeeDetail3.text,
            "clearingIdentifierCode": selectedRecord.clearingIdentifierCode || "",
            "payeeBIC": scope.view.tbxPayeeBicInput.text,
            "creditorLEI": scope.view.tbxLEIInput.text
          });
          scope.view.PayeeIdentification.setContext(selectedRecord);
        } else if (scope.context.transferType === "Pay a Person") {
          scope.view.tbxPayeeDetail1.text = selectedRecord.phone || "";
          scope.view.tbxPayeeDetail2.text = selectedRecord.email || "";
          scope.businessController.storeInCollection({
            "tbxPayeeDetail1": scope.view.tbxPayeeDetail1.text,
            "tbxPayeeDetail2": scope.view.tbxPayeeDetail2.text
          });
        }
      } catch (err) {
        var errorObj = {
          "level": "ComponentController",
          "method": "setPayeeDetailFields",
          "error": err
        };
        scope.onError(errorObj);
      }
    },
    setPayeeAddressDetailsFields: function (selectedRecord) {
      var scope = this;
      try {
        scope.view.flxPayeeAddressField.setVisibility(true);
        scope.view.tbxAddressField1.text = selectedRecord.phoneNumber || "";
        scope.view.tbxAddressField2.text = selectedRecord.email || "";
        scope.view.tbxAddressField3.text = selectedRecord.addressLine1 || "";
        scope.view.tbxAddressField4.text = selectedRecord.addressLine2 || "";
        scope.view.tbxAddressField5.text = selectedRecord.city || "";
        //scope.view.lbxAddressField6.masterData = selectedRecord.state ? [["0", selectedRecord.state]] : [["0", ""]];
        //scope.view.lbxAddressField6.selectedKey = scope.view.lbxAddressField6.masterData[0][0];
        scope.view.lbxAddressField6.masterData = selectedRecord.country ? [["0", selectedRecord.country]] : [["0", ""]];
        scope.view.lbxAddressField6.selectedKey = scope.view.lbxAddressField6.masterData[0][0];
        scope.view.tbxAddressField8.text = selectedRecord.zipcode || "";
        scope.view.tbxAddressField9.text = selectedRecord.buildingNumber || "";
        scope.view.tbxAddressField10.text = selectedRecord.payeeStreetName || "";
        scope.view.tbxAddressField11.text = selectedRecord.postBox || "";
        scope.businessController.storeInCollection({
          "tbxAddressField1": scope.view.tbxAddressField1.text,
          "tbxAddressField2": scope.view.tbxAddressField2.text,
          "tbxAddressField3": scope.view.tbxAddressField3.text,
          "tbxAddressField4": scope.view.tbxAddressField4.text,
          "tbxAddressField5": scope.view.tbxAddressField5.text,
          "lbxAddressField6": scope.view.lbxAddressField6.selectedKeyValue[1],
          "tbxAddressField8": scope.view.tbxAddressField8.text,
          "tbxAddressField9": scope.view.tbxAddressField9.text,
          "tbxAddressField10": scope.view.tbxAddressField10.text,
          "tbxAddressField11": scope.view.tbxAddressField11.text
        })
      } catch (err) {
        var errorObj = {
          "level": "ComponentController",
          "method": "setPayeeAddressDetailsFields",
          "error": err
        };
        scope.onError(errorObj);
      }
    },
    resetFrequencyFieldVisibility: function () {
      var scope = this;
      try {
        var frequencyData = scope.view.segFrequencyList.data;
        scope.view.lblSelectedFrequency.text = frequencyData[0]["value"];
        scope.view.flxTransferDuration.setVisibility(false);
        scope.view.flxEndDate.setVisibility(false);
        scope.view.flxRecurrences.setVisibility(false);
        if (!scope.isEmptyNullOrUndefined(this.bankDateObj) && !scope.isEmptyNullOrUndefined(this.bankDateObj.currentWorkingDate)) {
          var bankDate = this.bankDateObj.currentWorkingDate;
        } else {
          var bankDate = this.view.calStartDate.formattedDate;
        }
        scope.businessController.storeInCollection({
          "frequencyType": "Once",
          "frequencyEndDate": "",
          "formattedEndOnDate": "",
          "localeBasedEndOnDate": "",
          "tbxRecurrences": "",
          "isScheduled": this.view.calStartDate.formattedDate !== scope.businessController.getFormattedDate(bankDate) ? "1" : "0"
        });
        scope.view.lblFrequency.accessibilityConfig = {
          a11yLabel: scope.view.lblFrequency.text + " " + scope.view.lblSelectedFrequency.text,
          a11yARIA: { tabindex: -1 },
        };

      } catch (err) {
        var errorObj = {
          "level": "ComponentController",
          "method": "resetFrequencyFieldVisibility",
          "error": err
        };
        scope.onError(errorObj);
      }
    },
    setBeneficiaryDetailsResponse: function () {
      var scope = this;
      this.collectionObj = UnifiedTransferStore.getState();
      try {
        if (!scope.isEmptyNullOrUndefined(scope.collectionObj.Collection["beneficiaryDetails"])) {
          var beneficiaryDetails = scope.collectionObj.Collection["beneficiaryDetails"];
          if(beneficiaryDetails.beneficiaryName!="" && this.view.flxPayeeVerify.isVisible === false)
          scope.view.tbxPayeeName.text = beneficiaryDetails.beneficiaryName;
          scope.businessController.resetCollection("beneficiaryDetails");
          scope.businessController.storeInCollection({ "tbxPayeeName": scope.view.tbxPayeeName.text });
          if (scope.isEmptyNullOrUndefined(beneficiaryDetails.beneficiaryName)) {
            scope.view.rtxErrorMessage.text = kony.i18n.getLocalizedString("i18n.TransferEur.inValidAccountNumber");
          scope.view.rtxErrorMessage.accessibilityConfig = {
            a11yARIA: {
                tabindex: -1
            }
          }
            scope.view.tbxAccountNumber.text = "";
            scope.view.tbxReEnterAccountNumber.text = "";
            scope.view.tbxAccountNumber.setFocus(true);
            scope.view.flxErrorMessage.setVisibility(true);
            scope.isNewAccountNumberValid = false;
          } else {
            scope.isNewAccountNumberValid = true;
            scope.serviceCurrency = beneficiaryDetails.beneficiaryCurrency;
            scope.setTransferCurrencyFieldFromAccounts();
          }
        }
        if (scope.isNewAccountNumberValid) {
          scope.resetTextBoxSkin(scope.view.tbxAccountNumber);
          scope.resetTextBoxSkin(scope.view.tbxReEnterAccountNumber);
        } else {
          scope.setErrorTextBoxSkin(scope.view.tbxAccountNumber);
          scope.setErrorTextBoxSkin(scope.view.tbxReEnterAccountNumber);
        }
        scope.enableOrDisableContinueButton();
      } catch (err) {
        var errorObj = {
          "level": "ComponentController",
          "method": "setBeneficiaryDetailsResponse",
          "error": err
        };
        scope.onError(errorObj);
      }
    },
    /**
    * @api : setConditionalMappingKey
    * Set the conditional mapping in global variable
    * @return : NA
    */
    setConditionalMappingKey: function () {
      var scope = this;
      try {
        var conditionalMappingKey = this.conditionalMappingKey;
        for (key in conditionalMappingKey) {
          conditionalMappingKey[key] = conditionalMappingKey[key].split(".");
          conditionalMappingKey[key] = conditionalMappingKey[key][conditionalMappingKey[key].length - 1].replace("}", "");
        }
        this.conditionalMappingKey = conditionalMappingKey;
      }
      catch (err) {
        var errorObj = {
          "level": "ComponentController",
          "method": "setConditionalMappingKey",
          "error": err
        };
        scope.onError(errorObj);
      }
    },
    /**
    * @api : performSegmentDataMapping
    * This method will do segment data mapping with collection
    * @return : NA
    */
    performSegmentDataMapping: function (segWidget) {
      var scope = this;
      try {
        var dataMapping = this.dataMapping;
        var conditionalDataMapping = this.conditionalMapping;
        var conditionalDataMappingKey = this.conditionalMappingKey;
        for (key in dataMapping) {
          if (key === "segments") {
            var widgets = dataMapping[key];
            for (key in widgets) {
              if (segWidget === key) {
                var widgetId = key;
                var segData = scope.getSegmentDataFromMapping(widgets[widgetId], conditionalDataMapping[widgetId], conditionalDataMappingKey[widgetId], widgetId);
                return segData;
              }
            }
          }
        }
      } catch (err) {
        var errorObj = {
          "level": "ComponentController",
          "method": "performSegmentDataMapping",
          "error": err
        };
        scope.onError(errorObj);
      }
    },
    /**
    * @api : getSegmentDataFromMapping
    * This method will return the segement data from data mapping property
    * @return : Array
    */
    getSegmentDataFromMapping: function (segDataJSON, conditionalMapping, conditionalMappingKey, segId) {
      var scope = this;
      try {
        var segData = [];
        var segMasterDataToken = segDataJSON.segmentMasterData;
        segMasterDataToken = segMasterDataToken.split(".");
        if (segMasterDataToken[0].indexOf("Collection") != -1) {
          var segMasterData = [];
          var key = segMasterDataToken[1].replace("}", "");
          if (this.collectionObj.Collection[key]) {
            segMasterData = this.collectionObj.Collection[key];
          }
          segMasterData.map((record) => {
            var segRecord = JSON.parse(JSON.stringify(segDataJSON.segmentUI));
            for (key in segRecord) {
              segRecord[key] = {
                "text": scope.getFieldValueFromMapping(key, segRecord[key], conditionalMapping, conditionalMappingKey, record)
              };
            }
            segData.push(Object.assign(record, segRecord));
          });
        }
        return segData;
      } catch (err) {
        var errorObj = {
          "level": "ComponentController",
          "method": "getSegmentDataFromMapping",
          "error": err
        };
        scope.onError(errorObj);
      }
    },
    /**
    * @api : getFieldValueFromMapping
    * Returns the data in collection using data mapping and conditional data mapping
    * @return : String
    */
    getFieldValueFromMapping: function (widget, fieldMapping, conditionalMapping, conditionalMappingKey, record) {
      var scope = this;
      try {
        var conditionalfieldMapping;
        if (conditionalMappingKey) {
          if (conditionalMapping[record[conditionalMappingKey]] != undefined) {
            conditionalfieldMapping = conditionalMapping[record[conditionalMappingKey]][widget];
          }
        }
        if (conditionalfieldMapping) {
          fieldMapping = conditionalfieldMapping;
        }
        if (typeof fieldMapping === "string") {
          if (fieldMapping.indexOf("$") !== -1) {
            if (fieldMapping.indexOf("${i18n") !== -1) {
              return kony.i18n.getLocalizedString(fieldMapping.substring(fieldMapping.indexOf("${i18n{") + 7, fieldMapping.length - 2));
            } else {
              fieldMapping = fieldMapping.split(".");
              fieldMapping = fieldMapping[fieldMapping.length - 1].replace("}", "");
              return record[fieldMapping]; 
            }
          } else {
            return fieldMapping;
          }
        } else if (typeof fieldMapping === "object") {
          var keys = Object.keys(fieldMapping);
          if (JSON.stringify(keys).indexOf("BP1") != -1 || JSON.stringify(keys).indexOf("BP2") != -1 || JSON.stringify(keys).indexOf("BP3") != -1) {
            var fieldValue = this.getBreakpointBasedValue(fieldMapping, kony.application.getCurrentBreakpoint());
            return this.getFieldValueFromMapping(widget, fieldValue, {}, "", record);
          } else {
            for (key in fieldMapping) {
              if (typeof fieldMapping[key] === "string") {
                if (fieldMapping[key].indexOf("${") !== -1) {
                  fieldMapping[key] = this.getFieldValueFromMapping(widget, fieldMapping[key], {}, "", record);
                }
              }
            }
          }
          return fieldMapping;
        }
      } catch (err) {
        var errorObj = {
          "level": "ComponentController",
          "method": "getFieldValueFromMapping",
          "error": err
        };
        scope.onError(errorObj);
      }
    },
    /**
     * @api : enableOrDisableContinueButton
     * enable or disable the continue button based on error identifier
     * @return : NA
     */
    enableOrDisableContinueButton: function (isdvfValidated = true) {
      var scope = this;
      try {
        var collectionObj = UnifiedTransferStore.getState();
        var transactionObj = collectionObj.Collection["Transaction"];
        var recipientsObj = collectionObj.Collection["Recipients"];
        if (scope.isEmptyNullOrUndefined(transactionObj)) {
          scope.disableButton(scope.view.btn2);
          return;
        }
        if (transactionObj["frequencyType"] !== "Once") {
          if (scope.view.flxEndDate.isVisible === true) {
              if (scope.view.calStartDate.formattedDate && scope.view.calEndDate.formattedDate) {
                  var startDate = scope.businessController.getDateObjectFromDateComponents(scope.view.calStartDate.dateComponents);
                  var endDate = scope.businessController.getDateObjectFromDateComponents(scope.view.calEndDate.dateComponents);
                  if (endDate.getTime() === startDate.getTime()) {
                      this.view.rtxErrorMessage.text = kony.i18n.getLocalizedString("i18n.transfers.errors.sameEndDate");
                      scope.view.rtxErrorMessage.accessibilityConfig = {
                       a11yARIA: {
                        tabindex: -1
                        }
                      }

                      this.view.flxErrorMessage.setVisibility(true);
                      isdvfValidated = false;
                  } else if (endDate.getTime() < startDate.getTime()) {
                      this.view.rtxErrorMessage.text = kony.i18n.getLocalizedString("i18n.transfers.errors.beforeEndDate");
                      this.view.flxErrorMessage.setVisibility(true);
                      isdvfValidated = false;
                      scope.view.rtxErrorMessage.accessibilityConfig = {
                       a11yARIA: {
                       tabindex: -1
                  }
              }
                  }
              } else {
                  this.view.rtxErrorMessage.text = kony.i18n.getLocalizedString("i18n.payments.selectValidDate");
                  this.view.flxErrorMessage.setVisibility(true);
                  isdvfValidated = false;
              }
          }
          if (scope.view.flxRecurrences.isVisible === true) {
              if (scope.isEmptyNullOrUndefined(transactionObj["numberOfRecurrences"])) isdvfValidated = false;
          }
      }
        if (scope.view["tbxFromAccount"].text === "" || scope.isEmptyNullOrUndefined(transactionObj["fromAccountNumber"])) isdvfValidated = false;
        if (transactionObj["payeeType"] === "Existing Payee") {
          if (scope.view["tbxToAccount"].text === "") isdvfValidated = false;
          if (transactionObj["transferType"] === "Pay a Person" && scope.isEmptyNullOrUndefined(transactionObj["personId"])) isdvfValidated = false;
          if (transactionObj["transferType"] !== "Pay a Person" && scope.isEmptyNullOrUndefined(transactionObj["toAccountNumber"])) isdvfValidated = false;
        } else {
          if (scope.view["tbxPayeeName"].text === "" || scope.view["tbxAccountNumber"].text === "" || scope.view["tbxReEnterAccountNumber"].text === "") isdvfValidated = false;
          if (transactionObj["transferType"] === "Domestic Transfer" && (scope.view.tbxPayeeDetail1.text === "" && (scope.view.tbxPayeeDetail3.text === "" || scope.view.lblSelectedPayeeDetail5.text === kony.i18n.getLocalizedString("i18n.payments.selectIdentifierCode")))) isdvfValidated = false;
          if (transactionObj["transferType"] === "International Transfer" && !this.validateIntNewPayeeBankDetails()) {
            isdvfValidated = false;
          }
          if (!scope.isNewAccountNumberValid || !scope.isSwiftValid) isdvfValidated = false;
        }
        if (scope.isEmptyNullOrUndefined(transactionObj["transactionCurrency"]) || scope.isEmptyNullOrUndefined(transactionObj["amount"]) || /^0*\.?0*$/.test(transactionObj["amount"])) isdvfValidated = false;
        if (this.loanErrors.size > 0) {
          let errTextMap = {
            "LOAN_ERR_01" : kony.i18n.getLocalizedString("i18n.paydue.error01") + this.MIN_PAY_OTHER_VALUE,
            "LOAN_ERR_02" : kony.i18n.getLocalizedString("i18n.paydue.error02"),
            "LOAN_ERR_03" : kony.i18n.getLocalizedString("i18n.paydue.error03")
          }
          let errMsg = "";
          this.loanErrors.forEach(err =>{
            errMsg = errMsg + errTextMap[err] + "</br>";
          })
          this.view.rtxErrorMessage.text = errMsg;
          this.view.flxErrorMessage.setVisibility(true);
          this.view.rtxErrorMessage.accessibilityConfig = {
            a11yARIA: {
              tabindex: -1
            }
          }
          isdvfValidated = false;
        }
        if(scope.context.transferType !== "Same Bank" && scope.context.transferType !== "Pay a Person"){
          if((recipientsObj.city!== "" && recipientsObj.country === "") || (recipientsObj.city === "" && recipientsObj.country !== "")){
            isdvfValidated = false;
          } else if((recipientsObj.payeeBuildingNumber !== "" || recipientsObj.payeeStreet !== "" || recipientsObj.payeePostBoxNumber !== "" || recipientsObj.zipCode !== "") && (recipientsObj.city === "" || recipientsObj.country === "")){
            isdvfValidated = false;
          }
        }
        if (isdvfValidated) {
          scope.enableButton(scope.view.btn2);
        } else {
          scope.disableButton(scope.view.btn2);
        }
        scope.view.forceLayout();
      } catch (err) {
        var errorObj = {
          "level": "ComponentController",
          "method": "enableOrDisableContinueButton",
          "error": err
        };
        scope.onError(errorObj);
      }
    },

    /**
     * Checks if mandatory combination of feilds are filled. 
     * Returns true if filled, false if not.
     * @returns boolean
     */
    validateIntNewPayeeBankDetails: function(){
      var collectionObj = UnifiedTransferStore.getState();
      var transactionObj = collectionObj.Collection["Transaction"];
      if(this.view.tbxPayeeDetail1.text !== ""){
        //swift bic is present
        return true;
      }
      if(this.view.tbxPayeeDetail3.text !== "" && !this.isEmptyNullOrUndefined(transactionObj.clearingIdentifierCode)){
        //bank's Clearing code with Clearing Identifier code is present
        return true;
      }
      if (this.view.tbxPayeeDetail2.text !== "" && this.view.tbxPayeeDetail7.text !== "" && this.view.lbxPayeeDetail8.selectedKey !== 0 && this.view.lbxPayeeDetail8.selectedKey !== null && this.view.tbxIntermediaryBic.text !== "") {
        // bank's name with Town and Country is present
        return true;
      }
      //mandatory combination of feilds are not filled
      return false;
    },
    
    /**
     * @api : showCancelPopup
     * displays popup on click of cancel button
     * @return : NA
     */
    showCancelPopup: function (flag, indexInfo) {
      var scope = this;
      try {
        if (kony.application.getCurrentForm()) {
          var flxPopupFlex = new kony.ui.FlexScrollContainer({
              id: "flxCancelPopup",
              isVisible: true,
              layoutType: kony.flex.FREE_FORM,
              skin: "ICSknScrlFlx000000OP40",
              left: "0dp",
              top: "0dp",
              centerY: "50%",
              centerX: "50%",
              width: "100%",
              height: "100%",
              zIndex: 1000,
              enableScrolling: true,
              scrollDirection: kony.flex.SCROLL_VERTICAL,
              verticalScrollIndicator: true,
              bounces: true,
              allowVerticalBounce: true,
              bouncesZoom: true,
          }, {}, {});
          flxPopupFlex.setDefaultUnit(kony.flex.DP);
          kony.application.getCurrentForm().add(flxPopupFlex);
          var customPopup = new com.InfinityOLB.Resources.CustomPopup({
              autogrowMode: kony.flex.AUTOGROW_NONE,
              id: "transfercancelPopup",
              layoutType: kony.flex.FREE_FORM,
              masterType: constants.MASTER_TYPE_DEFAULT,
              isModalContainer: true,
              isVisible: true,
              appName: "ResourcesMA",
          });
          flxPopupFlex.add(customPopup);
          customPopup.doLayout = CommonUtilities.centerPopupFlex;
      }
        if(flag ===true ){
          customPopup.lblHeading.text = kony.i18n.getLocalizedString("i18n.transfers.Cancel");
          customPopup.lblPopupMessage.text = kony.i18n.getLocalizedString("i18n.PayAPerson.CancelAlert");
          customPopup.flxCross.accessibilityConfig = {
            a11yLabel: "Close this cancel dialog",
            a11yARIA: {
              tabindex: 0,
              role: "button"
            }
          };
          customPopup.btnYes.accessibilityConfig = {
            a11yLabel: "Yes, cancel this process",
            a11yARIA: {
              tabindex: 0,
              role: "button"
            }
          };
          customPopup.btnNo.accessibilityConfig = {
            a11yLabel: "No, don't cancel this process",
            a11yARIA: {
              tabindex: 0,
              role: "button"
            }
          };
          }
          else{
          customPopup.lblHeading.text = kony.i18n.getLocalizedString("i18n.TransfersEur.RemoveAttachmentPopupHeading");
          customPopup.lblPopupMessage.text = kony.i18n.getLocalizedString("i18n.TransfersEur.RemoveAttachmentPopupMsg");
          customPopup.lblHeading.accessibilityConfig = {
            a11yLabel: kony.i18n.getLocalizedString("i18n.TransfersEur.RemoveAttachmentPopupHeading"),
            a11yARIA: {
              tabindex: -1
            }
            
          }
          customPopup.flxCross.accessibilityConfig = {
            a11yLabel: "Close this popup",
            a11yARIA: {
              tabindex: 0,
              role: "button"
            }
          };
          customPopup.btnYes.accessibilityConfig = {
            a11yLabel: "Yes, remove the attachment",
            a11yARIA: {
              tabindex: 0,
              role: "button"
            }
          };
          customPopup.btnNo.accessibilityConfig = {
            a11yLabel: "No, don't remove the attachment",
            a11yARIA: {
              tabindex: 0,
              role: "button"
            }
          };
          }
        customPopup.accessibilityConfig = {
          "a11yARIA": {
            "role": "dialog",
            "tabindex": -1
          }
        }
        customPopup.flxCross.onClick = () => {
          flxPopupFlex.setVisibility(false);
          kony.application.getCurrentForm().remove(flxPopupFlex);
          if (this.rowId === null && this.sectionId === null) {
            scope.view.btn1.setActive(true);
          }
          else {
            scope.view.segDocumentList.setActive(this.rowId, this.sectionId, "flxDocumentsList.btnRemoveAttachment");
            scope.rowId = null;
            scope.sectionId = null;
          }
        }
        customPopup.btnNo.onClick = () => {
          flxPopupFlex.setVisibility(false);
          kony.application.getCurrentForm().remove(flxPopupFlex);
          if (this.rowId === null && this.sectionId === null) {
            scope.view.btn1.setActive(true);
          }
          else {
            scope.view.segDocumentList.setActive(this.rowId, this.sectionId, "flxDocumentsList.btnRemoveAttachment");
            scope.rowId = null;
            scope.sectionId = null;
          }
        }
        customPopup.btnYes.onClick = () => {
          flxPopupFlex.setVisibility(false);
          kony.application.getCurrentForm().remove(flxPopupFlex);
          if(flag===true)
          scope.onCancelTransfer(scope.context.transferFlow);
          else
          scope.deleteAttachment(null, indexInfo);
        }
        scope.view.forceLayout();
        // document.addEventListener('keydown', function (event) {
        //     if (event.which === 27) {
        //       kony.application.getCurrentForm().remove(flxPopupFlex);
        //     }
        //   });
        customPopup.onKeyPress = this.onKeyPressCallback;
          customPopup.lblHeading.setActive(true);
      } catch (err) {
        var errorObj = {
          "level": "ComponentController",
          "method": "showCancelPopup",
          "error": err
        };
        scope.onError(errorObj);
      }
    },

    /**
     * @api : showVerifyPayeeFailedPopup
     * displays popup cop check fails
     * @return : NA
     */
    showVerifyPayeeFailedPopup: function () {
      var scope = this;
      try {
        if (kony.application.getCurrentForm()) {
          var flxPopupFlex = new kony.ui.FlexScrollContainer({
              id: "flxVerifyPayeeFailedPopup",
              isVisible: true,
              layoutType: kony.flex.FREE_FORM,
              skin: "ICSknScrlFlx000000OP40",
              left: "0dp",
              top: "0dp",
              centerY: "50%",
              centerX: "50%",
              width: "100%",
              height: "100%",
              zIndex: 1000,
              enableScrolling: true,
              scrollDirection: kony.flex.SCROLL_VERTICAL,
              verticalScrollIndicator: true,
              bounces: true,
              allowVerticalBounce: true,
              bouncesZoom: true,
          }, {}, {});
          flxPopupFlex.setDefaultUnit(kony.flex.DP);
          kony.application.getCurrentForm().add(flxPopupFlex);
          var customPopup = new com.InfinityOLB.Resources.CustomPopup({
              autogrowMode: kony.flex.AUTOGROW_NONE,
              id: "transferVerifyPayeeFailedPopup",
              layoutType: kony.flex.FREE_FORM,
              masterType: constants.MASTER_TYPE_DEFAULT,
              isModalContainer: true,
              isVisible: true,
              appName: "ResourcesMA",
          });
          flxPopupFlex.add(customPopup);
          customPopup.doLayout = CommonUtilities.centerPopupFlex;
      }
      customPopup.imgWarn.isVisible = true;
      customPopup.lblPopupMessage1.isVisible = true;
      customPopup.flxpopupMessage.left = "60dp";
      customPopup.flxpopupMessage.width = "80%";
      // customPopup.lblPopupMessage1.left = "60dp";
      // customPopup.lblPopupMessage1.width = "80%";
      // customPopup.lblPopupMessage.left = "60px";
      // customPopup.lblPopupMessage.width="80%";
      customPopup.lblHeading.text = kony.i18n.getLocalizedString("i18n.UnifiedAddBeneficiary.UnVerifyLabel");
      customPopup.lblHeading.accessibilityConfig = {
        a11yLabel : "Payee Verification Failed",
        a11yARIA :{
          tabindex: -1,
      },
      }
      //updated the i18 key for existing payee
      // option1 is M then existing payee

      var name = scope.collectionObj.Collection.Transaction["payeeVerificationName"];
      var errMsg = scope.collectionObj.Collection.Transaction["payeeVerificationErrMsg"];
      var verifyPayeeNameAutoUpdate = applicationManager.getConfigurationManager().verifyPayeeNameAutoUpdate.toLowerCase();

      if(errMsg === "TimedOut") {
        customPopup.lblHeading.text = kony.i18n.getLocalizedString("i18n.UnifiedAddBeneficiary.COPTimeOutHeader");
      }    
      customPopup.lblHeading.accessibilityConfig = {
        a11yLabel : "Payee Verification Timed Out",
        a11yARIA :{
          tabindex: -1,
      },
      }      
      if(errMsg === "Account name does not match"){
        errMsg = kony.i18n.getLocalizedString("i18n.UnifiedTransfers.errorCodes.ANNM");
      }else if(errMsg === "Incorrect account number"){
        errMsg = kony.i18n.getLocalizedString("i18n.UnifiedTransfers.errorCodes.AC01");
      }else if(errMsg === "Opted out of CoP scheme"){
        errMsg = kony.i18n.getLocalizedString("i18n.UnifiedTransfers.errorCodes.OPTO");
      }else if(errMsg === "Account has been switched"){
        errMsg = kony.i18n.getLocalizedString("i18n.UnifiedTransfers.errorCodes.CASS");
      }

      if(!this.isEmptyNullOrUndefined(errMsg)){
        errMsg = errMsg;
      }else{
        errMsg = "";
      }

      if(this.view.lblPayeeTypeOption1.text === "M"){
        if(name) {
          customPopup.lblPopupMessage.text = errMsg + ". " + kony.i18n.getLocalizedString("i18n.userManagement.Name") +" "+ name + ". ";
          customPopup.lblPopupMessage1.text = kony.i18n.getLocalizedString("i18n.UnifiedAddBeneficiary.COPDeleteExisting");
        }
        else {
          customPopup.lblPopupMessage.text = errMsg +". ";
          customPopup.lblPopupMessage1.text = kony.i18n.getLocalizedString("i18n.UnifiedAddBeneficiary.COPDeleteExisting");
        }  
        //customPopup.lblPopupMessage.text = name ? errMsg +kony.i18n.getLocalizedString("i18n.userManagement.Name")+" "+name+". "+"\n"+kony.i18n.getLocalizedString("i18n.UnifiedAddBeneficiary.COPDeleteExisting"): errMsg + kony.i18n.getLocalizedString("i18n.UnifiedAddBeneficiary.COPDeleteExisting");
      }else{
        if(name) {
          customPopup.lblPopupMessage.text = errMsg + ". " + kony.i18n.getLocalizedString("i18n.userManagement.Name") +" "+ name + ". ";
          customPopup.lblPopupMessage1.text = kony.i18n.getLocalizedString("i18n.UnifiedAddBeneficiary.COPskip");
        }
        else {
          customPopup.lblPopupMessage.text = errMsg +". ";
          customPopup.lblPopupMessage1.text = kony.i18n.getLocalizedString("i18n.UnifiedAddBeneficiary.COPskip");
        }  
        //customPopup.lblPopupMessage.text = name ? errMsg +kony.i18n.getLocalizedString("i18n.userManagement.Name")+" "+name+". "+"\n"+kony.i18n.getLocalizedString("i18n.UnifiedAddBeneficiary.COPskip"): errMsg + kony.i18n.getLocalizedString("i18n.UnifiedAddBeneficiary.COPskip");
      }
      var isPayeeMandatory = false;
      //isPayee Optional or not
      if(this.payeeVerification === "mandatory"){
        isPayeeMandatory = true;
      }           

      if(isPayeeMandatory){
        if(scope.collectionObj.Collection.Transaction["payeeVerificationErrMsg"] === "TimedOut") {
          customPopup.lblPopupMessage.text = kony.i18n.getLocalizedString("i18n.UnifiedAddBeneficiary.TimeOutForCOPMandatory");
          customPopup.lblPopupMessage1.isVisible = false;
          customPopup.btnYes.text = kony.i18n.getLocalizedString("i18n.transfers.Cancel");
          customPopup.btnYes.accessibilityConfig = {
            a11yLabel: "Cancel Transfer process",
            a11yARIA: {
                tabindex: 0,
                role: "button",
            },};
          customPopup.btnNo.text = kony.i18n.getLocalizedString("i18n.qrpayments.Retry");
          customPopup.btnYes.onClick = () => {
            flxPopupFlex.setVisibility(false);
            kony.application.getCurrentForm().remove(flxPopupFlex);
            //making the verify payee check as false
            this.view.lblVerifyCheckbox.text = this.CHECBOX_UNSELECTED;
            //navigate to /frmUTFLanding form
            this.onCancelTransfer(this.context.transferFlow);  
          } 
          customPopup.btnNo.onClick = () => {
            flxPopupFlex.setVisibility(false);
            kony.application.getCurrentForm().remove(flxPopupFlex);
            this.validateInputDataAndCallAPI(this);             
          }
        }
        else {
          if(this.view.lblPayeeTypeOption1.text === "M") {
            customPopup.lblPopupMessage.text = kony.i18n.getLocalizedString("i18n.UnifiedAddBeneficiary.COPDeleteExisting");
            customPopup.btnNo.text = kony.i18n.getLocalizedString("i18n.transfers.Cancel");
            customPopup.btnNo.accessibilityConfig = {
              a11yLabel: "Cancel Transfer process",
              a11yARIA: {
                  tabindex: 0,
                  role: "button",
              },};
            customPopup.btnYes.text = kony.i18n.getLocalizedString("i18n.transfers.Modify"); 
            customPopup.btnYes.accessibilityConfig = {
              a11yLabel: "Modify payee details",
              a11yARIA: {
                  tabindex: 0,
                  role: "button",
              },
          };
            //customPopup.lblPopupMessage.text = name ? errMsg +kony.i18n.getLocalizedString("i18n.userManagement.Name")+" "+name+". "+"\n"+kony.i18n.getLocalizedString("i18n.UnifiedAddBeneficiary.COPDeleteExisting"): errMsg + kony.i18n.getLocalizedString("i18n.UnifiedAddBeneficiary.COPDeleteExisting");
            if(name) {
              customPopup.lblPopupMessage.text = errMsg + ". " + kony.i18n.getLocalizedString("i18n.userManagement.Name") +" "+ name + ". ";
              customPopup.lblPopupMessage1.text = kony.i18n.getLocalizedString("i18n.UnifiedAddBeneficiary.COPDeleteExisting");
            }
            else {
              customPopup.lblPopupMessage.text = errMsg +". ";
              customPopup.lblPopupMessage1.text = kony.i18n.getLocalizedString("i18n.UnifiedAddBeneficiary.COPDeleteExisting");
            } 
            //naviate to 4 tiles transfer page.
            customPopup.btnNo.onClick = () => {
              flxPopupFlex.setVisibility(false);
              kony.application.getCurrentForm().remove(flxPopupFlex);
              //making the verify payee check as false
              this.view.lblVerifyCheckbox.text = this.CHECBOX_UNSELECTED;
              //navigate to /frmUTFLanding form
              this.onCancelTransfer(this.context.transferFlow);  
            }
            customPopup.btnYes.onClick = () => {
              flxPopupFlex.setVisibility(false);
              kony.application.getCurrentForm().remove(flxPopupFlex);          
            }
          } else if(this.view.lblPayeeTypeOption1.text === "M" &&  this.view["lblVerifiedPayee"].isVisible === true) {
            customPopup.lblPopupMessage.text = kony.i18n.getLocalizedString("i18n.UnifiedAddBeneficiary.COPSkipExisting");
            customPopup.btnNo.text = kony.i18n.getLocalizedString("i18n.transfers.Cancel");
            customPopup.btnNo.accessibilityConfig = {
              a11yLabel: "Cancel Transfer process",
              a11yARIA: {
                  tabindex: 0,
                  role: "button",
              },};
            customPopup.btnYes.text = kony.i18n.getLocalizedString("i18n.UnifiedAddBeneficiary.COPskipBtn"); 
            customPopup.btnYes.accessibilityConfig = {
              a11yLabel: "Skip and continue to confirmation",
              a11yARIA: {
                  tabindex: 0,
                  role: "button",
              },
          };
            //customPopup.lblPopupMessage.text = name ? errMsg + kony.i18n.getLocalizedString("i18n.userManagement.Name")+" "+name+". "+"\n"+kony.i18n.getLocalizedString("i18n.UnifiedAddBeneficiary.COPSkipExisting"): errMsg + kony.i18n.getLocalizedString("i18n.UnifiedAddBeneficiary.COPSkipExisting");
            if(name) {
              customPopup.lblPopupMessage.text = errMsg + ". " + kony.i18n.getLocalizedString("i18n.userManagement.Name") +" "+ name + ". ";
              customPopup.lblPopupMessage1.text = kony.i18n.getLocalizedString("i18n.UnifiedAddBeneficiary.COPSkipExisting");
            }
            else {
              customPopup.lblPopupMessage.text = errMsg +". ";
              customPopup.lblPopupMessage1.text = kony.i18n.getLocalizedString("i18n.UnifiedAddBeneficiary.COPSkipExisting");
            } 
            //naviate to 4 tiles transfer page.
            customPopup.btnNo.onClick = () => {
              flxPopupFlex.setVisibility(false);
              kony.application.getCurrentForm().remove(flxPopupFlex);
              //making the verify payee check as false
              this.view.lblVerifyCheckbox.text = this.CHECBOX_UNSELECTED;
              //navigate to /frmUTFLanding form
              this.onCancelTransfer(this.context.transferFlow);  
            }
            customPopup.btnYes.onClick = () => {
              flxPopupFlex.setVisibility(false);
              kony.application.getCurrentForm().remove(flxPopupFlex);
              //making the verify payee check as false
              this.view.lblVerifyCheckbox.text = this.CHECBOX_UNSELECTED;
              this.view.lblVerifyCheckbox.skin = this.CHECKBOX_UNSELECTED_SKIN;
              this.validateInputDataAndCallAPI(this);        
            }
          }
          else {
            customPopup.lblPopupMessage.text = kony.i18n.getLocalizedString("i18n.UnifiedAddBeneficiary.COPCancel");
            customPopup.btnNo.text = kony.i18n.getLocalizedString("i18n.transfers.Cancel");
            customPopup.btnNo.accessibilityConfig = {
              a11yLabel: "Cancel transfer process",
              a11yARIA: {
                  tabindex: 0,
                  role: "button",
              },};
            customPopup.btnYes.text = kony.i18n.getLocalizedString("i18n.transfers.Modify"); 
            customPopup.btnYes.accessibilityConfig = {
              a11yLabel: "Modify payee details",
              a11yARIA: {
                  tabindex: 0,
                  role: "button",
              },
            }
            if(name) {
              customPopup.lblPopupMessage.text = errMsg + ". " + kony.i18n.getLocalizedString("i18n.userManagement.Name") +" "+ name + ". ";
              customPopup.lblPopupMessage1.text = kony.i18n.getLocalizedString("i18n.UnifiedAddBeneficiary.COPCancel");
              if(verifyPayeeNameAutoUpdate === "enable") {
                customPopup.lblPopupMessage1.text = kony.i18n.getLocalizedString("i18n.UnifiedAddBeneficiary.COPNameUpdCancel");
                customPopup.btnYes.text = kony.i18n.getLocalizedString("i18n.wealth.accept");
                customPopup.btnYes.accessibilityConfig = {
                  a11yLabel: "Accept and correct payee name. You will be redirected to the transfers screen",
                  a11yARIA: {
                      tabindex: 0,
                      role: "button",
                  },};
              } else {
                customPopup.lblPopupMessage1.text = kony.i18n.getLocalizedString("i18n.UnifiedAddBeneficiary.COPCancel");
              }
            }
            else {
              customPopup.lblPopupMessage.text = errMsg +". ";
              customPopup.lblPopupMessage1.text = kony.i18n.getLocalizedString("i18n.UnifiedAddBeneficiary.COPCancel");
            } 
            //naviate to 4 tiles transfer page.
            customPopup.btnNo.onClick = () => {
              flxPopupFlex.setVisibility(false);
              kony.application.getCurrentForm().remove(flxPopupFlex);
              //making the verify payee check as false
              this.view.lblVerifyCheckbox.text = this.CHECBOX_UNSELECTED;
              //navigate to /frmUTFLanding form
              this.onCancelTransfer(this.context.transferFlow);  
            }
            customPopup.btnYes.onClick = () => {
              if(verifyPayeeNameAutoUpdate==="enable" && name) {
                flxPopupFlex.setVisibility(false);
                kony.application.getCurrentForm().remove(flxPopupFlex);
                this.view.tbxPayeeName.text = name;
                this.businessController.storeInCollection({ "tbxPayeeName": name });
              } else{
                flxPopupFlex.setVisibility(false);
                kony.application.getCurrentForm().remove(flxPopupFlex);
              }          
            }
          }
        }
      }else{
        if(scope.collectionObj.Collection.Transaction["payeeVerificationErrMsg"] === "TimedOut") {
          customPopup.lblPopupMessage.text = kony.i18n.getLocalizedString("i18n.UnifiedAddBeneficiary.TimeoutForCOPOptional");
          customPopup.lblPopupMessage1.isVisible = false;
          customPopup.btnYes.text = kony.i18n.getLocalizedString("i18n.UnifiedAddBeneficiary.COPskipBtn");
          customPopup.btnNo.text = kony.i18n.getLocalizedString("i18n.qrpayments.Retry");
          customPopup.btnYes.onClick = () => {
            flxPopupFlex.setVisibility(false);
            kony.application.getCurrentForm().remove(flxPopupFlex);
            //making the verify payee check as false
            this.view.lblVerifyCheckbox.text = this.CHECBOX_UNSELECTED;
            this.view.lblVerifyCheckbox.skin = this.CHECKBOX_UNSELECTED_SKIN;
            this.validateInputDataAndCallAPI(this);  
          } 
          customPopup.btnNo.onClick = () => {
            flxPopupFlex.setVisibility(false);
            kony.application.getCurrentForm().remove(flxPopupFlex);
            this.validateInputDataAndCallAPI(this);             
          }
        }
        else {
          if(this.view.lblPayeeTypeOption1.text === "M") {
            customPopup.lblPopupMessage.text = kony.i18n.getLocalizedString("i18n.UnifiedAddBeneficiary.COPSkipExisting");
            customPopup.btnNo.text = kony.i18n.getLocalizedString("i18n.transfers.Cancel");
            customPopup.btnNo.accessibilityConfig = {
              a11yLabel: "Cancel Transfer process",
              a11yARIA: {
                  tabindex: 0,
                  role: "button",
              },};
            customPopup.btnYes.text = kony.i18n.getLocalizedString("i18n.UnifiedAddBeneficiary.COPskipBtn");
            customPopup.btnYes.accessibilityConfig = {
              a11yLabel: "Skip and continue to confirmation",
              a11yARIA: {
                  tabindex: 0,
                  role: "button",
              },
          };
            //customPopup.lblPopupMessage.text = name ? errMsg +kony.i18n.getLocalizedString("i18n.userManagement.Name")+scope.collectionObj.Collection.Transaction["payeeVerificationName"]+". "+"\n"+kony.i18n.getLocalizedString("i18n.UnifiedAddBeneficiary.COPSkipExisting"):scope.collectionObj.Collection.Transaction["payeeVerificationErrMsg"] +". "+kony.i18n.getLocalizedString("i18n.UnifiedAddBeneficiary.COPSkipExisting");
            if(name) {
              customPopup.lblPopupMessage.text = errMsg + ". " + kony.i18n.getLocalizedString("i18n.userManagement.Name") +" "+ name + ". ";
              customPopup.lblPopupMessage1.text = kony.i18n.getLocalizedString("i18n.UnifiedAddBeneficiary.COPSkipExisting");
            }
            else {
              customPopup.lblPopupMessage.text = errMsg +". ";
              customPopup.lblPopupMessage1.text = kony.i18n.getLocalizedString("i18n.UnifiedAddBeneficiary.COPSkipExisting");
            }  
            //naviate to 4 tiles transfer page.
            customPopup.btnNo.onClick = () => {
              flxPopupFlex.setVisibility(false);
              kony.application.getCurrentForm().remove(flxPopupFlex);
              //making the verify payee check as false
              this.view.lblVerifyCheckbox.text = this.CHECBOX_UNSELECTED;
              //navigate to /frmUTFLanding form
              this.onCancelTransfer(this.context.transferFlow);  
            }
            customPopup.btnYes.onClick = () => {
              flxPopupFlex.setVisibility(false);
              kony.application.getCurrentForm().remove(flxPopupFlex);
              //making the verify payee check as false
              this.view.lblVerifyCheckbox.text = this.CHECBOX_UNSELECTED;
              this.view.lblVerifyCheckbox.skin = this.CHECKBOX_UNSELECTED_SKIN;
              this.validateInputDataAndCallAPI(this);          
            }
          }
          else {
            customPopup.lblPopupMessage.text = kony.i18n.getLocalizedString("i18n.UnifiedAddBeneficiary.COPskip");
            customPopup.btnYes.text = kony.i18n.getLocalizedString("i18n.UnifiedAddBeneficiary.COPskipBtn");
            customPopup.btnYes.accessibilityConfig = {
              a11yLabel: "Skip and continue to confirmation",
              a11yARIA: {
                  tabindex: 0,
                  role: "button",
              },
          };
            customPopup.btnNo.text = kony.i18n.getLocalizedString("i18n.transfers.Modify"); 
            customPopup.btnNo.accessibilityConfig = {
              a11yLabel: "modify the payee Name",
              a11yARIA: {
                  tabindex: 0,
                  role: "button",
              },};
            if(name) {
              customPopup.lblPopupMessage.text = errMsg + ". " + kony.i18n.getLocalizedString("i18n.userManagement.Name") +" "+ name + ". ";
              if(verifyPayeeNameAutoUpdate === "enable") {
                customPopup.lblPopupMessage1.text = kony.i18n.getLocalizedString("i18n.UnifiedAddBeneficiary.COPNameUpdSkip");
                customPopup.btnYes.text = kony.i18n.getLocalizedString("i18n.wealth.accept");
                customPopup.btnYes.accessibilityConfig = {
                  a11yLabel: "Accept and correct payee name. You will be redirected to the add payee details screen",
                  a11yARIA: {
                      tabindex: 0,
                      role: "button",
                  },
              };
              } else {
                customPopup.lblPopupMessa.tge1ext = kony.i18n.getLocalizedString("i18n.UnifiedAddBeneficiary.COPskip");
              }
            }
            else {
              customPopup.lblPopupMessage.text = errMsg +". ";
              customPopup.lblPopupMessage1.text = kony.i18n.getLocalizedString("i18n.UnifiedAddBeneficiary.COPskip");
            }  
            customPopup.btnNo.onClick = () => {
              flxPopupFlex.setVisibility(false);
              kony.application.getCurrentForm().remove(flxPopupFlex);
              //making the verify payee check as false
              this.view.lblVerifyCheckbox.text = this.CHECBOX_UNSELECTED;
              this.view.lblVerifyCheckbox.skin = this.CHECKBOX_UNSELECTED_SKIN;
              this.validateInputDataAndCallAPI(this);          
            }
            customPopup.btnYes.onClick = () => {
              if(verifyPayeeNameAutoUpdate==="enable" && name) {
                flxPopupFlex.setVisibility(false);
                kony.application.getCurrentForm().remove(flxPopupFlex);
                this.view.tbxPayeeName.text = name;
                this.businessController.storeInCollection({ "tbxPayeeName": name });
              }else {
                flxPopupFlex.setVisibility(false);
                kony.application.getCurrentForm().remove(flxPopupFlex);
              }       
            }
          }
        }
      }
         
              
        customPopup.accessibilityConfig = {
          "a11yARIA": {
            "role": "dialog",
            "tabindex": -1
          }
        }
        customPopup.flxCross.onClick = () => {
          flxPopupFlex.setVisibility(false);
          kony.application.getCurrentForm().remove(flxPopupFlex);  
          this.view.tbxAccountNumber.setActive(true);        
        }
        
        scope.view.forceLayout();        
        customPopup.onKeyPress = this.onKeyPressCallback;
        customPopup.lblHeading.setActive(true);
      } catch (err) {
        var errorObj = {
          "level": "ComponentController",
          "method": "showVerifyPayeeFailedPopup",
          "error": err
        };
        scope.onError(errorObj);
      }
    },

    /**
     * @api : onKeyPressCallback
     * Invoked when user types anything by keyboard
     */
    onKeyPressCallback: function (eventObject, eventPayload) {
      var scope = this;
      if (eventPayload.keyCode === 27) {
        if (eventObject.id === "flxPopupFlex") {
          eventObject.setVisibility(false);
          kony.application.getCurrentForm().remove(eventObject);
          if (this.rowId === null && this.sectionId === null) {
            scope.view.btn1.setActive(true);
          } else {
            scope.view.segDocumentList.setActive(this.rowId, this.sectionId, "flxDocumentsList.btnRemoveAttachment");
            this.rowId = null;
            this.sectionId = null;
          }
        }
        if(eventObject.id === "transferVerifyPayeeFailedPopup")
        {
          eventObject.setVisibility(false);
          kony.application.getCurrentForm().remove(eventObject.parent);
          this.view.tbxAccountNumber.setActive(true);
        }
        if(eventObject.id === "transfercancelPopup")
          {
            eventPayload.preventDefault();
            eventObject.setVisibility(false);
            kony.application.getCurrentForm().remove(eventObject.parent);
            if (this.rowId === null && this.sectionId === null) {
              scope.view.btn1.setActive(true);
            }
            else {
              scope.view.segDocumentList.setActive(this.rowId, this.sectionId, "flxDocumentsList.btnRemoveAttachment");
              scope.rowId = null;
              scope.sectionId = null;
            }
          }
        if (scope.view.flxVerifyInfo.isVisible === true) {
          eventPayload.preventDefault();
          scope.view.flxVerifyInfo.isVisible = false;
          scope.view.flxVerifyInfoIcon.setActive(true);
        }
        else if (scope.view.flxInfo.isVisible === true) {
          eventPayload.preventDefault();
          scope.view.flxInfo.isVisible = false;
          scope.view.flxInfoClickable.setActive(true);
        }
        else if (scope.view.flxPayeeDetail5List.isVisible === true) {
          scope.view.flxPayeeDetail5List.isVisible = false;
          scope.view.flxPayeeDetail5Dropdown.setActive(true);
          scope.view.lblPayeeDetail5DropdownIcon.text = "O";
        }
        else if (scope.view.flxPurposeCodeList.isVisible === true) {
          scope.view.flxPurposeCodeList.isVisible = false;
          scope.view.flxPurposeCodeDropdown.setActive(true);
          scope.view.lblPurposeCodeDropdownIcon.text = "O";
        }
        else if(eventObject.id === "flxBankClearingPopup") {
          eventObject.setVisibility(false);
          kony.application.getCurrentForm().remove(eventObject.parent);
          this.view.flxLookUp2.setActive(true);
      }
      else if(eventObject.id === "flxLookupPopup") {
        eventObject.setVisibility(false);
        kony.application.getCurrentForm().remove(eventObject.parent);
        this.view.flxLookUp.setActive(true);
        } else if (eventObject.id === "flxPaymentTypeInfoPopup") {
          eventPayload.preventDefault();
          eventObject.setVisibility(false);
          this.view.flxPaymentType4InfoIcon.setActive(true);
        }
      else if (eventObject.id === "flxNoToRecords") {
        eventObject.setVisibility(false);
        this.view.lblToDropdown.text = "O";
        this.view.flxToAccountSegment.setVisibility(false);
        this.view.tbxToAccount.setVisibility(false);
        this.view.tbxToAccount.accessibilityConfig = {
        a11yARIA: {
            "aria-autocomplete": "list",
            "aria-expanded": false,
            "role": "combobox",
            "aria-labelledby": "lblToKeyDummy",
            "aria-required": true,
            "aria-controls": "flxToAccountSegment"
        },
    };
    eventPayload.preventDefault();
    this.view.flxToTextBox.setActive(true);
    }
      }
      if (eventPayload.keyCode === 9) {
        if (eventPayload.shiftKey) {
          if (scope.view.flxVerifyInfo.isVisible === true) {
            eventPayload.preventDefault();
            scope.view.flxVerifyInfo.isVisible = false;
            scope.view.flxVerifyInfoIcon.setActive(true);
        } else if (scope.view.flxInfo.isVisible === true) {
          eventPayload.preventDefault();
          scope.view.flxInfo.isVisible = false;
          scope.view.flxInfoClickable.setActive(true);
        } else if (eventObject.id === "flxPayeeDetail5List") {
          scope.view.flxPayeeDetail5List.isVisible = false;
          scope.view.lblPayeeDetail5DropdownIcon.text = "O";
        } else if (eventObject.id === "flxPayeeDetail5Dropdown") {
          scope.view.flxPayeeDetail5List.isVisible = false;
          scope.view.lblPayeeDetail5DropdownIcon.text = "O";
        } else if (eventObject.id === "flxPurposeCodeList") {
          scope.view.flxPurposeCodeList.isVisible = false;
          scope.view.lblPurposeCodeDropdownIcon.text = "O";
        } else if (eventObject.id === "flxPurposeCodeDropdown") {
          scope.view.flxPurposeCodeList.isVisible = false;
          scope.view.lblPurposeCodeDropdownIcon.text = "O";
        }else if (eventObject.id === "flxPaymentTypeInfoClose") {
          eventPayload.preventDefault();
          scope.view.flxPaymentTypeInfoPopup.setVisibility(false);
          this.view.flxPaymentType4InfoIcon.setActive(true);
        }else if (eventObject.id === "flxNoToRecords") {
          eventObject.setVisibility(false);
          this.view.lblToDropdown.text = "O";
          this.view.flxToAccountSegment.setVisibility(false);
      this.view.tbxToAccount.setVisibility(false);
      this.view.tbxToAccount.accessibilityConfig = {
          a11yARIA: {
              "aria-autocomplete": "list",
              "aria-expanded": false,
              "role": "combobox",
              "aria-labelledby": "lblToKeyDummy",
              "aria-required": true,
              "aria-controls": "flxToAccountSegment"
          },
      };
      eventPayload.preventDefault();
      this.view.flxToTextBox.setActive(true);
          } else if (eventObject.id === "flxPaymentTypeInfoPopup") {
            eventPayload.preventDefault();
            eventObject.setVisibility(false);
            this.view.flxPaymentType4InfoIcon.setActive(true);
          }
      }
        else if (eventObject.id === "flxVerifyInfoCloseIcon") {
          eventPayload.preventDefault();
          scope.view.flxVerifyInfo.isVisible = false;
          scope.view.tbxAccountNumber.setActive(true);
        }
        else if (eventObject.id === "flxNoToRecords") {
          eventObject.setVisibility(false);
          this.view.lblToDropdown.text = "O";
          this.view.flxToAccountSegment.setVisibility(false);
      this.view.tbxToAccount.setVisibility(false);
      this.view.lblToDropdown.text = "O";
      this.view.tbxToAccount.accessibilityConfig = {
          a11yARIA: {
              "aria-autocomplete": "list",
              "aria-expanded": false,
              "role": "combobox",
              "aria-labelledby": "lblToKeyDummy",
              "aria-required": true,
              "aria-controls": "flxToAccountSegment"
          },
      };
      eventPayload.preventDefault();
      this.view.flxToTextBox.setActive(true);
      }else if (eventObject.id === "flxPaymentTypeInfoClose") {
        eventPayload.preventDefault();
        scope.view.flxPaymentTypeInfoPopup.setVisibility(false);
        this.view.flxPaymentType4InfoIcon.setActive(true);
    }
      }
  },
    /**
     * @api : validateInputDataAndCallAPI
     * validate the data & call validate transaction API
     */
    validateInputDataAndCallAPI: function () {
      try {
        this.view.calStartDate.onSelection();
        this.view.calEndDate.onSelection();
      } catch (err) {
        var errorObj = {
          level: "ComponentController",
          method: "validateInputDataAndCallAPI",
          error: err,
        };
        this.onError(errorObj);
      }
      try {

        //setting payee Verfication details below
        var isPayeeChecked = "";
        if(this.view.flxPayeeVerify.isVisible){
          isPayeeChecked = this.view.lblVerifyCheckbox.skin === this.CHECKBOX_SELECTED_SKIN || this.view.lblVerifyCheckbox.skin === this.CHECKBOX_SELECTED_DISABLED_SKIN ? "true" : "false";
          if(this.view.lblPayeeTypeOption1.text === "M" && this.view["lblVerifiedPayee"].isVisible === true && this.view.lblVerifyCheckbox.skin === this.CHECKBOX_UNSELECTED_SKIN) {
            isPayeeChecked ="";
          }
          if( this.view.lblVerifyCheckbox.skin ===this.CHECKBOX_GREY_SKIN)
          isPayeeChecked ="";
		}else{          
          isPayeeChecked = "";
        }
       
        this.businessController.storeInCollection({ "verifyPayee": isPayeeChecked });

        var paymentMethod = this.collectionObj.Collection["Transaction"]["paymentMethod"];
        var serviceLevelProprietary = this.collectionObj.Collection["Transaction"]["serviceLevelProprietary"];
        var collectionObj = UnifiedTransferStore.getState();
        var transactionObj = collectionObj.Collection["Transaction"];
        this.getIdentificationAndRemittanceData();
        this.getExtendedPartyDetailsData();
        if (transactionObj["frequencyType"] !== "Once" && transactionObj["formattedEndOnDate"] !== "Until I cancel") {
          if (!this.view.calStartDate.formattedDate || !this.view.calEndDate.formattedDate) {
            this.dateValidate();
            return;
          }
        } else {
          if (!this.view.calStartDate.formattedDate) {
            this.dateValidate();
            return;
          }
        }
        if (this.context.transferType === "International Transfer" && transactionObj.payeeType === "New Payee") {
          
        }
        if (
          (this.context.transferType === "Domestic Transfer" && serviceLevelProprietary !== "SEPA" && paymentMethod !== "Instant") ||
          this.context.transferType === "Pay a Person"
        ) {
          this.businessController.validateCallSuccess();
        } else {
          this.businessController.invokeCustomVerbforValidateTransaction(this.context.transferType);
        }
      } catch (err) {
        var errorObj = {
          level: "ComponentController",
          method: "validateInputDataAndCallAPI",
          error: err,
        };
        this.onError(errorObj);
      }
    },
    dateValidate: function () {
      var scope = this;
      this.view.rtxErrorMessage.text = kony.i18n.getLocalizedString("i18n.payments.selectValidDate");
      this.view.flxErrorMessage.setVisibility(true);
      scope.disableButton(scope.view.btn2);
    },
    /**
     * @api : prefillComponentData
     * prefill the component for Repeat transaction flow
     * @return : NA
     */
    prefillComponentData: function () {
      try {
        var scope = this;
        var transObj = scope.context.transactionObject;
        scope.view.tbxAmount.text = scope.businessController.getFormattedAmount(transObj.amount);
        if (scope.context.transferType === "Same Bank") {
          scope.view.lblSelectedCurrencySymbol.text = scope.businessController.getCurrencySymbol(transObj["transactionCurrency"]);
          scope.view.lblSelectedTransferCurrency.text = scope.view.lblSelectedCurrencySymbol.text + " " + transObj["transactionCurrency"];
        }
        scope.view.tbxIntermediaryBic.text = transObj["intermediaryBicCode"] || "";
        scope.view.tbxE2EReference.text = transObj["endToEndReference"] || "";
        var freqData = scope.view.segFrequencyList.data, isFrequencyAvailable = false;
        for (let i = 0; i < freqData.length; i++) {
          if (freqData[i].key === transObj["frequencyType"]) {
            scope.view.segFrequencyList.selectedRowIndex = [0, i];
            isFrequencyAvailable = true;
            break;
          }
        }
        var currData = scope.view.segPurposeCodeList.data;
        for (let i = 0; i < currData.length; i++) {
          if (currData[i].key === transObj["purposeCode"]) {
            scope.view.segPurposeCodeList.selectedRowIndex = [0, i];
            scope.onPurposeCodeSelection();
          }
        }
        this.view.tbxPayeeDetail3.text = transObj["clearingCode"] || "";
        var currData = scope.view.segTransferCurrencyList.data, isCurrencyAvailable = false, paymentMethodIdx = "";
        for (let i = 0; i < currData.length; i++) {
          if (currData[i].key === transObj["transactionCurrency"]) {
            scope.view.segTransferCurrencyList.selectedRowIndex = [0, i];
            isCurrencyAvailable = true;
            if (scope.context.transferType === "Domestic Transfer" && !scope.isEmptyNullOrUndefined(transObj["paymentType"])) {
              let paymentMethod = scope.dataMapping["paymentMethods"][currData[i].key];
              for (let j = 1; j <= paymentMethod.length; j++) {
                var paymentType = transObj["paymentType"];
                if (paymentType === "INSTPAY" || paymentType === "Instant") paymentType = "Instant"
                if (paymentMethod[j - 1] === paymentType) {
                  paymentMethodIdx = j;
                  break;
                }
              }
            } else {
              break;
            }
          }
        }
        var feesPaidByIdx = transObj["chargeBearer"] ? (transObj["chargeBearer"] === "OUR" ? 1 : transObj["chargeBearer"] === "BEN" ? 2 : 3) : "";
        if (isFrequencyAvailable) scope.onFrequencySelection();
        if (scope.context.transferFlow === "Edit") {
          scope.view.txtNotes.text = transObj.transactionsNotes || '';
          const transferDurationKey = transObj["frequencyEndDate"] ? "ON_SPECIFIC_DATE" : "UNTIL_I_CANCEL";
          const transferDurationData = scope.view.segTransferDurationList.data;
          for (let i = 0; i < transferDurationData.length; i++) {
            if (transferDurationData[i].key === transferDurationKey) {
              scope.view.segTransferDurationList.selectedRowIndex = [0, i];
            }
          }
          const frequencyStartDate = new Date(transObj.frequencyStartDate);
          this.view.calStartDate.dateComponents = [frequencyStartDate.getDate(), frequencyStartDate.getMonth() + 1, frequencyStartDate.getFullYear()];
          if (transObj.frequencyEndDate) {
            const frequencyEndDate = new Date(transObj.frequencyEndDate);
            this.view.calEndDate.dateComponents = [frequencyEndDate.getDate(), frequencyEndDate.getMonth() + 1, frequencyEndDate.getFullYear()];
          }
          scope.onTransferDurationSelection();
        }
        if (scope.context.transferType !== "Same Bank" && isCurrencyAvailable) scope.onCurrencySelection();
        if (scope.view.flxFeesPaidByField.isVisible && feesPaidByIdx !== "") scope.onFeesPaidBySelect(feesPaidByIdx);
        if (scope.view.flxPaymentMethodField.isVisible && paymentMethodIdx !== "") scope.onPaymentMethodSelect(paymentMethodIdx);
        let dataToBeStored = {
          "tbxAmount": scope.view.tbxAmount.text,
          "transactionCurrency": scope.view.lblSelectedTransferCurrency.text !== "" ? transObj["transactionCurrency"] : "",
          "tbxIntermediaryBic": scope.view.tbxIntermediaryBic.text,
          "tbxE2EReference": scope.view.tbxE2EReference.text
        };
        if (scope.context.transferFlow === "Edit") {
          let dateFormatted = scope.getLocaleBasedDateString(scope.view.calStartDate, true);
          var startDate = scope.businessController.getDateObjectFromCalendarString(dateFormatted, "YYYY-MM-DD");
          dataToBeStored = Object.assign(dataToBeStored, {
            "transactionId": transObj.transactionId,
            "scheduledDate": startDate.toISOString(),
            "frequencyStartDate": startDate.toISOString(),
            "formattedSendOnDate": scope.view.calStartDate.formattedDate,
            "localeBasedSendOnDate": scope.getLocaleBasedDateString(scope.view.calStartDate),
            "txtNotes": scope.view.txtNotes.text
          });
        }
        if (this.context.transferFlow === "Edit" || this.context.transferFlow === "EditModify") {
          this.view.flxFromAccountField.setEnabled(false);
          this.view.flxFromTextBox.skin = "ICSknFlxDisabled";

          this.view.flxToAccountField.setEnabled(false);
          this.view.lblPayeeTypeOption1.skin = this.disabledRadioSkin;
          this.view.lblPayeeTypeOption2.skin = this.disabledRadioSkin;
          this.view.flxToTextBox.skin = "ICSknFlxDisabled";
          this.view.tbxToAccount.skin = "sknTbxDisabled";

          this.view.flxAccountNumberField.setEnabled(false);
          this.view.tbxAccountNumber.skin = "ICSknTbxDisabledSSPreg42424215px";
          this.view.tbxReEnterAccountNumber.skin = "ICSknTbxDisabledSSPreg42424215px";

          this.view.flxPayeeField.setEnabled(false);
          for (i = 1; i <= 4; i++) {
            this.view["tbxPayeeDetail" + i].skin = "ICSknTbxDisabledSSPreg42424215px";
          }

          this.view.flxTransferCurrency.setEnabled(false);
          this.view.flxTransferCurrencyDropdown.skin = "ICSknFlxDisabled";

          this.view.flxFXRateField.setEnabled(false);
          this.view.tbxFXRate.skin = "ICSknTbxDisabledSSPreg42424215px";

          this.view.flxPaymentMethodField.setEnabled(false);
          this.view.lblPaymentMethodOption1.skin = this.disabledRadioSkin;
          this.view.lblPaymentMethodOption2.skin = this.disabledRadioSkin;
          this.view.lblPaymentMethodOption3.skin = this.disabledRadioSkin;
          this.view.lblPaymentMethodOption4.skin = this.disabledRadioSkin;
          
          
          this.view.flxFrequencyField.setEnabled(false);
          this.view.flxFrequencyDropdown.skin = "ICSknFlxDisabled";
          this.view.flxTransferDurationDropdown.skin = "ICSknFlxDisabled";

          this.view.flxStartDate.setEnabled(false);
          this.view.flxCalStartDate.skin = "ICSknFlxDisabled";
          
          this.view.flxRecurrences.setEnabled(false);
          this.view.tbxRecurrences.skin = "ICSknTbxDisabledSSPreg42424215px";

          this.view.flxFeesPaidByField.setEnabled(false);
          this.view.lblFeesPaidByOption1.skin = this.disabledRadioSkin;
          this.view.lblFeesPaidByOption2.skin = this.disabledRadioSkin;
          this.view.lblFeesPaidByOption3.skin = this.disabledRadioSkin;
          

          this.view.flxIntermediaryBicAndE2ERefField.setEnabled(false);
          this.view.tbxIntermediaryBic.skin = "ICSknTbxDisabledSSPreg42424215px";
          this.view.tbxE2EReference.skin = "ICSknTbxDisabledSSPreg42424215px";

          this.view.flxPayeeAddressField.setEnabled(false);
          this.view.flxPayeeAddressDetailIcon.skin = "ICSknFlxDisabled";
          for (i = 1; i <= 11; i++) {
            if (i === 6 || i === 7) continue;
            this.view["tbxAddressField" + i].skin = "ICSknTbxDisabledSSPreg42424215px";
          }
          this.view.lbxAddressField6.skin = "ICSknTbxDisabledSSPreg42424215px";
          this.view.lbxAddressField7.skin = "ICSknLbxSSP42424215PxBordere3e3e3Disabled";
          
          this.view.flxDocumentField.setEnabled(false);
          this.view.flxAttachDocumentsIcon.skin = "ICSknFlxDisabled";
        }
        scope.businessController.storeInCollection(dataToBeStored);
      } catch (err) {
        var errorObj = {
          "level": "ComponentController",
          "method": "prefillComponentData",
          "error": err
        };
        scope.onError(errorObj);
      }
    },
    /**
     * @api : prefillAccountFields
     * prefill the account fields for Repeat transaction flow
     * @return : NA
     */
    prefillAccountFields: function (fieldType) {
      var scope = this;
      this.view.flxPayeeType.setVisibility(true);
      try {
        var transObj = scope.context.transactionObject;
        if(scope.context.loanContext === "Loan Due") {
          transObj = scope.context.accounts;
          transObj["transactionType"] = "InternalTransfer";
          transObj["toAccountNumber"] = scope.context.accounts.account_id;
          this.view.flxPayeeType.setVisibility(false);
         }
        if (fieldType === "From") {
          var segData = scope.view.segFromAccounts.data, isFromAccountAvailable = false;
          var fromAccountNumber = transObj.fromAccountNumber;
          if (!scope.isEmptyNullOrUndefined(scope.groupIdentifier)) {
            for (let i = 0; i < segData.length; i++) {
              var sectionRow = segData[i][1];
              for (let j = 0; j < sectionRow.length; j++) {
                if (sectionRow[j].accountID === fromAccountNumber) {
                  scope.view.segFromAccounts.selectedRowIndex = [i, j];
                  isFromAccountAvailable = true;
                  if (scope.context.transferFlow === 'Edit') scope.view.flxFromTextBox.setEnabled(false);
                  break;
                }
              }
            }
          } else {
            for (let i = 0; i < segData.length; i++) {
              if (segData[i].accountID === fromAccountNumber) {
                scope.view.segFromAccounts.selectedRowIndex = [0, i];
                isFromAccountAvailable = true;
                if (scope.context.transferFlow === 'Edit') scope.view.flxFromTextBox.setEnabled(false);
                break;
              }
            }
          }
          if (isFromAccountAvailable) scope.onFromAccountSelection();
        } else if (fieldType === "To") {
          var segData = scope.view.segToAccounts.data, isToAccountAvailable = false;
          var toAccountNumber = transObj["transactionType"] === "P2P" ? transObj.personId : transObj.toAccountNumber;
          if (!scope.isEmptyNullOrUndefined(scope.groupIdentifier)) {
            for (let i = 0; i < segData.length; i++) {
              var sectionRow = segData[i][1];
              for (let j = 0; j < sectionRow.length; j++) {
                if ((transObj["transactionType"] === "ExternalTransfer" && sectionRow[j].accountNumber === toAccountNumber) || (transObj["transactionType"] === "InternalTransfer" && sectionRow[j].accountID === toAccountNumber) || (transObj["transactionType"] === "P2P" && sectionRow[j].PayPersonId === toAccountNumber)) {
                  scope.view.segToAccounts.selectedRowIndex = [i, j];
                  isToAccountAvailable = true;
                  scope.view.flxToTextBox.setEnabled(false);
                  break;
                }
              }
            }
          } else {
            for (let i = 0; i < segData.length; i++) {
              if ((transObj["transactionType"] === "ExternalTransfer" && segData[j].accountNumber === toAccountNumber) || (transObj["transactionType"] === "InternalTransfer" && segData[j].accountID === toAccountNumber) || (transObj["transactionType"] === "P2P" && sectionRow[j].PayPersonId === toAccountNumber)) {
                scope.view.segToAccounts.selectedRowIndex = [0, i];
                isToAccountAvailable = true;
                scope.view.flxToTextBox.setEnabled(false);
                break;
              }
            }
          }
          if (isToAccountAvailable) {
            scope.onToAccountSelection();
          } else if(toAccountNumber !== null && (scope.context.transferFlow === "Repeat" || scope.context.transferFlow === "Edit")){
              isToAccountAvailable = true;
              scope.setDeletedBeneDataToToAccount();
          }
        }
      } catch (err) {
        var errorObj = {
          "level": "ComponentController",
          "method": "prefillAccountFields",
          "error": err
        };
        scope.onError(errorObj);
      }
    },

    setDeletedBeneDataToToAccount: function(){
      kony.print("setting data of deleted bene");
      var scope = this;
      try {
        var transObj = scope.context.transactionObject;
        var toAccountNumber = transObj["transactionType"] === "P2P" ? transObj.personId : transObj.toAccountNumber;
        var selectedRecord = {
          lblRecordField1 : {
            text: transObj.toAccountName+"...."+toAccountNumber.substring(toAccountNumber.length-4),
          },
          lblRecordField2 : {
            text: ""
          },
          isExternalAccount : true,
          isInternationalAccount : transObj.serviceName === "INTERNATIONAL_ACCOUNT_FUND_TRANSFER_CREATE" ? true : false,
          isSameBankAccount : transObj.serviceName === "INTRA_BANK_FUND_TRANSFER_CREATE" ? false : true,
          accountType: "External",
          swiftCode:  transObj.swiftCode || transObj.beneficiaryBIC,
          bankName: "",
          phone: "",
          email: "",
          accountNumber: transObj.toAccountNumber,
          beneficiaryName: transObj.toAccountName || transObj.beneficaryName || transObj.beneficiaryName,
          clearingCode: transObj.clearingCode || "",
          clearingIdentifierCode: transObj.clearingIdentifierCode || "",
          isVerified: "true",
          nickName: "",
          IBAN:transObj.toAccountNumber,
          phoneNumber:"",
          Id:"",
          addressLine1: "",
          addressLine2: "",
          country: "",
          city: "",
          zipcode: "",
          payeeStatus: "Active",
          beneficiaryNameFormatted: transObj.toAccountName+"...."+toAccountNumber.substring(toAccountNumber.length-4),
          GroupField: "default",
        };
        scope.businessController.storeInCollection({
          "payeeBankStreet": transObj.streetName || "",
          "payeeBankTown": transObj.townName || "",
          "payeeBankCountry": transObj.countryName || ""
        })
        scope.view["flxClearToText"].setVisibility(false);
        scope.view["tbxToAccount"].setVisibility(false);
        scope.view["lblToRecordField1"].setVisibility(true);
        scope.view["lblToRecordField2"].setVisibility(false);
        scope.view["flxBankName"].setVisibility(true);
        scope.view["tbxToAccount"].text = selectedRecord.lblRecordField1.text || "";
        scope.view["lblToRecordField1"].text = selectedRecord.lblRecordField1.text || "";
        scope.view["lblToRecordField2"].text = selectedRecord.lblRecordField2.text || "";
        scope.setBankName(selectedRecord);
		 if(undefined !== selectedRecord.payeeVerification && "Success" === selectedRecord.payeeVerification){
          scope.view["lblVerifiedPayee"].setVisibility(true);
          scope.view["lblToRecordField2"].right = "50px";  
        }else{
          scope.view["lblVerifiedPayee"].setVisibility(false);
          scope.view["lblToRecordField2"].right = "30px"; 
        }
        if (scope.view.flxToAccountSegment.isVisible === true) {
          scope.view.flxToTextBox.accessibilityConfig = {
            a11yARIA: {
              tabindex: 0,
              "role":"combobox",
            "aria-expanded": "false",
            "aria-labelledby": "lblToKeyDummy"
            },
          };
        }
        scope.view.flxToAccountSegment.setVisibility(false);
        scope.businessController.storeSelectedAccountDataInCollection(selectedRecord, "To");
        if (selectedRecord.isExternalAccount === true) {
          scope.setPayeeDetailFields(selectedRecord);
          if (scope.context.transferType !== "Pay a Person") {
            // skipping the below call as we won't get address details
            // scope.setPayeeAddressDetailsFields(selectedRecord);
          } else {
            scope.view.flxPayeeAddressField.setVisibility(false);
          }
        }
        if (scope.context.transferFlow !== "Edit") {
          this.resetFrequencyFieldVisibility();
          if (scope.context.transferType === "Same Bank") {
            if (selectedRecord.accountType == "CreditCard" || selectedRecord.accountType == "Loan") {
              // this.view.tbxAmount.text = "";
              // this.setCreditCardOrLoanView(selectedRecord);
              // this.onPaymentAmountTypeSelect(1);
            } else {
              this.view.flxPaymentAmountTypeField.setVisibility(false);
              this.view.flxAmountField.setVisibility(true);
              this.view.flxFrequencyField.setVisibility(true);
              this.view.flxEndDate.setVisibility(false);
              this.view.flxRecurrences.setVisibility(false);
              this.view.flxDueDate.setVisibility(false);
            }
            if (scope.context.transferFlow !== "Repeat") {
              scope.businessController.storeInCollection({
                frequencyType: "Once",
                frequencyEndDate: "",
                formattedEndOnDate: "",
                localeBasedEndOnDate: "",
                tbxRecurrences: "",
              });
            }
            if (selectedRecord.accountType === "Savings" || selectedRecord.accountType === "Checking") {
              // scope.view.segFromAccounts.removeAll();
              // scope.businessController.filterAccountRecordsOnSelection(selectedRecord, scope.context.transferType, "To");
            }
          }
          if (scope.ToSearchApplied) {
            // scope.view["segToAccounts"].removeAll();
            // scope.view["segToAccounts"].setData(scope["groupedToRecords"]);
          }
          if (scope.context.transferType === "Same Bank") {
            if (selectedRecord.accountType === "External") {
              scope.businessController.invokeCustomVerbforGetBeneficiaryCurrency();
            } else {
              scope.setTransferCurrencyFieldFromAccounts(true);
            }
          }
          if (!scope.isEmptyNullOrUndefined(selectedRecord.swiftCode)) {
            scope.businessController.invokeCustomVerbforValidateSwiftCode();
          }
        }
        scope.view.flxToTextBox.setActive(true);
      } catch (err) {
        var errorObj = {
          level: "ComponentController",
          method: "setDeletedBeneDataToToAccount",
          error: err,
        };
        scope.onError(errorObj);
      }
    },

    /**
     * @api : resetComponentData
     * resets the component data just after it is trigerred
     * @return : NA
     */
    resetComponentData: function () {
      var scope = this;
      try {
        scope.view.segFromAccounts.removeAll();
        scope.view.segToAccounts.removeAll();
        scope.view.segFrequencyList.removeAll();
        scope.view.segTransferCurrencyList.removeAll();
        scope.view.segTransferDurationList.removeAll();
        scope.view.segDocumentList.removeAll();
        scope.documentCount = 0;
        scope.filesToBeUploaded = [];
        scope.uploadedAttachments = [];
        scope.base64Content = [];
        scope.attachments = [];
        scope.FromRecords = [];
        scope.groupedFromRecords = [];
        scope.ToRecords = [];
        scope.groupedToRecords = [];
        scope.FromSearchApplied = false;
        scope.ToSearchApplied = false;
        scope.isNewAccountNumberValid = true;
        scope.isSwiftValid = true;
        scope.serviceCurrency = "";
        scope.bankDateObj = {};
        scope.view.tbxFromAccount.text = "";
        scope.view.tbxToAccount.text = "";
        scope.view.tbxAmount.text = "";
        scope.view.tbxIntermediaryBic.text = "";
        scope.view.tbxE2EReference.text = "";
        scope.view.txtNotes.text = "";
        scope.view.lblNotesLength.text = "0/140";
        scope.view.lblFromRecordField1.text = "";
        scope.view.lblFromRecordField2.text = "";
        scope.view.lblToRecordField1.text = "";
        scope.view.lblToRecordField2.text = "";
        scope.view.lblSelectedCurrencySymbol.text = "";
        scope.view.tbxFromAccount.text = "";
        scope.view.tbxToAccount.text = "";
        scope.view.tbxPayeeBicInput.text = "";
        scope.view.tbxLEIInput.text = "";
        scope.view.lblFromRecordField1.setVisibility(false);
        scope.view.lblFromRecordField2.setVisibility(false);
        scope.view.flxAvailableBalance.setVisibility(false);
        scope.view.lblToRecordField1.setVisibility(false);
        scope.view.lblToRecordField2.setVisibility(false);
        scope.view.flxBankName.setVisibility(false);
		scope.view.lblVerifiedPayee.setVisibility(false);											
        scope.view.tbxFromAccount.setVisibility(true);
        scope.view.tbxFromAccount.accessibilityConfig = {
          a11yARIA: {
              "aria-autocomplete": "list",
              "aria-expanded": true,
              "role": "combobox",
              "aria-labelledby": "lblFromKeyDummy",
              "aria-required": true,
              "aria-controls": "flxFromAccountSegment"
          },
      };
        scope.view.tbxToAccount.setVisibility(true);
        scope.view.tbxToAccount.accessibilityConfig = {
          a11yARIA: {
              "aria-autocomplete": "list",
              "aria-expanded": true,
              "role": "combobox",
              "aria-labelledby": "lblToKeyDummy",
              "aria-required": true,
              "aria-controls": "flxToAccountSegment"
          },
      };
        scope.view.flxFromTextBox.setEnabled(true);
        scope.view.flxToTextBox.setEnabled(true);
        scope.view.flxTransferDuration.setVisibility(false);
        scope.view.flxEndDate.setVisibility(false);
        scope.view.flxRecurrences.setVisibility(false);
        scope.view.flxDueDate.setVisibility(false);
        scope.view.flxDocumentList.setVisibility(false);
        scope.view.flxAttachDocumentError.setVisibility(false);
        scope.view.flxLookups.setVisibility(false);
        scope.view.flxPayeeAddress.setVisibility(false);
        scope.view.lblChevron.text = "O";
      //scope.view.imgPayeeAddressDetailIcon.src = "minus_blue.png";
      } catch (err) {
        var errorObj = {
          "level": "ComponentController",
          "method": "resetComponentData",
          "error": err
        };
        scope.onError(errorObj);
      }
    },
    /**
     * @api : showOrHideAccountSection
     * toggle the account section rows visibility
     * @return : NA
     */
     showOrHideAccountSection: function (fieldType) {
        var scope = this;
            var sectionIndex = scope.view["seg" + fieldType + "Accounts"].selectedRowIndex[0];
            var segData = scope.view["seg" + fieldType + "Accounts"].data;
            var isRowVisible = true;
            if (segData[sectionIndex][0].lblDropdownIcon["text"] === "P") {
                segData[sectionIndex][0].flxDropdownIcon.accessibilityConfig = {
                  a11yLabel:segData[sectionIndex][0].lblRecordType.text,
                    a11yARIA: {
                        "aria-expanded": false,
                        "role": "button",
                        tabindex:0
                    },
                }
                segData[sectionIndex][0].lblDropdownIcon["text"] = "O";
                isRowVisible = false;
            } else {
                segData[sectionIndex][0].flxDropdownIcon.accessibilityConfig = {
                  a11yLabel:segData[sectionIndex][0].lblRecordType.text,
                    a11yARIA: {
                        "aria-expanded": true,
                        "role": "button",
                        tabindex:0
                    },
                }
                segData[sectionIndex][0].lblDropdownIcon["text"] = "P";
                isRowVisible = true;
            }
            var rowFlex = kony.application.getCurrentBreakpoint() === 640 ? "flxAccountsDropdownListMobile" : "flxAccountsDropdownList"; 
            for (var i = 0; i < segData[sectionIndex][1].length; i++) {
                var rowDataTobeUpdated =  JSON.parse(JSON.stringify(segData[sectionIndex][1][i][rowFlex]));
                rowDataTobeUpdated = {
                    "height": isRowVisible ? "60dp" : "0dp",
                    "isVisible":isRowVisible 
                };
                //scope.view["seg" + fieldType + "Accounts"].setDataAt(rowDataTobeUpdated, i, sectionIndex);
                this.updateKeyAt(rowFlex, rowDataTobeUpdated, i, sectionIndex ,fieldType);
              }
            scope.view["seg" + fieldType + "Accounts"].setSectionAt(segData[sectionIndex], sectionIndex);
            scope.setAccountsDropdownHeight(fieldType);
            if(fieldType=="To")
            {
            scope.view.segToAccounts.setActive(-1, sectionIndex, "flxAccountsDropdownHeader.flxRecordType.flxDropdownIcon");
            this.updateTouchEndSubscriber("flxToAccountSegment",{"shouldBeVisible":true})
            }
            else
            {
            scope.view.segFromAccounts.setActive(-1, sectionIndex, "flxAccountsDropdownHeader.flxRecordType.flxDropdownIcon");
            this.updateTouchEndSubscriber("flxFromAccountSegment",{"shouldBeVisible":true})
            }
      },
      
   /**
    * @function : updateKeyAt
    * @description : Updates row level widget in segSelectAccounts
    */
   updateKeyAt: function(widgetName, value, row, section, fieldType) {
     var scope = this;
     var data = scope.view["seg" + fieldType + "Accounts"].data;
     var rowDataTobeUpdated = JSON.parse(JSON.stringify(data[section][1][row]));
     rowDataTobeUpdated[widgetName] = value;
     scope.view["seg" + fieldType + "Accounts"].setDataAt(rowDataTobeUpdated, row, section);
   },
   
   /**
    * @function : collapseAllSectionsExceptFirst
    * @description : Collapses all sections except first in From and To segment
    */
   collapseAllSectionsExceptFirst: function (fieldType) {
    var segData = this.view["seg" + fieldType + "Accounts"].data;
    var rowFlex = kony.application.getCurrentBreakpoint() === 640 ? "flxAccountsDropdownListMobile" : "flxAccountsDropdownList";
    for (var i = 0; i < segData.length; i++) {
      if (i != 0) {
        segData[i][0].lblDropdownIcon["text"] = "O";
        for (var j = 0; j < segData[i][1].length; j++) {
          var rowDataTobeUpdated = JSON.parse(JSON.stringify(segData[i][1][j][rowFlex]));
          rowDataTobeUpdated = {
            "height": "0dp",
            "isVisible": false
          };
          this.updateKeyAt(rowFlex, rowDataTobeUpdated, j, i, fieldType);
  
        }
      }
    }
    this.setAccountsDropdownHeight(fieldType);
  },

   /**
    * @function : setBankName
    * @description : Invoked to set the bank name Once the account is selected from "To" field
    */
    setBankName: function(selectedRecord) {
      selectedRecord = !kony.sdk.isNullOrUndefined(selectedRecord) ? selectedRecord : this.view["segToAccounts"].selectedRowItems[0];
      if (this.context.transferType === "Same Bank") {
        if (selectedRecord && selectedRecord.isSameBankAccount && selectedRecord.payeeStatus) {
          this.view["lblBankNameValue"].text = this.getTruncatedBankName(kony.i18n.getLocalizedString("i18n.UnifiedTransfer.BankName"));
          this.view["lblBankNameKey"].setVisibility(false);
          this.view["lblBankNameValue"].left = "0dp";
          this.view["flxBankName"].setVisibility(true);
        } else {
          this.view["lblBankNameKey"].setVisibility(true);
          this.view["lblBankNameValue"].left = "4dp";
          if(this.isLargeAccounts() && selectedRecord && selectedRecord.accountID && selectedRecord.accountType !== "CreditCard") {
            this.getLatestBalance(selectedRecord.accountID, this.view["lblBankNameValue"], this.view["flxBankName"]);
          } else {
            this.view["lblBankNameValue"].text = selectedRecord.lblRecordField2.text || "";
            this.view["flxBankName"].setVisibility(true);
          }
        }
      } else if (this.context.transferType === "Domestic Transfer" || this.context.transferType === "International Transfer") {
        this.setBankNameForDomesticOrInternational(selectedRecord);
      } else if (this.context.transferType === "Pay a Person") {
        this.view["flxBankName"].setVisibility(false);
      }
    },
    
   /**
    * @function : setBankNameForDomesticOrInternational
    * @description : Invoked to set the bank name Once the account is selected from "To" field If the flow is domestic or international
    * @param {Object} selectedRecord the record selected by user
    * @private
    */
    setBankNameForDomesticOrInternational: function(selectedRecord) {
      let bankDetails = this.collectionObj.Collection["BankDetails"];
      let bankName = "";
      if(typeof selectedRecord  === "object" && selectedRecord.hasOwnProperty("bankName")) {
        bankName = this.getTruncatedBankName(selectedRecord.bankName); 
      } else if((typeof bankDetails === "object" && bankDetails.hasOwnProperty("bankName"))) {
        bankName = this.getTruncatedBankName(bankDetails.bankName); 
      }
      this.view["lblBankNameValue"].text = bankName;
      this.view["lblBankNameKey"].setVisibility(false);
      this.view["lblBankNameValue"].left = "0dp";
      this.view["flxBankName"].setVisibility(true);
    },

    /**
     * @api : showLookupPopup
     * displays lookup popup to fetch bic from bank details
     * @return : NA
     */
    showLookupPopup: function () {
      var scope = this;
      try {
        var self = this;
        var form = kony.application.getCurrentForm();
        scope.view.segLookupRecords.contentOffset = { "x": "0%", "y": "0%" };
        scope.view.segLookupRecords.removeAll();
        this.businessController.storeInCollection({
          "txtBoxSearchField1": "",
          "txtBoxSearchField2": "",
          "txtBoxSearchField3": "",
          "txtBoxSearchField4": "",
        });
        var popupObj = scope.view.flxLookups.clone();
        popupObj.isVisible = true;
        popupObj.top = "0dp";
        popupObj.left = "0dp";
        popupObj.height = "100%";
        popupObj.zIndex = 1001;
        popupObj.accessibilityConfig = {
          a11yARIA:{
            "tabindex":-1,
            "role":"dialog"
          }
        };
        popupObj.btnLookupCloseIcon.accessibilityConfig = {
          a11yARIA:{
            "tabindex":0,
            "role":"button"
          },
          a11yLabel: "Close this pop-up"
        };
        popupObj.flxLookupPopup.onKeyPress = scope.onKeyPressCallback;
        popupObj.flxLookupPopup.flxLookupTitle.flxLookupClose.btnLookupCloseIcon.onClick = function(){
          popupObj.isVisible = false;
          form.remove(popupObj);
          self.view.flxLookUp.setActive(true);
        }
        popupObj.flxLookupPopup.flxSearchButton.btnSearch.onClick = () => {
          form.segLookupRecords.removeAll();
          scope.businessController.invokeCustomVerbforSearchSwiftCode();
        };
        form.add(popupObj);
        popupObj.lblLookupTitle.setActive(true);
        scope.view.forceLayout();
      } catch (err) {
        var errorObj = {
          "level": "ComponentController",
          "method": "showLookupPopup",
          "error": err
        };
        scope.onError(errorObj);
      }
    },
    /**
     * @api : showClearingCodeLookupPopup
     * displays lookup popup to fetch bic from bank details
     * @return : NA
     */
    showClearingCodeLookupPopup: function () {
      var scope = this;
      try {
        var self = this;
        var form = kony.application.getCurrentForm();
        scope.view.segBankClearingLookup.contentOffset = { "x": "0%", "y": "0%" };
        scope.view.segBankClearingLookup.removeAll();
        this.businessController.storeInCollection({
          "tbxBankClearingLookupSearch1": "",
          "tbxBankClearingLookupSearch2": "",
          "tbxBankClearingLookupSearch3": ""
        });
        var popupObj = scope.view.flxBankClearingLookup.clone();
        popupObj.isVisible = true;
        popupObj.top = "0dp";
        popupObj.left = "0dp";
        popupObj.height = "100%";
        popupObj.zIndex = 1001;
        popupObj.flxBankClearingPopup.top = "100px";
        popupObj.accessibilityConfig = {
          a11yARIA:{
            "tabindex":-1,
            "role":"dialog"
          }
        };
        popupObj.btnBankClearingLookupClose.accessibilityConfig = {
          a11yARIA:{
            "tabindex":0,
            "role":"button"
          },
          a11yLabel: "Close this pop-up"
        };
        popupObj.flxBankClearingPopup.onKeyPress = scope.onKeyPressCallback;
        popupObj.flxBankClearingPopup.flxBankClearingLookupTitle.flxBankClearingLookupClose.btnBankClearingLookupClose.onClick = function(){
          popupObj.isVisible = false;
          form.remove(popupObj);
          self.view.flxLookUp2.setActive(true);
        }
        popupObj.flxBankClearingPopup.flxBankClearingLookupSearchBtn.btnBankClearingLookupSearch.onClick = () => {
          scope.businessController.invokeCustomVerbforSearchBCC();
        };
        form.add(popupObj);
        popupObj.lblBankClearingLookupTitle.setActive(true);
        // this.setClearingCodeLookupData();
        scope.view.forceLayout();
      } catch (err) {
        var errorObj = {
          "level": "ComponentController",
          "method": "showClearingCodeLookupPopup",
          "error": err
        };
        scope.onError(errorObj);
      }
    },
    setClearingCodeLookupData: function () {
      this.collectionObj = UnifiedTransferStore.getState();
      var scope = this;
      var form = kony.application.getCurrentForm();
      form.flxBankClearingLookupSearchRes.setVisibility(true);
      if (form.segBankClearingLookup === undefined || form.segBankClearingLookup === null) {
        return;
      }
      try {
        if (kony.application.getCurrentBreakpoint() === 640) {
          form.segBankClearingLookup.rowTemplate = "flxMobClearingCodeLookup";
          form.flxBankClearingLookupMobHeader.setVisibility(true);
          form.flxBankClearingLookupHeader.setVisibility(false);
          form.segBankClearingLookup.widgetDataMap = {
            "lblLookupColumn1Value": "lblLookupColumn1Value",
            "lblLookupColumnValue2": "lblLookupColumnValue2",
            "lblLookupColumnValue3": "lblLookupColumnValue3",
            "lblColumn1": "lblColumn1",
            "lblColumn2": "lblColumn2",
            "flxLookupRow": "flxLookupRow"
          };
        } else {
          form.segBankClearingLookup.rowTemplate = "ResourcesMA/flxLookupRecordList";
          form.flxBankClearingLookupMobHeader.setVisibility(false);
          form.flxBankClearingLookupHeader.setVisibility(true);
          form.segBankClearingLookup.widgetDataMap = {
            "lblLookupColumn1Value": "lblLookupColumn1Value",
            "lblLookupColumnValue2": "lblLookupColumnValue2",
            "lblLookupColumnValue3": "lblLookupColumnValue3",
            "lblLookupCloumn1":"lblLookupCloumn1",
            "lblLookupColumn2":"lblLookupColumn2",
            "lblSelect": "lblSelect",
            "flxColumn3Value": "flxColumn3Value",
            "flxLookupRecordList": "flxLookupRecordList",
            "flxLookupRecordValues": "flxLookupRecordValues",
            "flxColumn1Value": "flxColumn1Value",
            "flxColumn2Value": "flxColumn2Value"
          };
        }
        var segData = this.getClearingCodeLookupSegData("segBankClearingLookup");
        for (var i = 0; i < segData.length; i++) {
          if (kony.application.getCurrentBreakpoint() === 640) {
            segData[i]["flxLookupRow"] = {
              "onClick": scope.setClearingCodeData.bind(scope.view.segBankClearingLookup.selectedRowItems)
          };
					}
          else{
          segData[i]["flxColumn3Value"] = {
            "onClick": scope.setClearingCodeData.bind(scope.view.segBankClearingLookup.selectedRowItems)
          };
        }
        }
        if (kony.application.getCurrentForm().segBankClearingLookup) {
          kony.application.getCurrentForm().segBankClearingLookup.setData(segData);
        }
      } catch (err) {
        var errorObj = {
          "level": "ComponentController",
          "method": "setClearingCodeLookupData",
          "error": err
        };
        scope.onError(errorObj);
      }
    },
    /**
     * @api : setClearingCodeData
     * Method to get selected data from lookup table once row cliked in look up table
     * @return : NA
     */
    setClearingCodeData: function (scope, args) {
      var form = kony.application.getCurrentForm();
      form.flxBankClearingLookup.isVisible = false;
      var selectedRowItem = form.segBankClearingLookup.data[args.rowIndex]
      var bankAddress = selectedRowItem.bankName?selectedRowItem.bankName:"";
      var clearingCode = selectedRowItem.clearingCode?selectedRowItem.clearingCode:"";
      this.view.tbxPayeeDetail2.text = bankAddress || "";
      // this.view.tbxPayeeDetail2.skin = "ICSknTbxDisabledSSPreg42424215px";
      this.view.tbxPayeeDetail3.text = clearingCode || "";
      this.businessController.storeInCollection({
        "tbxPayeeDetail2": this.view.tbxPayeeDetail2.text,
        "tbxPayeeDetail3": this.view.tbxPayeeDetail3.text
      });
      form.remove(form.flxBankClearingLookup);
    },
    getClearingCodeLookupSegData:function(){
      // let clearingCodesLookup = this.collectionObj.clearingCodesLookup;
      let clearingCodesLookup = [
        {
          clearingCode:"123456",
          bankName:"Bank of Moscow",
          addressLine1:"Lake Gardens",
          city:"Moscow",
          country:"Russia",
        },
        {
          clearingCode:"678912",
          bankName:"Bank of India",
          addressLine1:"Route 1",
          city:"Hyderabad",
          country:"India",
        },
        {
          clearingCode:"345678",
          bankName:"Bank of America",
          addressLine1:"High Hills",
          city:"New York",
          country:"USA",
        }
      ]
      var segData = [];
      if (clearingCodesLookup.length>0) {
        clearingCodesLookup.forEach(code=>{
          let rowData = {};
          rowData.clearingCode = code.clearingCode;
          rowData.bankName = code.bankName;
          rowData.city = code.city;
          rowData.country = code.country;
          rowData.lblLookupColumnValue1 = {
            "text": code.clearingCode
          };
          let address = code.bankName;
          if (code.addressLine1) {
            address = address+", "+code.addressLine1;
          }
          if (code.city) {
            address = address+", "+code.city;
          }
          if (code.country) {
            address = address+", "+code.country;
          }
          rowData.lblLookupColumnValue2 = {
            "text": address
          };
          rowData.lblLookupColumnValue3 = {
            "text": kony.i18n.getLocalizedString("i18n.UnifiedTransfer.selectCode")
          };
          rowData.flxColumn3Value= {
            "onClick": this.setClearingCodeData.bind(this,this.view.segBankClearingLookup.selectedRowItems)
          };
          rowData.lblLookupColumn2 = {
            "text": "Bank Name & Address" + " " + address,
          };
          rowData.lblLookupCloumn1 = {
            "text": "Clearing Code MCRBRUMM000"
          };
          rowData.lblSelect = {
            "text": "MCRBRUMM000 Select Code"
          };
          segData.push(rowData);
        })
      }
      return segData;
    },
    /**
      * @api : isEmptyNullOrUndefined
      * Verifies if the value is empty, null or undefined
      * data {any} - value to be verified
      * @return : {boolean} - validity of the value passed
      */
    isEmptyNullOrUndefined: function (data) {
      if (data === null || data === undefined || data === "") return true;
      if (typeof data === "object") {
        if (Array.isArray(data)) return data.length === 0;
        return Object.keys(data).length === 0;
      }
      return false;
    },
    /**
     * setTransferCurrencyFieldFromAccounts
     * @api : setTransferCurrencyFieldFromAccounts
     * sets transfer currency from accounts
     * @return : NA
     */
    setTransferCurrencyFieldFromAccounts: function (includeToAccounts) {
      var currencyList = {};
      var scope = this;
      var collectionObj = UnifiedTransferStore.getState();
      var transactionObj = collectionObj.Collection["Transaction"];
      var fromAccountCCY = scope.isEmptyNullOrUndefined(transactionObj["fromAccountCurrency"]) ? "" : transactionObj["fromAccountCurrency"];
      var toAccountCCY = scope.isEmptyNullOrUndefined(transactionObj["toAccountCurrency"]) ? "" : transactionObj["toAccountCurrency"];
      if (fromAccountCCY === "" && toAccountCCY === "") {
        return;
      }
      if (fromAccountCCY != toAccountCCY) {
        if (fromAccountCCY != "") {
          currencyList[fromAccountCCY] = fromAccountCCY;
        }
        if (toAccountCCY != "" && includeToAccounts) {
          currencyList[toAccountCCY] = toAccountCCY;
        }
        if ((!scope.isEmptyNullOrUndefined(scope.serviceCurrency)) && (fromAccountCCY != scope.serviceCurrency)) {
          currencyList[scope.serviceCurrency] = scope.serviceCurrency;
        }
      } else {
        if (fromAccountCCY != "") {
          currencyList[fromAccountCCY] = fromAccountCCY;
        }
      }
      scope.serviceCurrency = "";
      scope.setCurrencyDropdownValues(this.view.segTransferCurrencyList, currencyList);
    },
    /**
     * @api : showLoadingIndicator
     * show the loading indicator until data loaded in the segment
     * @return : NA
     */
    showLoadingIndicator: function (flag, fieldType) {
      var scope = this;
      scope.view["flxLoadingContainer" + fieldType].setVisibility(flag);
    },
    /**
     * @api : setTransferCurrencyFieldFromAccounts
     * sets the accounts dropdown height based on number of records
     * @return : NA
     */
    setAccountsDropdownHeight: function (fieldType) {
      var scope = this;
      var segData = scope.view["seg" + fieldType + "Accounts"].data;
      var totalHeight = 0;
      var isGroupedData = !scope.isEmptyNullOrUndefined(scope.groupIdentifier);
      var rowFlex = kony.application.getCurrentBreakpoint() === 640 ? "flxAccountsDropdownListMobile" : "flxAccountsDropdownList";
      for (var i = 0; i < segData.length; i++) {
        totalHeight += isGroupedData ? 40 : 0;
        if (segData[i][1][0][rowFlex].height !== "0dp") {
          totalHeight += segData[i][1].length * 60;
        }
      }
      var breakPoint = kony.application.getCurrentBreakpoint();
      if (breakPoint === 640) {
        scope.view["flx" + fieldType + "AccountSegment"].height = totalHeight >= 572 ? "572dp" : totalHeight + "dp";
      } else if (breakPoint === 1024) {
        scope.view["flx" + fieldType + "AccountSegment"].height = totalHeight >= 520 ? "520dp" : totalHeight + "dp";
      } else {
        scope.view["flx" + fieldType + "AccountSegment"].height = totalHeight >= 546 ? "546dp" : totalHeight + "dp";
      }
    },
    /**
    * @api : resetSwiftCodeFields
    * reset the swift code & bank detail fields when new account number is entered
    * @return : NA
    */
    resetSwiftCodeFields: function () {
      var scope = this;
      if (scope.view.tbxPayeeDetail1.text !== "") {
        scope.view.tbxPayeeDetail1.text = "";
        scope.view.tbxPayeeDetail2.text = "";
        scope.resetTextBoxSkin(scope.view.tbxPayeeDetail1);
        scope.resetTextBoxSkin(scope.view.tbxPayeeDetail2);
        scope.view.tbxPayeeDetail2.setEnabled(true);
        scope.businessController.storeInCollection({
          "tbxPayeeDetail1": "",
          "tbxPayeeDetail2": "",
        });
      }
    },

    /**
     * verifyCheckboxActions
     * check and uncheck
     */
    verifyCheckboxActions: function() {
      let isSelected = this.isChecked();
      this.view.lblVerifyCheckbox.text = isSelected ? this.CHECBOX_UNSELECTED : this.CHECBOX_SELECTED;
      this.view.lblVerifyCheckbox.skin = isSelected ?  this.CHECKBOX_UNSELECTED_SKIN : this.CHECKBOX_SELECTED_SKIN; 
      if(isSelected === false){
        this.view.flxVerifyCheckbox.accessibilityConfig = {
          a11yARIA: {
            role: "checkbox",
            "aria-labelledby":"lblVerifyPayeeTxt",
            "aria-checked": true,
          },
        };
      }
      else {
        this.view.flxVerifyCheckbox.accessibilityConfig = {
          a11yARIA: {
            role: "checkbox",
            "aria-labelledby":"lblVerifyPayeeTxt",
            "aria-checked": false,
          },
        }
      }
    },

    isChecked: function(){
      return this.view.lblVerifyCheckbox.text === this.CHECBOX_SELECTED;
    },
    selectVerifyPayeeForMandatoryCountryCode: function (countryCode) {
      this.view.flxPayeeNote.isVisible=false;
      if (countryCode != "") {
        const isCountryMandatory = this.mandatoryCountryCodesList.some(country => country === countryCode);
        if (isCountryMandatory) {
          if(this.payeeVerification === "optional" && this.view.lblVerifyCheckbox.text === this.CHECBOX_UNSELECTED && this.view.lblPayeeTypeOption1.text !== "M" &&  this.view.lblVerifiedPayee.isVisible ===false) {
            this.view.flxVerifyCheckbox.setEnabled(false);
            this.view.lblVerifyCheckbox.skin=this.CHECKBOX_SELECTED_DISABLED_SKIN;
            this.view.flxPayeeNote.isVisible=true;
          }
          this.view.lblVerifyCheckbox.text = this.CHECBOX_SELECTED;
          this.view.lblVerifyCheckbox.skin = this.CHECKBOX_SELECTED_SKIN;
          if(this.view.lblPayeeTypeOption1.text === "M" &&  this.view["lblVerifiedPayee"].isVisible ===true){
            this.view.flxVerifyCheckbox.setEnabled(true);
            this.view.flxVerifyCheckbox.accessibilityConfig = {
                  a11yARIA: {
                    role: "checkbox",
                    "aria-labelledby":"lblVerifyPayeeTxt",
                    "aria-checked": true,
                  },}
          }
          else{
          this.view.flxVerifyCheckbox.setEnabled(false);
          this.view.lblVerifyCheckbox.skin=this.CHECKBOX_SELECTED_DISABLED_SKIN;
          }
          this.view.flxPayeeNote.isVisible=false;
          this.payeeVerification="mandatory";
        }
        else{
          //this.view.lblVerifyCheckbox.skin = this.CHECKBOX_SELECTED_SKIN;
          this.view.flxVerifyCheckbox.setEnabled(true);
          this.view.flxVerifyCheckbox.accessibilityConfig = {
                  a11yARIA: {
                    role: "checkbox",
                    "aria-labelledby":"lblVerifyPayeeTxt",
                    "aria-checked": false,
                  },}
          this.payeeVerification="optional";
        }
      }
      else {
        //this.view.lblVerifyCheckbox.skin = this.CHECKBOX_SELECTED_SKIN;
        this.view.flxVerifyCheckbox.setEnabled(true);
        this.view.flxVerifyCheckbox.accessibilityConfig = {
                  a11yARIA: {
                    role: "checkbox",
                    "aria-labelledby":"lblVerifyPayeeTxt",
                    "aria-checked": false,
                  },}
        this.payeeVerification="optional";
      }
  },

  /**
   * @function : setDropdownLabel
   * @description : Invoked to set the label for From and To dropdown 
   */
  setDropdownLabel: function(fieldType) {
    if (this.view["flx"+ fieldType + "AccountSegment"].isVisible) {
      this.view["lbl" + fieldType +"Dropdown"].text = "P";
    } else {
      this.view["lbl" + fieldType +"Dropdown"].text = "O";
    }
   },

  /**
    * @function : getTruncatedCustomerNameAndId
    * @description : Invoked to get the truncated customer name and Id
    * @param {String} cusName The customer name
    * @param {String} cusId The customer Id
    * @returns {String} customerNameAndId The truncated customer name and Id
    * @private
    */ 
   getTruncatedCustomerNameAndId: function(cusName, cusId) {
    let breakpoint = kony.application.getCurrentBreakpoint();
    let customerNameAndId = cusName + " - " + cusId;
    if(breakpoint === 640) {
      customerNameAndId = customerNameAndId.length > 20 ? applicationManager.getPresentationUtility().formatText(cusName, 14, cusId, 4) : customerNameAndId;
    } else {
      customerNameAndId = customerNameAndId.length > 30 ? applicationManager.getPresentationUtility().formatText(cusName, 24, cusId, 4) : customerNameAndId;
    }
    return customerNameAndId;
   },

  /**
    * @function : getTruncatedHeaderText
    * @description : Invoked to get the truncated header display text
    * @param {String} displayText The header display text
    * @returns {String} headerDisplayText The truncated header display text
    * @private
    */ 
   getTruncatedHeaderText: function(displayText) {
    let breakpoint = kony.application.getCurrentBreakpoint();
    let headerDisplayText = displayText.includes("-") ? displayText.split("-") : displayText;
    if(breakpoint === 640) {
        headerDisplayText = displayText.length > 30 ? applicationManager.getPresentationUtility().formatText(headerDisplayText[0], 24, headerDisplayText[1], 4) : displayText ;
     } else {
        headerDisplayText = displayText.length > 50 ? applicationManager.getPresentationUtility().formatText(headerDisplayText[0], 44, headerDisplayText[1], 4) : displayText ;
    }
    return headerDisplayText;
   },

   /**
    * @function : getTruncatedBankName
    * @description : Invoked to get the truncated bank name
    * @param {String} bankName The bank name
    * @returns {String} bankName The truncated bank name
    * @private
    */
    getTruncatedBankName: function(bankName) {
      let breakpoint = kony.application.getCurrentBreakpoint();
      if (breakpoint === 640) {
        bankName =  bankName != "" && bankName.length > 30 ? bankName.slice(0, 30) + "..." : bankName;
      } else {
        bankName =  bankName != "" && bankName.length > 60 ? bankName.slice(0, 60) + "..." : bankName;
      }
      return bankName;
    },

   /**
    * @function : adjustAlignmentForFromFieldForMobileBreakpoint
    * @description : Invoked to adjust the alignment for From field if the breakpoint is mobile/640
    * @private
    */
    adjustAlignmentForFromFieldForMobileBreakpoint: function() {
      this.view.flxFromAccountField.height = "65dp";
      this.view.flxFromAccountTextBoxAndIcon.height = "40dp";
      this.view.flxFromAccountSegment.top = "0dp";
      this.view.flxNoFromRecords.top = "0dp";
    },

   /**
    * @function : adjustAlignmentForToFieldForMobileBreakpoint
    * @description : Invoked to adjust the alignment for To field if the breakpoint is mobile/640
    * @private
    */
    adjustAlignmentForToFieldForMobileBreakpoint: function() {
      this.view.flxToAccountTextBoxAndIcon.height = "40dp";
      this.view.flxToAccountField.height = "140dp";
      this.view.flxToAccountSegment.top = "0dp";
      this.view.flxNoToRecords.top = "0dp";
    },

   /**
    * @function : getLatestBalance
    * @description : Invoked to get the latest balance for the particular account id
    * @param {String} accountID the account Id
    * @param {String} labelWidget the lable widget path
    * @param {String} flxWidget the flex widget path
    * @private
    */
    getLatestBalance: function(accountID, labelWidget, flxWidget) {
      kony.application.showLoadingScreen();
      let scope = this;
      let params = {
        "Account_id" : accountID
      }
      var accountManager = applicationManager.getAccountManager();
      accountManager.getLatestBalancesWithParams(params, getLatestBalancesSuccessCallback, getLatestBalanceserrorCallback);

      function getLatestBalancesSuccessCallback(successResponse){
        if(successResponse && successResponse.hasOwnProperty("Accounts") && Array.isArray(successResponse.Accounts)) {
          let accounts = successResponse.Accounts[0];
          let balance = accounts.currentBalance ? accounts.currentBalance : "";
          let currencyCode = accounts.currencyCode ? accounts.currencyCode : "";  
          let formatManager = applicationManager.getFormatUtilManager();
          let formattedAmount = (currencyCode !== "") ? formatManager.formatAmountandAppendCurrencySymbol(balance, currencyCode) : formatManager.formatAmount(balance);
          labelWidget.text = formattedAmount;   
          flxWidget.setVisibility(true);      
        } else {
          labelWidget.text = "";
          flxWidget.setVisibility(false);
        }
        kony.application.dismissLoadingScreen();
       }

      function getLatestBalanceserrorCallback(errorResponse){
        labelWidget.text = "";
        flxWidget.setVisibility(false);
        kony.application.dismissLoadingScreen();
       } 
    },

   /**
    * @function : isLargeAccounts
    * @description : Invoked to check whether the account is more than the configured limit or not
    * @returns {Boolean} returns true if the account exceeds the configured limit
    * @private
    */
    isLargeAccounts : function() {
      let accountCount = this.collectionObj.Collection.accountCount ? this.collectionObj.Collection.accountCount : 0;
      let accountsCountConfig = applicationManager.getConfigurationManager().getConfigurationValue('accsCountCompactDashboard');
      if(accountCount > parseInt(accountsCountConfig)) {
         return true;
      } else {
        return false;
      }
    },
    /**
     * getIdentificationAndRemittanceData
     * method to fetch data from the payeeIdentification component
     * @return : NA
    */
    getIdentificationAndRemittanceData: function () {
      let payeeIdentificationData = this.view.PayeeIdentification.getData();
      let remittanceInfo = this.view.RemittanceInformation.getData();
      //Payee Identification data
      if(payeeIdentificationData.otherID !== "" || payeeIdentificationData.schemeCode !== "" || payeeIdentificationData.schemeProprietary !== "" || payeeIdentificationData.issuer !== "") {
        this.businessController.storeInCollection({ "otherIDType": payeeIdentificationData.otherIDType });
      } else {
        this.businessController.storeInCollection({ "otherIDType": "" });
      }
      this.businessController.storeInCollection({ "otherID": payeeIdentificationData.otherID });
      this.businessController.storeInCollection({ "schemeCodeKey": payeeIdentificationData.schemeCode });
      this.businessController.storeInCollection({ "schemeProprietary": payeeIdentificationData.schemeProprietary });
      this.businessController.storeInCollection({ "issuer": payeeIdentificationData.issuer });
      //Remittance Information
      this.businessController.storeInCollection({ "creditorCodeKey": remittanceInfo.creditorCodeKey });
      this.businessController.storeInCollection({ "creditorProprietary": remittanceInfo.creditorProprietary });
      this.businessController.storeInCollection({ "creditorIssuer": remittanceInfo.creditorIssuer });
      this.businessController.storeInCollection({ "creditorReferenceNumber": remittanceInfo.creditorReferenceNumber });
      this.businessController.storeInCollection({ "creditorRemittance": remittanceInfo.creditorRemittance });
    },

    /**
    * @api : setOrgSchemeCodesListMasterData
    * sets Organization SchemeCodes into list box
    * @return : NA
    */
    setOrgSchemeCodesListMasterData: function () {
      var scope = this;
      try {
        this.view.PayeeIdentification.setContext(scope.collectionObj.Collection);
      } catch (err) {
        var errorObj = {
          "level": "ComponentController",
          "method": "setOrgSchemeCodesListMasterData",
          "error": err
        };
        scope.onError(errorObj);
      }
    },

    /**
    * @api : setPrivateSchemeCodesListMasterData:
    * sets Private SchemeCodes into list box
    * @return : NA
    */
    setPrivateSchemeCodesListMasterData: function () {
      var scope = this;
      try {
        this.view.PayeeIdentification.setContext(scope.collectionObj.Collection);
      } catch (err) {
        var errorObj = {
          "level": "ComponentController",
          "method": "setPrivateSchemeCodesListMasterData",
          "error": err
        };
        scope.onError(errorObj);
      }
    },
    /**
     * getExtendedPartyDetailsData
     * method to fetch data from the extended party details component
     * @return : NA
    */
    getExtendedPartyDetailsData: function () {
      let extendedPartyDetailsData = this.view.ExtendedPartyDetails.getData();
      this.businessController.storeInCollection({ "ultimateDebtorName": extendedPartyDetailsData.ultimateDebtorName });
      this.businessController.storeInCollection({ "ultimateDebtorBic": extendedPartyDetailsData.ultimateDebtorBic });
      this.businessController.storeInCollection({ "ultimateDebtorLei": extendedPartyDetailsData.ultimateDebtorLei });
      this.businessController.storeInCollection({ "ultimateDebtorOTIDType": extendedPartyDetailsData.ultimateDebtorOTIDType });
      this.businessController.storeInCollection({ "ultimateDebtorOTID": extendedPartyDetailsData.ultimateDebtorOTID });
      this.businessController.storeInCollection({ "ultimateDebtorStreetName": extendedPartyDetailsData.ultimateDebtorStreetName });
      this.businessController.storeInCollection({ "ultimateDebtorBuildingNum": extendedPartyDetailsData.ultimateDebtorBuildingNum });
      this.businessController.storeInCollection({ "ultimateDebtorPostCode": extendedPartyDetailsData.ultimateDebtorPostCode });
      this.businessController.storeInCollection({ "ultimateDebtorPostBox": extendedPartyDetailsData.ultimateDebtorPostBox });
      this.businessController.storeInCollection({ "ultimateDebtorTownName": extendedPartyDetailsData.ultimateDebtorTownName});
      this.businessController.storeInCollection({ "ultimateDebtorCountry": extendedPartyDetailsData.ultimateDebtorCountry });
	    this.businessController.storeInCollection({ "ultimateCreditorName": extendedPartyDetailsData.ultimateCreditorName });
      this.businessController.storeInCollection({ "ultimateCreditorBic": extendedPartyDetailsData.ultimateCreditorBic });
      this.businessController.storeInCollection({ "ultimateCreditorLei": extendedPartyDetailsData.ultimateCreditorLei });
      this.businessController.storeInCollection({ "ultimateCreditorOTIDType": extendedPartyDetailsData.ultimateCreditorOTIDType });
      this.businessController.storeInCollection({ "ultimateCreditorOTID": extendedPartyDetailsData.ultimateCreditorOTID });
      this.businessController.storeInCollection({ "ultimateCreditorStreetName": extendedPartyDetailsData.ultimateCreditorStreetName });
      this.businessController.storeInCollection({ "ultimateCreditorBuildingNum": extendedPartyDetailsData.ultimateCreditorBuildingNum });
      this.businessController.storeInCollection({ "ultimateCreditorPostCode": extendedPartyDetailsData.ultimateCreditorPostCode });
      this.businessController.storeInCollection({ "ultimateCreditorPostBox": extendedPartyDetailsData.ultimateCreditorPostBox });
      this.businessController.storeInCollection({ "ultimateCreditorTownName": extendedPartyDetailsData.ultimateCreditorTownName });
      this.businessController.storeInCollection({ "ultimateCreditorCountry": extendedPartyDetailsData.ultimateCreditorCountry });
    },
    /**
     * setDefaultOtherOptionalDetails
     * method to show or hide the CBPR fields based on spotlight configuration
     * @return : NA
    */
    setDefaultOtherOptionalDetails: function(modifyFlow){
      if(!this.isEmptyNullOrUndefined(this.collectionObj.Collection.Transaction)){
        var transfersCBPRFields = applicationManager.getConfigurationManager().transfersCBPRFields; //get spotlight configurations
        var optionalCBPRConfig = transfersCBPRFields.ISOAdditionalFields;
        let transferType = this.getTransferType(this.context.transferType); //get transfer type
        if(optionalCBPRConfig === "ON" && transferType !== "Same Bank" && transferType !== "Pay a Person"){
          let fromAccountType = this.collectionObj.Collection.Transaction.isBusinessAccount == "true" ? "Business" : "Retail"; // Check selected "From account" is business or retail
          let configAccountType = transfersCBPRFields.TransfersFromAccountType[fromAccountType];
          if(configAccountType.ISOAdditionalFields === "ON"){
            let configTransferType = configAccountType[transferType];
            this.view.flxPayeeIdentification.isVisible = configTransferType[0].PayeeIdentification === "ON" ? true : false;
            this.view.flxRemittanceInformation.isVisible = configTransferType[0].RemittanceInformation === "ON" ? true : false;
            this.view.flxExtendedPartyDetails.isVisible = configTransferType[0].ExtendedPartyDetails === "ON" ? true : false;
            //Populating the data only to visible segments onClick of Modify
            if(this.view.flxPayeeIdentification.isVisible === true && modifyFlow === true){
              this.view.PayeeIdentification.setContext(this.collectionObj.Collection.Transaction);
            }
            if(this.view.flxRemittanceInformation.isVisible === true && modifyFlow === true){
              this.view.RemittanceInformation.setContext(this.collectionObj.Collection.Transaction);
            }
            if(this.view.flxExtendedPartyDetails.isVisible === true && modifyFlow === true){
              this.view.ExtendedPartyDetails.setContext(this.collectionObj.Collection.Transaction);
            }
          };
        };
      }
    },
    /**
     * getTransferType
     * method to get the transfer type
     * @return : TransferType
    */
    getTransferType: function(transferType){
      switch(transferType){
        case "Domestic Transfer":
          return "Domestic"
          break;
        case "International Transfer":
          return "International"
          break;
        case "Same Bank":
          return "Same Bank"
          break;
        case "Pay a Person":
          return "Pay a Person"
          break;
      }
    },
    /**
     * getCreditorRefCode
     * method to set the creditor reference code
     * @return : NA
    */
    setCreditorRefCode: function(){
      var transfersCreditorCodes = applicationManager.getConfigurationManager().transfersCreditorCodes;
      if(!this.isEmptyNullOrUndefined(transfersCreditorCodes)){
        var newCreditorCodes = [];
        var creditorCodes = JSON.parse(JSON.stringify(transfersCreditorCodes));
        newCreditorCodes.push(["0", kony.i18n.getLocalizedString("i18n.UnifiedTransfer.selectCode")]);
        creditorCodes.map(item => {
          return newCreditorCodes.push([item.creditorRefCode, item.creditorRefName]);
        });
        this.businessController.storeInCollection({ "creditorRefCodes": newCreditorCodes });
        this.creditorRefCodesUpdated = true;
      }
    },
    /**
     * validateCallbackFromPI
     * method to enable/disable the continue action button based on PI validation
     * @return : NA
    */
    validateCallbackFromPI: function(isValid, data){
      if(isValid === true){
        this.enableButton(this.view.btn2);
      } else {
        this.disableButton(this.view.btn2);
      }
    },
  };
});