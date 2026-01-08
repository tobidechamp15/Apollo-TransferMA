define({
    /*
      This is an auto generated file and any modifications to it may result in corruption of the action sequence.
    */
    /** onClick defined for flxMpesaTrust **/
    AS_FlexContainer_d665e1151dbd44c49f34c3eeb9103c91: function AS_FlexContainer_d665e1151dbd44c49f34c3eeb9103c91(eventobject) {
        var self = this;
        this.initiateTransactionFlow("MPesa Trust", kony.i18n.getLocalizedString("cs.apollo.SendToMPesaTrust"));
    },
    /** onClick defined for flxAwach **/
    AS_FlexContainer_f9bdd8dcad424c52bbab6e7a367282da: function AS_FlexContainer_f9bdd8dcad424c52bbab6e7a367282da(eventobject) {
        var self = this;
        this.initiateTransactionFlow("Awach", kony.i18n.getLocalizedString("cs.apollo.SendToAwach"));
    },
    /** onClick defined for flxOtherBank **/
    AS_FlexContainer_fb39955e20dd4c91bb224646ea0ff74f: function AS_FlexContainer_fb39955e20dd4c91bb224646ea0ff74f(eventobject) {
        var self = this;
        this.initiateTransactionFlow("Other Bank", kony.i18n.getLocalizedString("cs.apollo.SendToOtherBank"));
    },
    /** onClick defined for flxATM **/
    AS_FlexContainer_ff55c56a55a4474f87ec0bea02f5f628: function AS_FlexContainer_ff55c56a55a4474f87ec0bea02f5f628(eventobject) {
        var self = this;
        this.initiateTransactionFlow("ATM Withdrawal", kony.i18n.getLocalizedString("cs.apollo.ATMWithdrawal"));
    },
    /** onClick defined for flxBOA **/
    AS_FlexContainer_g58118ace5ba4205b7d5fe4c67e3f43e: function AS_FlexContainer_g58118ace5ba4205b7d5fe4c67e3f43e(eventobject) {
        var self = this;
        this.initiateTransactionFlow("Within BOA", kony.i18n.getLocalizedString("cs.apollo.SendWithinBoA"));
    },
    /** onClick defined for flxMpesa **/
    AS_FlexContainer_h465fcb8954747f8b1306da91606558c: function AS_FlexContainer_h465fcb8954747f8b1306da91606558c(eventobject) {
        var self = this;
        this.initiateTransactionFlow("MPesa", kony.i18n.getLocalizedString("cs.apollo.SendToMPesa2"));
    },
    /** onClick defined for flxTelebirr **/
    AS_FlexContainer_hd354ac047ae42feaf6f3acd9236ca65: function AS_FlexContainer_hd354ac047ae42feaf6f3acd9236ca65(eventobject) {
        var self = this;
        this.initiateTransactionFlow("Telebirr", kony.i18n.getLocalizedString("cs.apollo.SendToTelebirr"));
    },
    /** init defined for frmTransferDashboard **/
    AS_Form_e2864b8356124be4bf4d9e5536c85aad: function AS_Form_e2864b8356124be4bf4d9e5536c85aad(eventobject) {
        var self = this;
        this.formInit();
    },
    /** preShow defined for frmTransferDashboard **/
    AS_Form_gedaf349bab24a42b018f71d8cbd16ed: function AS_Form_gedaf349bab24a42b018f71d8cbd16ed(eventobject) {
        var self = this;
        this.formPreshow();
    },
    /** postShow defined for frmTransferDashboard **/
    AS_Form_j220e99b69fa45e394336fcdb78ca769: function AS_Form_j220e99b69fa45e394336fcdb78ca769(eventobject) {
        var self = this;
        this.formPostShow();
    }
});