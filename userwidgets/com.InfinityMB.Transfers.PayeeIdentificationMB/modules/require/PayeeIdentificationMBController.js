define(function() {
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
	const ENABLED_TEXTBOX_SKIN = "sknTbxCustomerSearch";
    const DISABLED_TEXTBOX_SKIN = "sknTbxCustomerSearchDisabled";
    const ENABLED_DROPDOWN_SKIN = "CopysknBorderE0g0878f2d2c094a";
    const DISABLED_DROPDOWN_SKIN = "sknFlexDropdownDisabled";
	const ENABLED_BUTTON_SKIN = "sknBtn0095e4RoundedffffffSSP26px";
	const DISABLED_BUTTON_SKIN = "sknBtnOnBoardingInactive";
	const TEXTBOX_ERROR_SKIN = "sknTbxErrorMaxRange";
    const LABEL_BLACK_SKIN = "sknlblMB000D1915px";
    const LABEL_GREY_SKIN = "sknMMLeftLabels";

	return {
		constructor: function(baseConfig, layoutConfig, pspConfig) {
			this.view.preShow = this.compPreShow;
            this.view.tbxOtherID.onDone = this.validateInput;
            this.view.tbxOtherID.onEndEditing = this.validateInput;
            this.view.tbxSchemeProprietary.onDone = this.validateInput;
            this.view.tbxSchemeProprietary.onEndEditing = this.validateInput;
            let otherIDTypeContext = {
                segData: [
                    {
                        key: ORG_VALUE,
                        imgSelect: {
                            src: "transparent.png",
                            isVisible: false,
                        },
                        lblValue: "Organization", //to i18n value
                    },
                    {
                        key: PRIVATE_VALUE,
                        imgSelect: {
                            src: "transparent.png",
                            isVisible: false,
                        },
                        lblValue: "Individual", //to i18n value
                    },
                ],
                header: "Other ID Type", //to i18n value
                selectedRowIndex: 0,
            };
            this.view.BottomSheetOtherIDType.setContext(otherIDTypeContext);
            this.view.flxOtherIDTypeDropdown.onClick = this.view.BottomSheetOtherIDType.showPopup;
            this.view.flxSchemeCodeDropdown.onClick = this.view.BottomSheetSchemeCode.showPopup;
            this.view.BottomSheetOtherIDType.onSelection = this.otherIDTypeSelectionHandler;
            this.view.BottomSheetSchemeCode.onSelection = this.schemeCodeSelectionHandler;
            // this.view.tbxIssuer.onDone = this.validateInput;
            // this.view.tbxIssuer.onEndEditing = this.validateInput;
		},

		//Logic for getters/setters of custom properties
		initGettersSetters: function() {
            defineGetter(this, 'isValid', () => {
                return this._isValid;
            });
            defineSetter(this, 'isValid', value => {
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
            }
            if (!isEmptyNullUndefined(context.privateSchemeCodes)) {
                PRIVATE_SCHEME_CODES = context.privateSchemeCodes;
                // Sort the array in ascending order based on the first element
                PRIVATE_SCHEME_CODES.sort((firstElement, secondElement) => {
                    // Compare the codes (first element in each sub-array)
                    return firstElement[0].localeCompare(secondElement[0]);
                });
            }
            if (!isEmptyNullUndefined(context.otherIDType)) {
                if (context.otherIDType === ORG_VALUE) {
                    this.onOrgSelected();
                } else if (context.otherIDType === PRIVATE_VALUE) {
                    this.onPrivateSelected();
                }
            } else {
                this.onOrgSelected();
                this.view.BottomSheetOtherIDType.setContext({
                    selectedRowIndex : 0
                });
            }
            if (!isNullUndefined(context.otherID)) {
                this.view.tbxOtherID.text = context.otherID;
            }
            if (!isEmptyNullUndefined(context.schemeCode)) {
                let segData = [];
                if (this.view.BottomSheetOtherIDType.getData().selectedRowItem.key === ORG_VALUE) {
                    segData = ORGANISATION_SCHEME_CODES;
                } else {
                    segData = PRIVATE_SCHEME_CODES;
                }
                let found = -1;
                for (let i = 0; i < segData.length; i++) {
                    if(context.schemeCode === segData[i]){
                        found = i;
                        break;
                    }
                }
                if (found !== -1) {
                    this.view.BottomSheetSchemeCode.setContext({
                        selectedRowIndex : found
                    });
                }
            } else {
                this.view.lblSchemeCodeDropdownLabel.text = "Select scheme code";//change to i18n
                this.view.lblSchemeCodeDropdownLabel.skin = LABEL_GREY_SKIN;
                this.view.BottomSheetSchemeCode.setContext({
                    selectedRowIndex : 0
                });
            }
            if (!isNullUndefined(context.schemeProprietary)) {
                this.view.tbxSchemeProprietary.text = context.schemeProprietary;
            }
            if (!isNullUndefined(context.issuer)) {
                this.view.tbxIssuer.text = context.issuer;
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
			this.disableButton();
            this.restrictSpecialCharacters();
			this.view.btnPayeeIdentificationSave.onClick = this.onAddPayeeIdentificationOnClick.bind(this);
            this.view.lblPayeeIdentificationErrorMsg.setVisibility(false);
            // this.view.lblRadioIcon1.info.isSelected = true;
            // this.view.lblRadioIcon2.info.isSelected = false; todo
        },

		/**
         * Enable the save button
        */
		enableButton: function(){
			this.view.btnPayeeIdentificationSave.skin = ENABLED_BUTTON_SKIN;
			this.view.btnPayeeIdentificationSave.setEnabled(true);
		},

		/**
         * Disable the save button
        */
		disableButton: function(){
			this.view.btnPayeeIdentificationSave.skin = DISABLED_BUTTON_SKIN;
			this.view.btnPayeeIdentificationSave.setEnabled(false);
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
         * validates user input
         * @fires validateCallback
         */
        validateInput: function () {
            let data = this.getData();
            this._isValid = true;
			this.enableButton();
            this.validateSchemeCodeAndProp(data);
        },

		/**
         * validates user scheme code and scheme proprietary input
         */
        validateSchemeCodeAndProp: function (data) {
            if(data.schemeCode !== "0"){
                this.view.tbxSchemeProprietary.setEnabled(false);
                this.view.tbxSchemeProprietary.skin = DISABLED_TEXTBOX_SKIN;
                this.view.flxSchemeCodeDropdown.skin = ENABLED_DROPDOWN_SKIN;
            } else if(data.schemeProprietary !== ""){
                this.view.flxSchemeCodeDropdown.setEnabled(false);
                this.view.flxSchemeCodeDropdown.skin = DISABLED_DROPDOWN_SKIN;
            } else {
				this.view.tbxSchemeProprietary.setEnabled(true);
				this.view.flxSchemeCodeDropdown.setEnabled(true);
				this.view.tbxSchemeProprietary.skin = ENABLED_TEXTBOX_SKIN;
				this.view.flxSchemeCodeDropdown.skin = ENABLED_DROPDOWN_SKIN;
            }
            if(data.otherID !== ""){
                this.view.tbxOtherID.skin = ENABLED_TEXTBOX_SKIN;
                this.view.lblPayeeIdentificationErrorMsg.setVisibility(false);
                this._isValid = true;
            } else {
                if((data.schemeCode !== "0" || data.schemeProprietary !== "")){
                    this.view.tbxOtherID.skin = TEXTBOX_ERROR_SKIN;
                    //this.view.tbxOtherID.focusSkin = TEXTBOX_ERROR_SKIN;
                    this.view.lblPayeeIdentificationErrorMsg.setVisibility(true);
					this.disableButton();
                    this._isValid = false;
                } else if((data.schemeCode === "0" && data.schemeProprietary === "")) {
                    this.view.tbxOtherID.skin = ENABLED_TEXTBOX_SKIN;
                    this.view.lblPayeeIdentificationErrorMsg.setVisibility(false);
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
            let otherIDTypeData = this.view.BottomSheetOtherIDType.getData();
            if (!isEmptyNullUndefined(otherIDTypeData.selectedRowItem)) {
                data.otherIDType = otherIDTypeData.selectedRowItem.key || "";
            } else{
                data.otherIDType = "";
            }
            data.otherID = this.view.tbxOtherID.text;
            let schemeCodeData = this.view.BottomSheetSchemeCode.getData();
            if (!isEmptyNullUndefined(schemeCodeData.selectedRowItem)) {
                data.schemeCode = schemeCodeData.selectedRowItem.key || "";
            } else{
                data.schemeCode = "";
            }
            data.schemeProprietary = this.view.tbxSchemeProprietary.text;
            data.issuer = this.view.tbxIssuer.text;
            return data;
        },

        /**
         * clears the input fields and sets default data
        */
        clearFields: function () {
            this.view.tbxOtherID.text = "";
            this.view.tbxSchemeProprietary.text = "";
            this.view.lblSchemeCodeDropdownLabel.text = "Select scheme code";//change to i18n
            this.view.lblSchemeCodeDropdownLabel.skin = LABEL_GREY_SKIN;
            this.view.tbxIssuer.text = "";
            this.view.lblPayeeIdentificationErrorMsg.setVisibility(false);
        },

		/**
         * data send on submit
         * @fires onSubmit
         */
		onAddPayeeIdentificationOnClick: function(){
			let data = this.getData();
			if (!isNullUndefined(this.onSubmit)) {
                this.onSubmit(data);
            }
		},	

        schemeCodeSelectionHandler: function(data){
            if (isEmptyNullUndefined(data)) {
                return;
            }
            if (data.selectedRowItem.key === "0") {
                this.view.lblSchemeCodeDropdownLabel.text = "Select scheme code";//change to i18n
                this.view.lblSchemeCodeDropdownLabel.skin = LABEL_GREY_SKIN;
                this.validateInput();
            } else {
                this.view.lblSchemeCodeDropdownLabel.text = data.selectedRowItem.lblValue;
                this.view.lblSchemeCodeDropdownLabel.skin = LABEL_BLACK_SKIN;
                this.validateInput();
            }
        },
        otherIDTypeSelectionHandler: function(data){
            if (isEmptyNullUndefined(data)) {
                return;
            }
            if (data.selectedRowItem.key === ORG_VALUE) {
                this.onOrgSelected();
                this.view.lblSchemeCodeDropdownLabel.text = "Select scheme code";//change to i18n
                this.view.lblSchemeCodeDropdownLabel.skin = LABEL_GREY_SKIN;
            } else {
                this.onPrivateSelected();
                this.view.lblSchemeCodeDropdownLabel.text = "Select scheme code";//change to i18n
                this.view.lblSchemeCodeDropdownLabel.skin = LABEL_GREY_SKIN;
            }
        },
        onOrgSelected : function(){
            let segData = [];
            for (let i = 0; i < ORGANISATION_SCHEME_CODES.length; i++) {
                const row = {
                    key: "",
                    imgSelect: {
                        src: "transparent.png",
                        isVisible: false,
                    },
                    lblValue: "", //to i18n value
                };
                row.key = ORGANISATION_SCHEME_CODES[i][0];
                row.lblValue = ORGANISATION_SCHEME_CODES[i][1];
                segData.push(row);
            }
            let schemeCodeContext = {
                segData: segData,
                header: "Scheme Code", //to i18n value
                selectedRowIndex: 0,
            };
            this.view.BottomSheetSchemeCode.setContext(schemeCodeContext);
            this.view.lblOtherIDTypeDropdownLabel.text = "Organization";// to i18n
        },
        onPrivateSelected : function(){
            let segData = [];
            for (let i = 0; i < PRIVATE_SCHEME_CODES.length; i++) {
                const row = {
                    key: "",
                    imgSelect: {
                        src: "transparent.png",
                        isVisible: false,
                    },
                    lblValue: "", //to i18n value
                };
                row.key = PRIVATE_SCHEME_CODES[i][0];
                row.lblValue = PRIVATE_SCHEME_CODES[i][1];
                segData.push(row);
            }
            let schemeCodeContext = {
                segData: segData,
                header: "Scheme Code", //to i18n value
                selectedRowIndex: 0,
            };
            this.view.BottomSheetSchemeCode.setContext(schemeCodeContext);
            this.view.lblOtherIDTypeDropdownLabel.text = "Individual";// to i18n
        }
	};
});