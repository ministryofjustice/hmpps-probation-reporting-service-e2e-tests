import { Page, expect } from '@playwright/test';
import { commonFunctions } from '@utils/common-helpers';
import { uiTestData } from '@test-data/ui.test-data';

export const custodialOptions = [
  'A custodial sentence is possible or expected',
  'A custodial sentence is not being considered as the offence does not meet the custodial threshold',
  'The court has indicated a custodial sentence is not being considered',
] as const;

export class PsrSentencingProposalPage {
  constructor(
    public page: Page,
    private psrUUID = uiTestData.psrUUID,
  ) {}

  async openPsrSentencingProposalPage() {
    await this.page.goto(`${uiTestData.uiBaseUrl}/psr/${this.psrUUID}/sentencing-proposal`);
    await this.verifyPageControls();
  }

  async verifyPageControls() {
    await commonFunctions.verifyPageHeadingsByName(this.page, 'Sentencing proposal');
    for (const field of [
      'Enter the proposed sentence',
      'Explain your rationale for the proposed sentence',
      'Outline alternative sentencing options',
    ]) {
      await expect(this.page.getByRole('textbox', { name: field, exact: true })).toBeVisible();
    }
    for (const option of custodialOptions) {
      await expect(this.page.getByRole('radio', { name: option, exact: true })).toBeVisible();
    }
    await expect(this.page.getByRole('button', { name: 'Save and continue' })).toBeVisible();
  }

  async fillValidProposal() {
    await this.page.getByRole('textbox', { name: 'Enter the proposed sentence' }).fill('Proposal');
    await this.page
      .getByRole('textbox', { name: 'Explain your rationale for the proposed sentence' })
      .fill('Rationale');
    await this.page
      .getByRole('textbox', { name: 'Outline alternative sentencing options' })
      .fill('Alternatives');
    await commonFunctions.selectRadioButtonByName(this.page, custodialOptions[0]);
    await this.page
      .getByRole('textbox', { name: 'Explain the impact of a custodial sentence if relevant' })
      .fill('Impact');
  }

  async completePsrSentencingProposalPage() {
    await commonFunctions.verifyPageHeadingsByName(this.page, 'Sentencing proposal');
    await commonFunctions.fillTextInTextArea(
      this.page,
      4000,
      'Enter the proposed sentence',
      'readable',
    );
    await commonFunctions.fillTextInTextArea(
      this.page,
      20000,
      'Explain your rationale for the proposed sentence',
      'readable',
    );
    await commonFunctions.fillTextInTextArea(
      this.page,
      20000,
      'Outline alternative sentencing options',
      'readable',
    );
    await commonFunctions.selectRadioButtonByName(this.page, custodialOptions[0]);
    await commonFunctions.fillTextInTextArea(
      this.page,
      20000,
      'Explain the impact of a custodial sentence if relevant',
      'readable',
    );
  }

  async continueToSourcesOfInformationPage() {
    await commonFunctions.clickOnButtonByName(this.page, 'Save and continue');
    await commonFunctions.verifyPageHeadingsByName(this.page, 'Sources of information');
  }
}
