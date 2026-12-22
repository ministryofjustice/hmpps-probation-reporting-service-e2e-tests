import { signIn, signOut, test } from '@fixtures/ui-auth-fixture';
import { commonFunctions } from '@utils/common-helpers';

const pageName = 'Sentencing proposal';
const proposalField = 'Enter the proposed sentence';

test.describe('Sentencing proposal page - happy paths', () => {
  test.describe.configure({ retries: 0 });

  test.beforeEach(async ({ psrSentencingProposalPage }) => {
    await psrSentencingProposalPage.openPsrSentencingProposalPage();
  });

  test('fill the fields and continue to Sources of information - @smoke @ui @regression @accessibility @sentencing-proposal', async ({
    page,
    psrSentencingProposalPage,
    makeAxeBuilder,
  }) => {
    await commonFunctions.fillTextInTextArea(page, 4000, proposalField);
    await commonFunctions.fillTextInTextArea(
      page,
      20000,
      'Explain your rationale for the proposed sentence',
    );
    await commonFunctions.fillTextInTextArea(page, 20000, 'Outline alternative sentencing options');
    await commonFunctions.selectRadioButtonByName(
      page,
      'A custodial sentence is possible or expected',
    );
    await commonFunctions.fillTextInTextArea(
      page,
      20000,
      'Explain the impact of a custodial sentence if relevant',
    );

    await commonFunctions.verifyNoAccessibilityViolations(makeAxeBuilder);
    await psrSentencingProposalPage.continueToSourcesOfInformationPage();
  });

  test('autosaves when using side navigation - @ui @regression @autosave @sentencing-proposal', async ({
    page,
  }) => {
    const text = `Sentencing proposal saved on navigation ${Date.now()}`;
    await commonFunctions.fillTextInTextArea(page, text, proposalField);
    await commonFunctions.clickOnLinkByName(page, 'Sources of information');
    await commonFunctions.clickOnLinkByName(page, pageName);
    await commonFunctions.verifyTextIsPersisted(page, pageName, proposalField, text);
  });

  test('saves when selecting Save and continue - @ui @regression @autosave @sentencing-proposal', async ({
    page,
    psrSentencingProposalPage,
  }) => {
    await psrSentencingProposalPage.fillValidProposal();
    const text = `Sentencing proposal saved on continue ${Date.now()}`;
    await commonFunctions.fillTextInTextArea(page, text, proposalField);
    await psrSentencingProposalPage.continueToSourcesOfInformationPage();
    await commonFunctions.clickOnLinkByName(page, pageName);
    await commonFunctions.verifyTextIsPersisted(page, pageName, proposalField, text);
  });

  test('autosaves after 15 seconds of inactivity - @ui @regression @autosave @sentencing-proposal', async ({
    page,
  }) => {
    await commonFunctions.verifyTextAreaAutoSavesAfterInactivity(
      page,
      proposalField,
      pageName,
      `Sentencing proposal saved after inactivity ${Date.now()}`,
    );
  });

  test('autosaves when signing out - @ui @regression @autosave @sentencing-proposal', async ({
    page,
    psrSentencingProposalPage,
  }) => {
    const text = `Sentencing proposal saved on sign out ${Date.now()}`;
    await commonFunctions.fillTextInTextArea(page, text, proposalField);
    await signOut(page);
    await signIn(page);
    await psrSentencingProposalPage.openPsrSentencingProposalPage();
    await commonFunctions.verifyTextIsPersisted(page, pageName, proposalField, text);
  });
});
