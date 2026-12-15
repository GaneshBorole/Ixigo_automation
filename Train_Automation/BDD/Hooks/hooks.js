// BDD/Hooks/hooks.js
const { Before, After, setDefaultTimeout } = require('@cucumber/cucumber');
const { launchBrowserContext, saveCucumberMedia } = require('../../utils/browserLauncher');
const { PageActionTrain } = require('../../tests/PageAction/PageActionTrain');
const { PageActionPnr } = require('../../tests/PageAction/PageActionPnr');
const { PageActionRunStatus } = require('../../tests/PageAction/PageActionRunStatus');
const { PageActionSeatAvail } = require('../../tests/PageAction/PageActionSeatAvail');
const { PageActionTrainByName } = require('../../tests/PageAction/PageActionTrainByName');

setDefaultTimeout(60 * 1000);

Before(async function () {
  const { browserName, browser, context, page } = await launchBrowserContext(this.parameters);
  this.browserName = browserName;
  this.browser = browser;
  this.context = context;
  this.page = page;
  this.trainAction = new PageActionTrain(this.page);
  this.pnrAction = new PageActionPnr(this.page);
  this.runAction = new PageActionRunStatus(this.page);
  this.seatAvailAction = new PageActionSeatAvail(this.page);
  this.trainByNameAction = new PageActionTrainByName(this.page);
});

After(async function (scenario) {
  await saveCucumberMedia(this, scenario);
  await this.browser?.close();
});
