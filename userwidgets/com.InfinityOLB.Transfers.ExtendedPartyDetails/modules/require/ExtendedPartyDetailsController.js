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

    //todo check the below values as they will be sent to other id type in payload
    const ORG_VALUE = "ORGANISATION";
    const PRIVATE_VALUE = "PRIVATE";
    const SELECTED_TAB_SKIN = "sknBtnAccountSummarySelected";
    const UNSELECTED_TAB_SKIN = "sknBtnAccountSummaryUnselected";
    let COUNTRY_MASTER_DATA = [];

    return {
        constructor: function (baseConfig, layoutConfig, pspConfig) {
            this.view.preShow = this.compPreShow;
            this.view.flxChevron.onClick = this.toggleInputVisibility;
            this.view.btnUD.onClick = this.showUD;
            this.view.btnUC.onClick = this.showUC;
            this.view.flxInfoClickable.onClick = this.showInfoPopup;
            this.view.flxInfoCloseIcon.onClick = this.hideInfoPopup;
            //ultimate debitor actions
            // this.view.tbxNameUD.onDone = this.validateInput;
            // this.view.tbxNameUD.onEndEditing = this.validateInput;
            // this.view.tbxBICUD.onDone = this.validateInput;
            // this.view.tbxBICUD.onEndEditing = this.validateInput;
            // this.view.tbxLEIUD.onDone = this.validateInput;
            // this.view.tbxLEIUD.onEndEditing = this.validateInput;
            this.view.flxRadioIcon1UD.onClick = this.orgRadioSelectedUD;
            this.view.flxRadioIcon2UD.onClick = this.privateRadioSelectedUD;
            // this.view.tbxOtherIDUD.onDone = this.validateInput;
            // this.view.tbxOtherIDUD.onEndEditing = this.validateInput;
            // this.view.tbxBuildingNumberUD.onDone = this.validateInput;
            // this.view.tbxBuildingNumberUD.onEndEditing = this.validateInput;
            // this.view.tbxStreetNameUD.onDone = this.validateInput;
            // this.view.tbxStreetNameUD.onEndEditing = this.validateInput;
            // this.view.tbxPostBoxUD.onDone = this.validateInput;
            // this.view.tbxPostBoxUD.onEndEditing = this.validateInput;
            // this.view.tbxTownNameUD.onDone = this.validateInput;
            // this.view.tbxTownNameUD.onEndEditing = this.validateInput;
            this.view.lbxCountryUD.onSelection = this.countrySelectedUD;
            // this.view.tbxPostalCodeUD.onDone = this.validateInput;
            // this.view.tbxPostalCodeUD.onEndEditing = this.validateInput;

            //ultimate creditor actions
            // this.view.tbxNameUC.onDone = this.validateInput;
            // this.view.tbxNameUC.onEndEditing = this.validateInput;
            // this.view.tbxBICUC.onDone = this.validateInput;
            // this.view.tbxBICUC.onEndEditing = this.validateInput;
            // this.view.tbxLEIUC.onDone = this.validateInput;
            // this.view.tbxLEIUC.onEndEditing = this.validateInput;
            this.view.flxRadioIcon1UC.onClick = this.orgRadioSelectedUC;
            this.view.flxRadioIcon2UC.onClick = this.privateRadioSelectedUC;
            // this.view.tbxOtherIDUC.onDone = this.validateInput;
            // this.view.tbxOtherIDUC.onEndEditing = this.validateInput;
            // this.view.tbxBuildingNumberUC.onDone = this.validateInput;
            // this.view.tbxBuildingNumberUC.onEndEditing = this.validateInput;
            // this.view.tbxStreetNameUC.onDone = this.validateInput;
            // this.view.tbxStreetNameUC.onEndEditing = this.validateInput;
            // this.view.tbxPostBoxUC.onDone = this.validateInput;
            // this.view.tbxPostBoxUC.onEndEditing = this.validateInput;
            // this.view.tbxTownNameUC.onDone = this.validateInput;
            // this.view.tbxTownNameUC.onEndEditing = this.validateInput;
            this.view.lbxCountryUC.onSelection = this.countrySelectedUC;
            // this.view.tbxPostalCodeUC.onDone = this.validateInput;
            // this.view.tbxPostalCodeUC.onEndEditing = this.validateInput;
            this.enabledRadioSkin = "ICSknLblRadioBtnSelectedFontIcon003e7520px";
            this.disabledRadioSkin = "ICSknLblRadioBtnUnelectedFontIcona0a0a020px";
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
            if (!isEmptyNullUndefined(context.countries)) {
                //assuming that the formated data is passed to component from parent
                COUNTRY_MASTER_DATA = context.countries;
                this.view.lbxCountryUC.masterData = COUNTRY_MASTER_DATA;
                this.view.lbxCountryUC.selectedKey = COUNTRY_MASTER_DATA[0][0];
                this.view.lbxCountryUD.masterData = COUNTRY_MASTER_DATA;
                this.view.lbxCountryUD.selectedKey = COUNTRY_MASTER_DATA[0][0];
            }
            if (!isEmptyNullUndefined(context.ultimateDebtorName)) {
                this.view.tbxNameUD.text = context.ultimateDebtorName;
            }
            if (!isEmptyNullUndefined(context.ultimateDebtorBic)) {
                this.view.tbxBICUD.text = context.ultimateDebtorBic;
            }
            if (!isEmptyNullUndefined(context.ultimateDebtorLei)) {
                this.view.tbxLEIUD.text = context.ultimateDebtorLei;
            }
            if (!isEmptyNullUndefined(context.ultimateDebtorOTIDType)) {
                if (context.ultimateDebtorOTIDType === ORG_VALUE) {
                    this.orgRadioSelectedUD();
                } else if (context.ultimateDebtorOTIDType === PRIVATE_VALUE) {
                    this.privateRadioSelectedUD();
                }
            }
            if (!isEmptyNullUndefined(context.ultimateDebtorOTID)) {
                this.view.tbxOtherIDUD.text = context.ultimateDebtorOTID;
            }
            if (!isEmptyNullUndefined(context.ultimateDebtorBuildingNum)) {
                this.view.tbxBuildingNumberUD.text = context.ultimateDebtorBuildingNum;
            }
            if (!isEmptyNullUndefined(context.ultimateDebtorStreetName)) {
                this.view.tbxStreetNameUD.text = context.ultimateDebtorStreetName;
            }
            if (!isEmptyNullUndefined(context.ultimateDebtorPostBox)) {
                this.view.tbxPostBoxUD.text = context.ultimateDebtorPostBox;
            }
            if (!isEmptyNullUndefined(context.ultimateDebtorTownName)) {
                this.view.tbxTownNameUD.text = context.ultimateDebtorTownName;
            }
            if (!isEmptyNullUndefined(context.ultimateDebtorCountry)) {
                this.view.lbxCountryUD.selectedKey = context.ultimateDebtorCountry;
            }
            if (!isEmptyNullUndefined(context.ultimateDebtorPostCode)) {
                this.view.tbxPostalCodeUD.text = context.ultimateDebtorPostCode;
            }

            if (!isEmptyNullUndefined(context.ultimateCreditorName)) {
                this.view.tbxNameUC.text = context.ultimateCreditorName;
            }
            if (!isEmptyNullUndefined(context.ultimateCreditorBic)) {
                this.view.tbxBICUC.text = context.ultimateCreditorBic;
            }
            if (!isEmptyNullUndefined(context.ultimateCreditorLei)) {
                this.view.tbxLEIUC.text = context.ultimateCreditorLei;
            }
            if (!isEmptyNullUndefined(context.ultimateCreditorOTIDType)) {
                if (context.ultimateCreditorOTIDType === ORG_VALUE) {
                    this.orgRadioSelectedUC();
                } else if (context.ultimateCreditorOTIDType === PRIVATE_VALUE) {
                    this.privateRadioSelectedUC();
                }
            }
            if (!isEmptyNullUndefined(context.ultimateCreditorOTID)) {
                this.view.tbxOtherIDUC.text = context.ultimateCreditorOTID;
            }
            if (!isEmptyNullUndefined(context.ultimateCreditorBuildingNum)) {
                this.view.tbxBuildingNumberUC.text = context.ultimateCreditorBuildingNum;
            }
            if (!isEmptyNullUndefined(context.ultimateCreditorStreetName)) {
                this.view.tbxStreetNameUC.text = context.ultimateCreditorStreetName;
            }
            if (!isEmptyNullUndefined(context.ultimateCreditorPostBox)) {
                this.view.tbxPostBoxUC.text = context.ultimateCreditorPostBox;
            }
            if (!isEmptyNullUndefined(context.ultimateCreditorTownName)) {
                this.view.tbxTownNameUC.text = context.ultimateCreditorTownName;
            }
            if (!isEmptyNullUndefined(context.ultimateCreditorCountry)) {
                this.view.lbxCountryUC.selectedKey = context.ultimateCreditorCountry;
            }
            if (!isEmptyNullUndefined(context.ultimateCreditorPostCode)) {
                this.view.tbxPostalCodeUC.text = context.ultimateCreditorPostCode;
            }
            //validating input as data may have changed
            // this.validateInput();
        },

        /**
         * This method is triggered by preShow lifecycle event of the component
         */
        compPreShow: function () {
            this.clearFields();
            this.restrictSpecialCharacters();
            this.setAccessibilityValues();
            this.view.btnUC.info.isContextVisible = false;
            this.view.btnUD.info.isContextVisible = true;
            this.view.flxInputUC.setVisibility(false);
            this.view.flxInputUD.setVisibility(false);
            this.view.flxTabs.setVisibility(false);
            this.view.lblChevron.text = "O";
            this.view.flxInfo.onKeyPress = this.onKeyPressCallBack;
            this.view.flxInfoCloseIcon.onKeyPress = this.onKeyPressCallBack.bind(this);
            if (!isEmptyNullUndefined(this.subscribeToTouchEnd)) {
                this.subscribeToTouchEnd(
                    "extendedPartyInfo",
                    {
                        widget: this.view.flxInfo,
                        hideFunction : this.hideInfoPopup,
                        shouldBeVisible: false
                    }
                )
            }
            this.view.lblRadioIcon1UD.skin = this.enabledRadioSkin;
            this.view.lblRadioIcon2UD.skin = this.enabledRadioSkin;
            this.view.lblRadioIcon1UC.skin = this.enabledRadioSkin;
            this.view.lblRadioIcon2UC.skin = this.enabledRadioSkin;
            this.view.btnUD.accessibilityConfig = {
                "a11yARIA" : {
                  "role": "tab",
                  "aria-selected": true,
                }
            };
            this.view.btnUC.accessibilityConfig = {
                "a11yARIA" : {
                  "role": "tab",
                  "aria-selected": false,
                }
            };
        },

        /**
         * Restricting Special Characters
        */
        restrictSpecialCharacters: function(){
            var alphaValue = "{}|`_";
            this.view.tbxNameUD.restrictCharactersSet = alphaValue;
            this.view.tbxLEIUD.restrictCharactersSet = alphaValue;
            this.view.tbxOtherIDUD.restrictCharactersSet = alphaValue;
            this.view.tbxBuildingNumberUD.restrictCharactersSet = alphaValue;
            this.view.tbxStreetNameUD.restrictCharactersSet = alphaValue;
            this.view.tbxPostBoxUD.restrictCharactersSet = alphaValue;
            this.view.tbxTownNameUD.restrictCharactersSet = alphaValue;
            this.view.tbxPostalCodeUD.restrictCharactersSet = alphaValue;
            this.view.tbxNameUC.restrictCharactersSet = alphaValue;
            this.view.tbxLEIUC.restrictCharactersSet = alphaValue;
            this.view.tbxOtherIDUC.restrictCharactersSet = alphaValue;
            this.view.tbxBuildingNumberUC.restrictCharactersSet = alphaValue;
            this.view.tbxStreetNameUC.restrictCharactersSet = alphaValue;
            this.view.tbxPostBoxUC.restrictCharactersSet = alphaValue;
            this.view.tbxTownNameUC.restrictCharactersSet = alphaValue;
            this.view.tbxPostalCodeUC.restrictCharactersSet = alphaValue;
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
                "a11yLabel": "Extended Party Details",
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
            this.view.flxRadioUD.accessibilityConfig = {
                a11yLabel:"Other ID type",
                a11yARIA: {
                  role: "radiogroup",
                  tabindex: -1,
                },
            };
            this.view.flxRadioUC.accessibilityConfig = {
                a11yLabel:"Other ID type",
                a11yARIA: {
                  role: "radiogroup",
                  tabindex: -1,
                },
            };
            this.view.flxInfoClickable.accessibilityConfig = {
                "a11yLabel": "Read more information about Extended Party Details",
                a11yARIA: {
                  tabindex: 0,
                  role:"button"
                }
              };
            this.view.tbxOtherIDUD.accessibilityConfig = {
                a11yARIA: {
                  "role": "textbox",
                  "aria-labelledby": "lblOtherIDUD",
                },
            }; 
            this.view.tbxOtherIDUC.accessibilityConfig = {
                a11yARIA: {
                  "role": "textbox",
                  "aria-labelledby": "lblOtherIDUC",
                },
            };
            this.view.tbxBuildingNumberUD.accessibilityConfig = {
                a11yARIA: {
                    "role": "textbox",
                    "aria-labelledby": "lblBuildingNumberUD",
                },
            };
            this.view.tbxStreetNameUD.accessibilityConfig = {
                a11yARIA: {
                    "role": "textbox",
                    "aria-labelledby": "lblStreetNameUD",
                },
            };
            this.view.tbxPostBoxUD.accessibilityConfig = {
                a11yARIA: {
                    "role": "textbox",
                    "aria-labelledby": "lblPostBoxUD",
                },
            };
            this.view.tbxTownNameUD.accessibilityConfig = {
                a11yARIA: {
                    "role": "textbox",
                    "aria-labelledby": "lblTownNameUD",
                },
            };
            this.view.tbxPostalCodeUD.accessibilityConfig = {
                a11yARIA: {
                    "role": "textbox",
                    "aria-labelledby": "lblPostalCodeUD",
                },
            };
            this.view.tbxNameUD.accessibilityConfig = {
                a11yARIA: {
                    "role": "textbox",
                    "aria-labelledby": "lblNameUD",
                },
            };
            this.view.tbxBICUD.accessibilityConfig = {
                a11yARIA: {
                    "role": "textbox",
                    "aria-labelledby": "lblBICUD",
                },
            };
            this.view.tbxLEIUD.accessibilityConfig = {
                a11yARIA: {
                    "role": "textbox",
                    "aria-labelledby": "lblLEIUD",
                },
            };
            this.view.lbxCountryUD.accessibilityConfig = {
                a11yARIA: {
                  "aria-labelledby": "lblCountryUD",
                },
            };
            this.view.tbxBuildingNumberUC.accessibilityConfig = {
                a11yARIA: {
                    "role": "textbox",
                    "aria-labelledby": "lblBuildingNumberUC",
                },
            };
            this.view.tbxStreetNameUC.accessibilityConfig = {
                a11yARIA: {
                    "role": "textbox",
                    "aria-labelledby": "lblStreetNameUC",
                },
            };
            this.view.tbxPostBoxUC.accessibilityConfig = {
                a11yARIA: {
                    "role": "textbox",
                    "aria-labelledby": "lblPostBoxUC",
                },
            };
            this.view.tbxTownNameUC.accessibilityConfig = {
                a11yARIA: {
                    "role": "textbox",
                    "aria-labelledby": "lblTownNameUC",
                },
            };
            this.view.tbxPostalCodeUC.accessibilityConfig = {
                a11yARIA: {
                    "role": "textbox",
                    "aria-labelledby": "lblPostalCodeUC",
                },
            };
            this.view.tbxNameUC.accessibilityConfig = {
                a11yARIA: {
                    "role": "textbox",
                    "aria-labelledby": "lblNameUC",
                },
            };
            this.view.tbxBICUC.accessibilityConfig = {
                a11yARIA: {
                    "role": "textbox",
                    "aria-labelledby": "lblBICUC",
                },
            };
            this.view.tbxLEIUC.accessibilityConfig = {
                a11yARIA: {
                    "role": "textbox",
                    "aria-labelledby": "lblLEIUC",
                },
            };
            this.view.lbxCountryUC.accessibilityConfig = {
                a11yARIA: {
                  "aria-labelledby": "lblCountryUC",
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
                        "extendedPartyInfo",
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
         * toggles visibility of input fields and tabs
         */
        toggleInputVisibility: function () {
            if (this.view.flxInputUC.isVisible || this.view.flxInputUD.isVisible) {
                this.view.lblChevron.text = "O";
                this.view.flxTabs.setVisibility(false);
                this.view.flxInputUC.setVisibility(false);
                this.view.flxInputUD.setVisibility(false);
                this.view.flxChevron.accessibilityConfig = {
                    "a11yLabel": "Extended Party Details",
                    a11yARIA: {
                      "role": "button",
                      "aria-expanded": false,
                    },
                };
            } else {
                this.view.lblChevron.text = "P";
                this.view.flxTabs.setVisibility(true);
                if (this.view.btnUD.info.isContextVisible === true) {
                    this.view.flxInputUC.setVisibility(false);
                    this.view.flxInputUD.setVisibility(true);
                    this.showUD();
                } else {
                    this.view.flxInputUC.setVisibility(true);
                    this.view.flxInputUD.setVisibility(false);
                    this.showUC();
                }
                this.view.flxChevron.accessibilityConfig = {
                    "a11yLabel": "Extended Party Details",
                    a11yARIA: {
                        "role": "button",
                        "aria-expanded": true,
                    },
                };
            }
        },

        /**
         * selects Organisation radio for UD
         */
        orgRadioSelectedUD: function () {
            this.view.lblRadioIcon1UD.text = "M";
            this.view.lblRadioIcon2UD.text = "L";
            this.view.lblRadioIcon1UD.info.isSelected = true;
            this.view.lblRadioIcon2UD.info.isSelected = false;
            this.view.lblRadioIcon1UD.skin = this.enabledRadioSkin;
            this.view.lblRadioIcon2UD.skin = this.enabledRadioSkin;
            this.view.flxRadioIcon1UD.accessibilityConfig = {
                a11yARIA: {
                  "aria-required": true,
                  "aria-checked": true,
                  "role": "radio",
                  "aria-labelledby": "flxRadio1UD"
                },
            };
            this.view.flxRadioIcon2UD.accessibilityConfig = {
                a11yARIA: {
                  "aria-required": true,
                  "aria-checked": false,
                  "role": "radio",
                  "aria-labelledby": "flxRadio2UD"
                },
            };
            // this.validateInput();
        },

        /**
         * selects Private radio for UD
         */
        privateRadioSelectedUD: function () {
            this.view.lblRadioIcon1UD.text = "L";
            this.view.lblRadioIcon2UD.text = "M";
            this.view.lblRadioIcon1UD.info.isSelected = false;
            this.view.lblRadioIcon2UD.info.isSelected = true;
            this.view.lblRadioIcon1UD.skin = this.enabledRadioSkin;
            this.view.lblRadioIcon2UD.skin = this.enabledRadioSkin;
            this.view.flxRadioIcon2UD.accessibilityConfig = {
                a11yARIA: {
                  "aria-required": true,
                  "aria-checked": true,
                  "role": "radio",
                  "aria-labelledby": "flxRadio2UD"
                },
            };
            this.view.flxRadioIcon1UD.accessibilityConfig = {
                a11yARIA: {
                  "aria-required": true,
                  "aria-checked": false,
                  "role": "radio",
                  "aria-labelledby": "flxRadio1UD"
                },
            };
            // this.validateInput();
        },

        /**
         * selects Organisation radio for UC
         */ 
        orgRadioSelectedUC: function () {
            this.view.lblRadioIcon1UC.text = "M";
            this.view.lblRadioIcon2UC.text = "L";
            this.view.lblRadioIcon1UC.info.isSelected = true;
            this.view.lblRadioIcon2UC.info.isSelected = false;
            this.view.lblRadioIcon1UC.skin = this.enabledRadioSkin;
            this.view.lblRadioIcon2UC.skin = this.enabledRadioSkin;
            this.view.flxRadioIcon1UC.accessibilityConfig = {
                a11yARIA: {
                  "aria-required": true,
                  "aria-checked": true,
                  "role": "radio",
                  "aria-labelledby": "flxRadio1UC"
                },
            };
            this.view.flxRadioIcon2UC.accessibilityConfig = {
                a11yARIA: {
                  "aria-required": true,
                  "aria-checked": false,
                  "role": "radio",
                  "aria-labelledby": "flxRadio2UC"
                },
            };
            // this.validateInput();
        },

        /**
         * selects Private radio for UC
         */
        privateRadioSelectedUC: function () {
            this.view.lblRadioIcon1UC.text = "L";
            this.view.lblRadioIcon2UC.text = "M";
            this.view.lblRadioIcon1UC.info.isSelected = false;
            this.view.lblRadioIcon2UC.info.isSelected = true;
            this.view.lblRadioIcon1UC.skin = this.enabledRadioSkin;
            this.view.lblRadioIcon2UC.skin = this.enabledRadioSkin;
            this.view.flxRadioIcon2UC.accessibilityConfig = {
                a11yARIA: {
                  "aria-required": true,
                  "aria-checked": true,
                  "role": "radio",
                  "aria-labelledby": "flxRadio2UC"
                },
            };
            this.view.flxRadioIcon1UC.accessibilityConfig = {
                a11yARIA: {
                  "aria-required": true,
                  "aria-checked": false,
                  "role": "radio",
                  "aria-labelledby": "flxRadio1UC"
                },
            };
            // this.validateInput();
        },

        /**
         * selects country UC
         */
        countrySelectedUC: function () {
            this.view.lbxCountryUC.skin = this.view.lbxCountryUC.selectedKey === "0" ? "ICSknlbxSSPR72727215px" : "ICSknTextBoxSSPR42424215px";
        },

        /**
         * selects country UD
         */
        countrySelectedUD: function () {
            this.view.lbxCountryUD.skin = this.view.lbxCountryUD.selectedKey === "0" ? "ICSknlbxSSPR72727215px" : "ICSknTextBoxSSPR42424215px";
        },

        /**
         * validates data inputted by user
         * @fires validateCallback This is an event fired by component.
         */
        validateInput: function () {
            let data = this.getData();
            this._isValid = true;
            //handle validations here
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
            data.ultimateDebtorName = this.view.tbxNameUD.text;
            data.ultimateDebtorBic = this.view.tbxBICUD.text;
            data.ultimateDebtorLei = this.view.tbxLEIUD.text;
            data.ultimateDebtorOTIDType = this.view.lblRadioIcon1UD.info.isSelected === true ? ORG_VALUE : PRIVATE_VALUE;
            data.ultimateDebtorOTID = this.view.tbxOtherIDUD.text;
            data.ultimateDebtorBuildingNum = this.view.tbxBuildingNumberUD.text;
            data.ultimateDebtorStreetName = this.view.tbxStreetNameUD.text;
            data.ultimateDebtorPostBox = this.view.tbxPostBoxUD.text;
            data.ultimateDebtorTownName = this.view.tbxTownNameUD.text;
            let countryCodeUD = this.view.lbxCountryUD.selectedKeyValue[0];
            data.ultimateDebtorCountry = countryCodeUD === "0" ? "" : countryCodeUD;
            data.ultimateDebtorPostCode = this.view.tbxPostalCodeUD.text;

            data.ultimateCreditorName = this.view.tbxNameUC.text;
            data.ultimateCreditorBic = this.view.tbxBICUC.text;
            data.ultimateCreditorLei = this.view.tbxLEIUC.text;
            data.ultimateCreditorOTIDType = this.view.lblRadioIcon1UC.info.isSelected === true ? ORG_VALUE : PRIVATE_VALUE;
            data.ultimateCreditorOTID = this.view.tbxOtherIDUC.text;
            data.ultimateCreditorBuildingNum = this.view.tbxBuildingNumberUC.text;
            data.ultimateCreditorStreetName = this.view.tbxStreetNameUC.text;
            data.ultimateCreditorPostBox = this.view.tbxPostBoxUC.text;
            data.ultimateCreditorTownName = this.view.tbxTownNameUC.text;
            let countryCodeUC = this.view.lbxCountryUC.selectedKeyValue[0];
            data.ultimateCreditorCountry = countryCodeUC === "0" ? "" : countryCodeUC;
            data.ultimateCreditorPostCode = this.view.tbxPostalCodeUC.text;

            return data;
        },

        /**
         * displays UD's input fields
         */
        showUD: function () {
            this.view.btnUD.skin = SELECTED_TAB_SKIN;
            this.view.btnUD.info.isContextVisible = true;
            this.view.btnUC.skin = UNSELECTED_TAB_SKIN;
            this.view.btnUC.info.isContextVisible = false;
            this.view.flxInputUD.setVisibility(true);
            this.view.flxInputUC.setVisibility(false);
            this.orgRadioSelectedUD();
            this.view.btnUD.accessibilityConfig = {
                "a11yARIA" : {
                  "role": "tab",
                  "aria-selected": true,
                }
            };
            this.view.btnUC.accessibilityConfig = {
                "a11yARIA" : {
                  "role": "tab",
                  "aria-selected": false,
                }
            };
        },

        /**
         * displays UC's input fields
         */
        showUC: function () {
            this.view.btnUD.skin = UNSELECTED_TAB_SKIN;
            this.view.btnUD.info.isContextVisible = false;
            this.view.btnUC.skin = SELECTED_TAB_SKIN;
            this.view.btnUC.info.isContextVisible = true;
            this.view.flxInputUD.setVisibility(false);
            this.view.flxInputUC.setVisibility(true);
            this.orgRadioSelectedUC();
            this.view.btnUD.accessibilityConfig = {
                "a11yARIA" : {
                  "role": "tab",
                  "aria-selected": false,
                }
            };
            this.view.btnUC.accessibilityConfig = {
                "a11yARIA" : {
                  "role": "tab",
                  "aria-selected": true,
                }
            }
        },

        /**
         * clears the input fields and sets default values
         */
        clearFields: function () {
            //Ultimate Debtor
            this.view.tbxNameUD.text = "";
            this.view.tbxBICUD.text = "";
            this.view.tbxLEIUD.text = "";

            this.view.btnUD.skin = SELECTED_TAB_SKIN;
            this.view.btnUC.skin = UNSELECTED_TAB_SKIN;

            this.view.lblRadioIcon1UD.text = "M";
            this.view.lblRadioIcon2UD.text = "L";
            this.view.lblRadioIcon1UD.info.isSelected = true;
            this.view.lblRadioIcon2UD.info.isSelected = false;

            this.view.tbxOtherIDUD.text = "";
            this.view.tbxBuildingNumberUD.text = "";
            this.view.tbxStreetNameUD.text = "";
            this.view.tbxPostBoxUD.text = "";
            this.view.tbxTownNameUD.text = "";
            this.view.lbxCountryUD.selectedKey = this.view.lbxCountryUD.masterData[0][0];
            this.view.lbxCountryUD.skin = this.view.lbxCountryUD.selectedKey === "0" ? "ICSknlbxSSPR72727215px" : "ICSknTextBoxSSPR42424215px";
            this.view.tbxPostalCodeUD.text = "";
            //Ultimate Creditor
            this.view.tbxNameUC.text = "";
            this.view.tbxBICUC.text = "";
            this.view.tbxLEIUC.text = "";

            this.view.lblRadioIcon1UC.text = "M";
            this.view.lblRadioIcon2UC.text = "L";
            this.view.lblRadioIcon1UC.info.isSelected = true;
            this.view.lblRadioIcon2UC.info.isSelected = false;

            this.view.tbxOtherIDUC.text = "";
            this.view.tbxBuildingNumberUC.text = "";
            this.view.tbxStreetNameUC.text = "";
            this.view.tbxPostBoxUC.text = "";
            this.view.tbxTownNameUC.text = "";
            this.view.lbxCountryUC.selectedKey = this.view.lbxCountryUC.masterData[0][0];
            this.view.lbxCountryUC.skin = this.view.lbxCountryUC.selectedKey === "0" ? "ICSknlbxSSPR72727215px" : "ICSknTextBoxSSPR42424215px";
            this.view.tbxPostalCodeUC.text = "";
            this.view.flxInfo.setVisibility(false);
        },
    };
});
