define(function () {
    /**
     * checks if data is null or undefined
     * @param {*} data
     * @returns boolean
     */
    isNullUndefined = function (data) {
        if (data === null || data === undefined) {
            return true;
        }
        return false;
    };

    /**
     * checks if data is empty, null or undefined
     * @param {*} data
     * @returns boolean
     */
    isEmptyNullUndefined = function (data) {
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
    };

    let ORGANISATION_SCHEME_CODES = [
        ["0", "Select scheme code"],
        ["Bank", "Bank - Bank Party Identification"],
        ["Bdid", "Bdid - Business Domain Identifier"],
        ["Boid", "Boid - Business Other Identification"],
        ["Cbid", "Cbid - Central Bank Identification Number"],
        ["Chid", "Chid - Clearing Identification Number"],
        ["Cinc", "Cinc - Certificate Of Incorporation Number"],
        ["Coid", "Coid - Country Identification Code"],
        ["Cust", "Cust - Customer Number"],
        ["Duns", "Duns - Data Universal Numbering System"],
        ["Empl", "Empl - Employer Identification Number"],
        ["Gslg", "Gslg - Gslgln Identifier"],
        ["Sren", "Sren - Siren (9 Digit Code By Insee)"],
        ["Sret", "Sret - Siret (14 Digit Code By By Insee)"],
        ["Txid", "Txid - Tax Identification Number"],
    ];
    let PRIVATE_SCHEME_CODES = [
        ["0", "Select scheme code"],
        ["Arnu", "Arnu - Alien Registration Number"],
        ["Ccpt", "Ccpt - Passport Number"],
        ["Cust", "Cust - Customer Identification Number"],
        ["Dric", "Dric - Drivers License Number"],
        ["Empl", "Empl - Employee Identification Number"],
        ["Nidn", "Nidn - National Identity Number"],
        ["Poid", "Poid - Person Commercial Identification"],
        ["Sose", "Sose - Social Security Number"],
        ["Tele", "Tele - Telephone Number"],
        ["Txid", "Txid - Tax Identification Number"],
    ];

    //todo check the below values as they will be sent to other id type in payload
    const ORG_VALUE = "ORGANISATION";
    const PRIVATE_VALUE = "PRIVATE";
    //skins
    const ENABLED_TEXTBOX_SKIN = "ICSknTxtE3E3E3Border1px424242SSPRegular15px";
    const DISABLED_TEXTBOX_SKIN = "ICSknTbxDisabledSSPreg42424215px";
    const ENABLED_DROPDOWN_SKIN = "sknlbxaltoffffffB1R2";
    const DISABLED_DROPDOWN_SKIN = "sknLstDisable424242";
    const ENABLED_RADIO_SKIN = "ICSknLblRadioBtnSelectedFontIcon003e7520px";
    const DISABLED_RADIO_SKIN = "ICSknLblRadioBtnUnelectedFontIcona0a0a020px";
    const TEXTBOX_ERROR_SKIN = "ICSknTextBoxEE0005";

    return {
        constructor: function (baseConfig, layoutConfig, pspConfig) {
            this.view.preShow = this.compPreShow;
            this.view.flxInfoClickable.onClick = this.showInfoPopup;
            this.view.flxInfoCloseIcon.onClick = this.hideInfoPopup;
            this.view.flxChevron.onClick = this.toggleInputVisibility;
            this.view.flxRadioIcon1.onClick = this.orgRadioSelected;
            this.view.flxRadioIcon2.onClick = this.privateRadioSelected;
            this.view.tbxOtherID.onDone = this.validateInput;
            this.view.tbxOtherID.onEndEditing = this.validateInput;
            this.view.lbxSchemeCode.onSelection = this.validateInput;
            this.view.tbxSchemeProprietary.onDone = this.validateInput;
            this.view.tbxSchemeProprietary.onEndEditing = this.validateInput;
            this.enabledRadioSkin = "ICSknLblRadioBtnSelectedFontIcon003e7520px";
            this.disabledRadioSkin = "ICSknLblRadioBtnUnelectedFontIcona0a0a020px";
            this.isExistingPayee = false;
            // this.view.tbxIssuer.onDone = this.validateInput;
            // this.view.tbxIssuer.onEndEditing = this.validateInput;
        },
        //Logic for getters/setters of custom properties
        initGettersSetters: function () {
            defineGetter(this, "isValid", () => {
                return this._isValid;
            });
            defineSetter(this, "isValid", (value) => {
                this._isValid = value;
            });
        },

        /**
         * This method is used to set the context to the component
         * @param {Context} context
         * @returns null
         */
        setContext: function (context) {
            if (isEmptyNullUndefined(context)) {
                return;
            }
            if (!isEmptyNullUndefined(context.orgSchemeCodes)) {
                ORGANISATION_SCHEME_CODES = context.orgSchemeCodes;
                // Sort the array in ascending order based on the first element
                ORGANISATION_SCHEME_CODES.sort((firstElement, secondElement) => {
                    // Compare the codes (first element in each sub-array)
                    return firstElement[0].localeCompare(secondElement[0]);
                });
                if (this.view.lblRadioIcon1.info.isSelected === true) {
                    this.orgRadioSelected();
                }
            }
            if (!isEmptyNullUndefined(context.privateSchemeCodes)) {
                PRIVATE_SCHEME_CODES = context.privateSchemeCodes;
                // Sort the array in ascending order based on the first element
                PRIVATE_SCHEME_CODES.sort((firstElement, secondElement) => {
                    // Compare the codes (first element in each sub-array)
                    return firstElement[0].localeCompare(secondElement[0]);
                });
                if (this.view.lblRadioIcon2.info.isSelected === true) {
                    this.privateRadioSelected();
                }
            }
            if (!isEmptyNullUndefined(context.otherIDType)) {
                if (context.otherIDType === ORG_VALUE) {
                    this.orgRadioSelected();
                } else if (context.otherIDType === PRIVATE_VALUE) {
                    this.privateRadioSelected();
                }
            } else {
                this.orgRadioSelected();
            }
            if (!isEmptyNullUndefined(context.otherID)) {
                this.view.tbxOtherID.text = context.otherID;
            } else {
                this.view.tbxOtherID.text = "";
            }
            if (!isEmptyNullUndefined(context.schemeCode) || !isEmptyNullUndefined(context.schemeCodeKey)) {
                this.view.lbxSchemeCode.selectedKey = context.schemeCode ? context.schemeCode : context.schemeCodeKey;
            } else {
                this.view.lbxSchemeCode.selectedKey = "0";
            }
            if (!isEmptyNullUndefined(context.schemeProprietary)) {
                this.view.tbxSchemeProprietary.text = context.schemeProprietary;
            } else {
                this.view.tbxSchemeProprietary.text = "";
            }
            if (!isEmptyNullUndefined(context.issuer)) {
                this.view.tbxIssuer.text = context.issuer;
            } else {
                this.view.tbxIssuer.text = "";
            }
            //validating input as data may have changed
            this.validateInput();
        },

        /**
         * This method is triggered in the post show lifecycle event of the component
         */
        compPreShow: function () {
            //hiding input flex by default
            this.clearFields();
            this.setAccessibilityValues();
            this.restrictSpecialCharacters();
            this.view.flxInput.setVisibility(false);
            this.view.flxPIError.setVisibility(false);
            this.view.lblChevron.text = "O";
            this.view.lblRadioIcon1.info.isSelected = true;
            this.view.lblRadioIcon2.info.isSelected = false;
            this.view.lblRadioIcon1.skin = this.enabledRadioSkin;
            this.view.lblRadioIcon2.skin = this.enabledRadioSkin;
            this.view.flxInfo.onKeyPress = this.onKeyPressCallBack;
            this.view.flxInfoCloseIcon.onKeyPress = this.onKeyPressCallBack.bind(this);
            if (!isEmptyNullUndefined(this.subscribeToTouchEnd)) {
                this.subscribeToTouchEnd(
                    "payeeIdInfo",
                    {
                        widget: this.view.flxInfo,
                        hideFunction : this.hideInfoPopup,
                        shouldBeVisible: false
                    }
                )
            }
        },

        /**
         * Restricting Special Characters
        */
        restrictSpecialCharacters: function(){
            var alphaValue = "{}|`_";
            this.view.tbxOtherID.restrictCharactersSet = alphaValue;
            this.view.tbxSchemeProprietary.restrictCharactersSet = alphaValue;
            this.view.tbxIssuer.restrictCharactersSet = alphaValue;
        },

        /**
         * Setting accessibility onKeyPressCallBack
        */
        onKeyPressCallBack: function (eventObject, eventPayload, context) {
            var scope = this;
            if (eventPayload.keyCode === 27) {
              if (scope.view.flxInfo.isVisible === true) {
                eventPayload.preventDefault();
                scope.view.flxInfo.isVisible = false;
                scope.view.flxInfoClickable.setActive(true);
              }
            }
            if (eventPayload.keyCode === 9) {
              if (eventPayload.shiftKey) {
                if (scope.view.flxInfo.isVisible === true) {
                  eventPayload.preventDefault();
                  scope.view.flxInfo.isVisible = false;
                  scope.view.flxInfoClickable.setActive(true);
                } 
              } 
            }
        },

        /**
         * Setting accessibility Values
        */
        setAccessibilityValues: function(){
            this.view.flxChevron.accessibilityConfig = {
                "a11yLabel": "Payee identification Details",
                a11yARIA: {
                  "role": "button",
                  "aria-expanded": false,
                },
            };
            this.view.flxInfoCloseIcon.accessibilityConfig = {
                "a11yLabel": "Close this information pop-up",
                a11yARIA: {
                  tabindex: 0,
                  role:"button"
                }
              };
            this.view.flxRadio.accessibilityConfig = {
                a11yLabel:"Other ID type",
                a11yARIA: {
                  role: "radiogroup",
                  tabindex: -1,
                },
            };
            this.view.flxInfoClickable.accessibilityConfig = {
                "a11yLabel": "Read more information about payee identification",
                a11yARIA: {
                  tabindex: 0,
                  role:"button"
                }
              };
            this.view.tbxOtherID.accessibilityConfig = {
                a11yARIA: {
                  "role": "textbox",
                  "aria-labelledby": "lblOtherID",
                },
            };
            this.view.tbxSchemeProprietary.accessibilityConfig = {
                a11yARIA: {
                  "role": "textbox",
                  "aria-labelledby": "lblSchemeProprietary",
                },
            };
            this.view.tbxIssuer.accessibilityConfig = {
                a11yARIA: {
                  "role": "textbox",
                  "aria-labelledby": "lblIssuer",
                },
            };
            this.view.lbxSchemeCode.accessibilityConfig = {
                a11yARIA: {
                  "aria-labelledby": "lblSchemeCode",
                },
            };  
        },

        /**
         * @api : showInfoPopup
         * turns on flxInfo Widget
         * @return : NA
         */
        showInfoPopup: function () {
            if (this.view.flxInfo.isVisible === false) {
                this.view.flxInfo.isVisible = true;
                this.view.lblInfoHeader.setActive(true);
                if (!isEmptyNullUndefined(this.updateTouchEndSubscriber)) {
                    this.updateTouchEndSubscriber(
                        "payeeIdInfo",
                        { shouldBeVisible: true }
                    );
                }
            }
            else {
                this.view.flxInfo.isVisible = false;
            }
        },

        /**
         * @api : hideInfoPopup
         * turns off flxInfo Widget
         * @return : NA
         */
        hideInfoPopup: function () {
            this.view.flxInfo.isVisible = false;
            this.view.flxInfoClickable.setActive(true);
        },

        /**
         * toggles input flex visibility
         */
        toggleInputVisibility: function () {
            if (this.view.flxInput.isVisible) {
                this.view.flxInput.setVisibility(false);
                this.view.lblChevron.text = "O";
                this.view.flxChevron.accessibilityConfig = {
                    "a11yLabel": "Payee identification Details",
                    a11yARIA: {
                      "role": "button",
                      "aria-expanded": false,
                    },
                };
            } else {
                this.view.flxInput.setVisibility(true);
                this.view.lblChevron.text = "P";
                this.view.flxChevron.accessibilityConfig = {
                    "a11yLabel": "Payee identification Details",
                    a11yARIA: {
                        "role": "button",
                        "aria-expanded": true,
                    },
                };  
            }
        },

        /**
         * selects organisation radio
         */
        orgRadioSelected: function () {
            this.view.lblRadioIcon1.text = "M";
            this.view.lblRadioIcon2.text = "L";
            this.view.lblRadioIcon1.info.isSelected = true;
            this.view.lblRadioIcon2.info.isSelected = false;
            this.view.lbxSchemeCode.masterData = ORGANISATION_SCHEME_CODES;
            this.view.lbxSchemeCode.selectedKey = "0";
            if(!this.isExistingPayee){
                this.view.lblRadioIcon1.skin = this.enabledRadioSkin;
                this.view.lblRadioIcon2.skin = this.enabledRadioSkin;
            }
            this.view.flxRadioIcon1.accessibilityConfig = {
                a11yARIA: {
                  "aria-required": true,
                  "aria-checked": true,
                  "role": "radio",
                  "aria-labelledby": "flxRadio1"
                },
            };
            this.view.flxRadioIcon2.accessibilityConfig = {
                a11yARIA: {
                  "aria-required": true,
                  "aria-checked": false,
                  "role": "radio",
                  "aria-labelledby": "flxRadio2"
                },
            };
            this.validateInput();
        },

        /**
         * selects private radio
         */
        privateRadioSelected: function () {
            this.view.lblRadioIcon1.text = "L";
            this.view.lblRadioIcon2.text = "M";
            this.view.lblRadioIcon1.info.isSelected = false;
            this.view.lblRadioIcon2.info.isSelected = true;
            this.view.lbxSchemeCode.masterData = PRIVATE_SCHEME_CODES;
            this.view.lbxSchemeCode.selectedKey = "0";
            if(!this.isExistingPayee){
                this.view.lblRadioIcon1.skin = this.enabledRadioSkin;
                this.view.lblRadioIcon2.skin = this.enabledRadioSkin;
            }
            this.view.flxRadioIcon2.accessibilityConfig = {
                a11yARIA: {
                  "aria-required": true,
                  "aria-checked": true,
                  "role": "radio",
                  "aria-labelledby": "flxRadio2"
                },
            };
            this.view.flxRadioIcon1.accessibilityConfig = {
                a11yARIA: {
                  "aria-required": true,
                  "aria-checked": false,
                  "role": "radio",
                  "aria-labelledby": "flxRadio1"
                },
            };
            this.validateInput();
        },

        /**
         * validates user input
         * @fires validateCallback
         */
        validateInput: function () {
            let data = this.getData();
            this._isValid = true;
            this.validateSchemeCodeAndProp(data);
            if (!isNullUndefined(this.validateCallback)) {
                this.validateCallback(this._isValid, data);
            }
        },

        /**
         * validates user scheme code and scheme proprietary input
         */
        validateSchemeCodeAndProp: function (data) {
            if(data.schemeCode !== "" && !this.isExistingPayee){
                this.view.tbxSchemeProprietary.setEnabled(false);
                this.view.tbxSchemeProprietary.skin = DISABLED_TEXTBOX_SKIN;
                this.view.lbxSchemeCode.skin = "ICSknTextBoxSSPR42424215px";
            } else if(data.schemeProprietary !== "" && !this.isExistingPayee){
                this.view.lbxSchemeCode.setEnabled(false);
                this.view.lbxSchemeCode.skin = DISABLED_DROPDOWN_SKIN;
            } else {
                if(!this.isExistingPayee){
                    this.view.tbxSchemeProprietary.setEnabled(true);
                    this.view.lbxSchemeCode.setEnabled(true);
                    this.view.tbxSchemeProprietary.skin = ENABLED_TEXTBOX_SKIN;
                    this.view.lbxSchemeCode.skin = "ICSknlbxSSPR72727215px";
                } else {
                    this.view.tbxSchemeProprietary.setEnabled(false);
                    this.view.lbxSchemeCode.setEnabled(false);
                    this.view.tbxSchemeProprietary.skin = DISABLED_TEXTBOX_SKIN;
                    this.view.lbxSchemeCode.skin = DISABLED_DROPDOWN_SKIN;
                }
            }
            if(data.otherID !== "" && !this.isExistingPayee){
                this.view.tbxOtherID.skin = ENABLED_TEXTBOX_SKIN;
                this.view.flxPIError.setVisibility(false);
                this._isValid = true;
            } else {
                if((data.schemeCode !== "" || data.schemeProprietary !== "") && (!this.isExistingPayee)){
                    this.view.tbxOtherID.skin = TEXTBOX_ERROR_SKIN;
                    this.view.flxPIError.setVisibility(true);
                    this._isValid = false;
                } else if((data.schemeCode === "" && data.schemeProprietary === "") && (!this.isExistingPayee)) {
                    this.view.tbxOtherID.skin = ENABLED_TEXTBOX_SKIN;
                    this.view.flxPIError.setVisibility(false);
                    this._isValid = true;
                }
            }
        },

        /**
         * collects data from input elements of the UI and returns it
         * @returns Object
         */
        getData: function () {
            let data = {};
            data.otherIDType = this.view.lblRadioIcon1.info.isSelected === true ? ORG_VALUE : PRIVATE_VALUE;
            data.otherID = this.view.tbxOtherID.text;
            let schemeCodeKey = this.view.lbxSchemeCode.selectedKeyValue[0];
            data.schemeCode = schemeCodeKey === "0" ? "" : schemeCodeKey; //sending only key in payload
            data.schemeProprietary = this.view.tbxSchemeProprietary.text;
            data.issuer = this.view.tbxIssuer.text;
            return data;
        },

        /**
         * clears the input fields and sets default data
         */
        clearFields: function () {
            this.view.lblRadioIcon1.text = "M";
            this.view.lblRadioIcon2.text = "L";
            this.view.lblRadioIcon1.info.isSelected = true;
            this.view.lblRadioIcon2.info.isSelected = false;

            this.view.tbxOtherID.text = "";
            this.view.lbxSchemeCode.masterData = ORGANISATION_SCHEME_CODES;
            this.view.lbxSchemeCode.selectedKey = this.view.lbxSchemeCode.masterData[0][0];
            this.view.lbxSchemeCode.skin = this.view.lbxSchemeCode.selectedKey === "0" ? "ICSknlbxSSPR72727215px" : "ICSknTextBoxSSPR42424215px";
            this.view.tbxSchemeProprietary.text = "";
            this.view.tbxIssuer.text = "";
            this.view.flxInfo.isVisible = false;
        },
        
        /**
         * disables the input fields in the component
         */
        disableInputFields : function(){
            let scope = this;
            this.isExistingPayee = true;
            this.view.lblRadioIcon1.skin = DISABLED_RADIO_SKIN;
            this.view.lblRadioIcon2.skin = DISABLED_RADIO_SKIN;
            this.view.tbxOtherID.skin = DISABLED_TEXTBOX_SKIN;
            this.view.lbxSchemeCode.skin = DISABLED_DROPDOWN_SKIN;
            this.view.tbxSchemeProprietary.skin = DISABLED_TEXTBOX_SKIN;
            this.view.tbxIssuer.skin = DISABLED_TEXTBOX_SKIN;
            widgetIDs = [
                "flxRadioIcon1",
                "flxRadioIcon2",
                "tbxOtherID",
                "lbxSchemeCode",
                "tbxSchemeProprietary",
                "tbxIssuer",
            ];
            widgetIDs.forEach(widgetID => {
                scope.view[widgetID].setEnabled(false);
                let a11yConfig = scope.view[widgetID].accessibilityConfig;
                if (isEmptyNullUndefined(a11yConfig)) {
                    a11yConfig = {};
                }
                if (isEmptyNullUndefined(a11yConfig.a11yARIA)) {
                    a11yConfig.a11yARIA = {};
                }
                a11yConfig.a11yARIA["aria-disabled"] = true;
                a11yConfig.a11yARIA["tabindex"] = -1;
                scope.view[widgetID].accessibilityConfig = a11yConfig;
            });
        },

        /**
         * enables the input fields in the component
         */
        enableInputFields : function () {
            let scope = this;
            this.isExistingPayee = false;
            this.view.lblRadioIcon1.skin = ENABLED_RADIO_SKIN;
            this.view.lblRadioIcon2.skin = ENABLED_RADIO_SKIN;
            this.view.tbxOtherID.skin = ENABLED_TEXTBOX_SKIN;
            this.view.lbxSchemeCode.skin = ENABLED_DROPDOWN_SKIN;
            this.view.tbxSchemeProprietary.skin = ENABLED_TEXTBOX_SKIN;
            this.view.tbxIssuer.skin = ENABLED_TEXTBOX_SKIN;
            widgetIDs = [
                "flxRadioIcon1",
                "flxRadioIcon2",
                "tbxOtherID",
                "lbxSchemeCode",
                "tbxSchemeProprietary",
                "tbxIssuer",
            ];
            widgetIDs.forEach(widgetID => {
                scope.view[widgetID].setEnabled(true);
                let a11yConfig = scope.view[widgetID].accessibilityConfig;
                if (isEmptyNullUndefined(a11yConfig)) {
                    a11yConfig = {};
                }
                if (isEmptyNullUndefined(a11yConfig.a11yARIA)) {
                    a11yConfig.a11yARIA = {};
                }
                a11yConfig.a11yARIA["aria-disabled"] = false;
                a11yConfig.a11yARIA["tabindex"] = 0;
                scope.view[widgetID].accessibilityConfig = a11yConfig;
            });
        },
    };
});
