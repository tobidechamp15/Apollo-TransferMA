define({
    /*
      This is an auto generated file and any modifications to it may result in corruption of the action sequence.
    */
    /** onClick defined for flxMpesa **/
    AS_FlexContainer_a4dedb110dbe4990a9ed8f01450821e2: function AS_FlexContainer_a4dedb110dbe4990a9ed8f01450821e2(eventobject) {
        var self = this;
        this.initiateTransactionFlow("MPesa", kony.i18n.getLocalizedString("cs.apollo.SendToMPesa2"));
    },
    /** onClick defined for flxBOA **/
    AS_FlexContainer_a4fef70d4a16414ba3feaba92413a852: function AS_FlexContainer_a4fef70d4a16414ba3feaba92413a852(eventobject) {
        var self = this;
        this.initiateTransactionFlow("Within BOA", kony.i18n.getLocalizedString("cs.apollo.SendWithinBoA"));
    },
    /** onClick defined for flxAwach **/
    AS_FlexContainer_acdac91391584a06844abb5c457f4c5a: function AS_FlexContainer_acdac91391584a06844abb5c457f4c5a(eventobject) {
        var self = this;
        this.initiateTransactionFlow("Awach", kony.i18n.getLocalizedString("cs.apollo.SendToAwach"));
    },
    /** onClick defined for flxTelebirr **/
    AS_FlexContainer_e04042ab52394dd6a13d4f00ac1a80b8: function AS_FlexContainer_e04042ab52394dd6a13d4f00ac1a80b8(eventobject) {
        var self = this;
        this.initiateTransactionFlow("Telebirr", kony.i18n.getLocalizedString("cs.apollo.SendToTelebirr"));
    },
    /** onClick defined for flxMpesaTrust **/
    AS_FlexContainer_e9f42fd5e28643ee946baa5b5e85174e: function AS_FlexContainer_e9f42fd5e28643ee946baa5b5e85174e(eventobject) {
        var self = this;
        this.initiateTransactionFlow("MPesa Trust", kony.i18n.getLocalizedString("cs.apollo.SendToMPesaTrust"));
    },
    /** onClick defined for flxATM **/
    AS_FlexContainer_f719c83c2c3a4d4c984b244723416631: function AS_FlexContainer_f719c83c2c3a4d4c984b244723416631(eventobject) {
        var self = this;
        this.initiateTransactionFlow("ATM Withdrawal", kony.i18n.getLocalizedString("cs.apollo.ATMWithdrawal"));
    },
    /** onClick defined for flxOtherBank **/
    AS_FlexContainer_g4d2f50b5f8d4ee48235b202518df031: function AS_FlexContainer_g4d2f50b5f8d4ee48235b202518df031(eventobject) {
        var self = this;
        this.initiateTransactionFlow("Other Bank", kony.i18n.getLocalizedString("cs.apollo.SendToOtherBank"));
    },
    /** init defined for CopyfrmTransferDashboard **/
    AS_Form_a7740d63cb474664b7b50f090ee9d917: function AS_Form_a7740d63cb474664b7b50f090ee9d917(eventobject) {
        var self = this;
        this.formInit();
    },
    /** postShow defined for CopyfrmTransferDashboard **/
    AS_Form_gc7730217de145e6b248b114892b322f: function AS_Form_gc7730217de145e6b248b114892b322f(eventobject) {
        var self = this;
        this.formPostShow();
    },
    /** preShow defined for CopyfrmTransferDashboard **/
    AS_Form_h00b4b0a0af9459c840fe2495b724fd1: function AS_Form_h00b4b0a0af9459c840fe2495b724fd1(eventobject) {
        var self = this;
        this.formPreshow();
    }
});