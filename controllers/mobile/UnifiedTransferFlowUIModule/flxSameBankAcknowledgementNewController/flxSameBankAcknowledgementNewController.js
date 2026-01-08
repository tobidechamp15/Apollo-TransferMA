define({ 

  onNavigate : function(data)
  {
    var scope = this;
    var navMan = applicationManager.getNavigationManager();
    data = navMan.getCustomInfo("flxSameBankAcknowledgementNew");
    if(kony.os.deviceInfo().name === "iPhone") {
      var titleBarAttributes = this.view.titleBarAttributes;
      titleBarAttributes["shadowImage"] = "transparentbox.png";
      this.view.titleBarAttributes = titleBarAttributes;
      this.view.setBackgroundImageForNavbar({
        "image": "transparentbox.png",
        "barMetrics": constants.BAR_METRICS_DEFAULT
      });
    }
    scope.initActions(); 
    if(data !== "" && data !== null && data !== undefined) {
           if(data.payeeFlow && data.payeeFlow!="New"){
            data["btn1Text"] = kony.i18n.getLocalizedString("kony.mb.MM.NewTransfer");
            data["btn2Text"] = kony.i18n.getLocalizedString("kony.mb.MM.transferActivity");
        }
        else{
            data["btn1Text"] = kony.i18n.getLocalizedString("kony.mb.MM.NewTransfer");
            data["btn2Text"] = kony.i18n.getLocalizedString("i18n.payments.saveNewPayee");
            data["btn3Text"] = kony.i18n.getLocalizedString("kony.mb.MM.transferActivity");
        }
        
//       if (data.serverErrorRes.errorDetails) {
//         data.errorDetails = data.serverErrorRes.errorDetails;
//       } else {
//         var formattedResponse = [];
//         var errMsg = {};
//         errMsg.message = data.errorMessage;
//         errMsg.imgIcon = " ";
//         formattedResponse.push(errMsg);
//         data.errorDetails = JSON.stringify(formattedResponse);
//       } 
      //          if(data.errorDetails !== "" && data.errorDetails !== null && data.errorDetails  !== undefined) {
//         data["lblFailTitle"] = "Transfer Failed, Please find the following Details";
//         } else {
//          data["lblFailTitle"] = "Transfer Failed";
//         }
        if(data.errorDetails === undefined){
        if(data.dbpErrMsg === undefined || data.dbpErrMsg === "" || data.dbpErrMsg === null){
        data["dbpErrMsg"] = data["errmsg"] || data["errorMessage"];
        }
        let obj = 
                  {"message": data["errmsg"] || data["errorMessage"]};
         data["errorDetails"] = JSON.stringify(obj);
        }
      data["btnFailText"] = kony.i18n.getLocalizedString("kony.mb.common.TryAgain");
        if(data["sendOnUI"]!== ""){
           data["sendOnUI"] = applicationManager.getFormatUtilManager().getDateTimeBasedOnLocale(data.ISOSendOn, false);
        }
        if(data["startDateUI"]!== ""){
           data["startDateUI"] = applicationManager.getFormatUtilManager().getDateTimeBasedOnLocale(data.ISOStartDate, false);
        }
        if(data["endDateUI"]!== "" && data["endDateUI"]!== kony.i18n.getLocalizedString( "i18n.transfers.lblUntilICancel")){
           data["endDateUI"] = applicationManager.getFormatUtilManager().getDateTimeBasedOnLocale(data.ISOEndDate, false);
        }
      scope.view.AcknowledgementComponent.setContext(data);
      if (data.messageDetails) {
        var messageObject = {};
        messageObject.messageDetails = data.messageDetails;
        var formattedText = kony.i18n.getLocalizedString('i18n.kony.transfers.followingDetails');
        messageObject.formattedSuccessText = formattedText;
        messageObject.isSuccess = "";
        this.view.CancelTransactionPopup.setContext(messageObject);
        this.view.flxOverrides.setVisibility(true);
        this.view.CancelTransactionPopup.contextualActionButtonOnClick = function(btnAction){
          if(btnAction)
            scope.view.flxOverrides.setVisibility(false);
        };
      }
    }
  },
  initActions:function()
  {
    var scope = this;
    var navMan = applicationManager.getNavigationManager();
    var configManager = applicationManager.getConfigurationManager();
    scope.view.AcknowledgementComponent.onError = function(error)
    {
     kony.print(JSON.stringify(error));
    };
    scope.view.flxSameBackAckMainContainer.onScrolling = function() {
      scope.iPhoneHeaderHandler();
    };
    scope.view.AcknowledgementComponent.contextualActionButtonOnClick = function(data,context)
    {
      //alert(JSON.stringify(data));
      if(data === kony.i18n.getLocalizedString("kony.mb.MM.NewTransfer"))
      {
//         var ntf = new kony.mvc.Navigation("frmSelectTransferType");
//         ntf.navigate();
        navMan.setCustomInfo("frmSameBankAddAccount", {});
        navMan.navigateTo("UnifiedTransferFlowUIModule/frmSelectTransferTypeNew");
      }
      if(data === kony.i18n.getLocalizedString("kony.mb.common.TryAgain"))
      {
//         var ntf = new kony.mvc.Navigation("frmSelectTransferType");
//         ntf.navigate();
        navMan.navigateTo("UnifiedTransferFlowUIModule/frmSelectTransferTypeNew");
      }
      if(data === kony.i18n.getLocalizedString("i18n.payments.saveNewPayee"))
      {
//         var ntf = new kony.mvc.Navigation("frmNewPayee");
//         ntf.navigate(context);
        navMan.setCustomInfo("frmSameBankAddAccountNew", context);
        navMan.navigateTo("UnifiedAddBeneficiaryUIModule/frmSameBankAddAccountNew");
        
      }
       if(data === kony.i18n.getLocalizedString("kony.mb.MM.transferActivity"))
      {
        //var transMod = applicationManager.getModulesPresentationController("TransactionModule");
        if (configManager.getDeploymentGeography() === 'EUROPE') {
          applicationManager.getPresentationUtility().showLoadingScreen();
          var transferModPresentationController = applicationManager.getModulesPresentationController("ManageActivitiesUIModule");
          transferModPresentationController.clearEuropeFlowAtributes();
          navMan.setEntryPoint("europeTransferFlow", "frmTransferActivitiesTransfersEurope");
          navMan.setEntryPoint("acknowledgementform", "frmSameBankAcknowledgementNew");
          navMan.navigateTo({"appName" : "TransfersMA", "friendlyName" : "ManageActivitiesUIModule/frmTransferActivitiesTransfersEurope"});
        } 
        else {
          var moneyMovementModule = applicationManager.getModulesPresentationController({"moduleName" : "MoneyMovementUIModule", "appName" : "TransfersMA"});
          moneyMovementModule.clearMMFlowAtributes();
          navMan.setEntryPoint("centralmoneymovement", "frmTransferActivitiesTransfers");
          navMan.setEntryPoint("acknowledgementform", "frmSameBankAcknowledgementNew");
          navMan.navigateTo({"appName" : "TransfersMA", "friendlyName" : "MoneyMovementUIModule/frmTransferActivitiesTransfers"});

        }
      }
    };
    scope.view.AcknowledgementComponent.getBtnEntitlement = function(btnId, data, callback)
    {
      callback(true);
    };
    scope.view.AcknowledgementComponent.onBack = function()
    {
     kony.print("Back Navigation");
    };
  },
  iPhoneHeaderHandler: function(){
    var scope = this;
    if(this.view.flxSameBackAckMainContainer.contentOffsetMeasured.y > 50){
      scope.view.title = kony.i18n.getLocalizedString("i18n.konybb.common.Acknowledgement");
    }
    else if(this.view.flxSameBackAckMainContainer.contentOffsetMeasured.y < 45){
      scope.view.title = "";
    }
  },



});