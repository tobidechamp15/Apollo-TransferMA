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

    let CREDITOR_CODES = [
        ["0", kony.i18n.getLocalizedString("i18n.UnifiedTransfer.selectCode")],
        ["DISP", "DISP - Dispatch Advice"],
        ["FXDR", "FXDR - Foreign Exchange Deal Reference"],
        ["PUOR", "PUOR - Purchase order"],
        ["RADM", "RADM - Remittance advice message"],
        ["RPIN", "RPIN - Related Payment Instruction"],
        ["SCOR", "SCOR - Structured Communication"],
    ];

    return {
        constructor: function (baseConfig, layoutConfig, pspConfig) {
            this.view.preShow = this.compPreShow;
            this.view.flxChevron.onClick = this.toggleInputVisibility;
            this.view.flxInfoClickable.onClick = this.showInfoPopup;
            this.view.flxInfoCloseIcon.onClick = this.hideInfoPopup;
            this.view.lbxCreditorCode.onSelection = this.validateInput;
            this.view.tbxCreditorProprietary.onDone = this.validateInput;
            this.view.tbxCreditorProprietary.onEndEditing = this.validateInput;
            // this.view.tbxCreditorReferenceNumber.onDone = this.validateInput;
            // this.view.tbxCreditorReferenceNumber.onEndEditing = this.validateInput;
            // this.view.tbxCreditorRemittance.onDone = this.validateInput;
            // this.view.tbxCreditorRemittance.onEndEditing = this.validateInput;
            // this.view.tbxCreditorIssuer.onDone = this.validateInput;
            // this.view.tbxCreditorIssuer.onEndEditing = this.validateInput;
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
            if (!isEmptyNullUndefined(context.creditorRefCodes)) {
                CREDITOR_CODES = context.creditorRefCodes;
                this.view.lbxCreditorCode.masterData = CREDITOR_CODES;
                this.view.lbxCreditorCode.selectedKey = "0";
            }
            if (!isEmptyNullUndefined(context.creditorCodeKey)) {
                this.view.lbxCreditorCode.selectedKey = context.creditorCodeKey;
            }
            if (!isEmptyNullUndefined(context.creditorProprietary)) {
                this.view.tbxCreditorProprietary.text = context.creditorProprietary;
            }
            if (!isEmptyNullUndefined(context.creditorIssuer)) {
                this.view.tbxCreditorIssuer.text = context.creditorIssuer;
            }
            if (!isEmptyNullUndefined(context.creditorReferenceNumber)) {
                this.view.tbxCreditorReferenceNumber.text = context.creditorReferenceNumber;
            }
            if (!isEmptyNullUndefined(context.creditorRemittance)) {
                this.view.tbxCreditorRemittance.text = context.creditorRemittance;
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
            this.view.lblChevron.text = "O";
            this.view.flxInfo.onKeyPress = this.onKeyPressCallBack;
            this.view.flxInfoCloseIcon.onKeyPress = this.onKeyPressCallBack.bind(this);
            if (!isEmptyNullUndefined(this.subscribeToTouchEnd)) {
                this.subscribeToTouchEnd(
                    "remittanceInfo",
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
            this.view.tbxCreditorProprietary.restrictCharactersSet = alphaValue;
            this.view.tbxCreditorIssuer.restrictCharactersSet = alphaValue;
            this.view.tbxCreditorReferenceNumber.restrictCharactersSet = alphaValue;
            this.view.tbxCreditorRemittance.restrictCharactersSet = alphaValue;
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
                "a11yLabel": "Payee Remittance Information",
                a11yARIA: {
                  "role": "button",
                  "aria-expanded": false,
                },
            };
            this.view.flxInfoClickable.accessibilityConfig = {
                "a11yLabel": "Read more information about payee remittance Information",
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
            this.view.lblRemittanceCreditorHeader.accessibilityConfig = {
                "a11yLabel": "Creditor Reference",
            };
            this.view.tbxCreditorProprietary.accessibilityConfig = {
                a11yARIA: {
                  "role": "textbox",
                  "aria-labelledby": "lblCreditorProprietary",
                },
            };
            this.view.tbxCreditorIssuer.accessibilityConfig = {
                a11yARIA: {
                  "role": "textbox",
                  "aria-labelledby": "lblCreditorIssuer",
                },
            };
            this.view.tbxCreditorIssuer.accessibilityConfig = {
                a11yARIA: {
                  "role": "textbox",
                  "aria-labelledby": "lblCreditorIssuer",
                },
            };
            this.view.tbxCreditorReferenceNumber.accessibilityConfig = {
                a11yARIA: {
                  "role": "textbox",
                  "aria-labelledby": "lblCreditorReferenceNumber",
                },
            };
            this.view.tbxCreditorRemittance.accessibilityConfig = {
                a11yARIA: {
                  "role": "textbox",
                  "aria-labelledby": "lblCreditorRemittance",
                },
            };
            this.view.lbxCreditorCode.accessibilityConfig = {
                a11yARIA: {
                  "aria-labelledby": "lblCreditorCode",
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
                        "remittanceInfo",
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
                    "a11yLabel": "Payee Remittance Information",
                    a11yARIA: {
                      "role": "button",
                      "aria-expanded": false,
                    },
                };
            } else {
                this.view.flxInput.setVisibility(true);
                this.view.lblChevron.text = "P";
                this.view.flxChevron.accessibilityConfig = {
                    "a11yLabel": "Payee Remittance Information",
                    a11yARIA: {
                        "role": "button",
                        "aria-expanded": true,
                    },
                };
            }
        },

        /**
         * validates user input
         * @fires validateCallback
         */
        validateInput: function () {
            let data = this.getData();
            this._isValid = true;
            this.view.lbxCreditorCode.skin = this.view.lbxCreditorCode.selectedKey === "0" ? "ICSknlbxSSPR72727215px" : "ICSknTextBoxSSPR42424215px";
            //write validation logic here
            // if (!isNullUndefined(validateCallback)) {
            //     this.validateCallback(this._isValid, data);
            // }
        },

        /**
         * collects data from input elements of the UI and returns it
         * @returns Object
         */
        getData: function () {
            let data = {};
            let creditorCodeKey = this.view.lbxCreditorCode.selectedKeyValue[0];
            data.creditorCodeKey = creditorCodeKey === "0" ? "" : creditorCodeKey; //sending only key in payload
            data.creditorProprietary = this.view.tbxCreditorProprietary.text;
            data.creditorIssuer = this.view.tbxCreditorIssuer.text;
            data.creditorReferenceNumber = this.view.tbxCreditorReferenceNumber.text;
            data.creditorRemittance = this.view.tbxCreditorRemittance.text;
            return data;
        },

        /**
         * clears the input fields and sets default data
         */
        clearFields: function () {
            this.view.lbxCreditorCode.masterData = CREDITOR_CODES;
            this.view.lbxCreditorCode.selectedKey = this.view.lbxCreditorCode.masterData[0][0];
            this.view.lbxCreditorCode.skin = this.view.lbxCreditorCode.selectedKey === "0" ? "ICSknlbxSSPR72727215px" : "ICSknTextBoxSSPR42424215px";
            this.view.tbxCreditorProprietary.text = "";
            this.view.tbxCreditorIssuer.text = "";
            this.view.tbxCreditorReferenceNumber.text = "";
            this.view.tbxCreditorRemittance.text = "";
            this.view.flxInfo.setVisibility(false);
        },
    };
});
