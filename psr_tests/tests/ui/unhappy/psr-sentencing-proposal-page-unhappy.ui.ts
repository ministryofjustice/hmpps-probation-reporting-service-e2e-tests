import { commonFunctions } from '@utils/common-helpers';
import { expect, test } from '@fixtures/ui-auth-fixture';

const proposalField = 'Enter the proposed sentence';
const rationaleField = 'Explain your rationale for the proposed sentence';
const alternativesField = 'Outline alternative sentencing options';
const impactField = 'Explain the impact of a custodial sentence if relevant';

test.describe('Sentencing proposal page - unhappy paths', () => {
  test.describe.configure({ retries: 0 });

  test.beforeEach(async ({ psrSentencingProposalPage }) => {
    await psrSentencingProposalPage.openPsrSentencingProposalPage();
    await psrSentencingProposalPage.fillValidProposal();
  });

  test('shows errors when saving an empty page - @ui @regression @accessibility @sentencing-proposal', async ({
    page,
    makeAxeBuilder,
  }) => {
    await commonFunctions.fillTextInTextArea(page, '', proposalField);
    await commonFunctions.fillTextInTextArea(page, '', rationaleField);
    await commonFunctions.fillTextInTextArea(page, '', alternativesField);
    await commonFunctions.fillTextInTextArea(page, '', impactField);
    await page.locator('input[name="custodialSentenceConsideration"]').evaluateAll((radios) => {
      for (const radio of radios) {
        if (radio instanceof HTMLInputElement) radio.checked = false;
      }
    });
    await commonFunctions.clickOnButtonByName(page, 'Save and continue');

    await commonFunctions.verifyValidationError(page, 'proposedSentence', proposalField);
    await commonFunctions.verifyValidationError(page, 'proposedSentenceRationale', rationaleField);
    await commonFunctions.verifyValidationError(
      page,
      'alternativeSentencingOptions',
      alternativesField,
    );
    await commonFunctions.verifyValidationError(
      page,
      'custodialSentenceConsideration',
      'Select the button that best describes the possibility of a custodial sentence if relevant',
    );
    await commonFunctions.verifyNoAccessibilityViolations(makeAxeBuilder);
  });

  test('shows an error when the custodial impact is empty - @ui @regression @accessibility @sentencing-proposal', async ({
    page,
    makeAxeBuilder,
  }) => {
    await commonFunctions.fillTextInTextArea(page, '', impactField);
    await commonFunctions.clickOnButtonByName(page, 'Save and continue');
    await commonFunctions.verifyValidationError(
      page,
      'custodialSentenceImpact',
      'Explain the impact of a custodial sentence',
    );
    await commonFunctions.verifyNoAccessibilityViolations(makeAxeBuilder);
  });

  test('shows errors when answers exceed the character limits - @ui @regression @accessibility @sentencing-proposal', async ({
    page,
    makeAxeBuilder,
  }) => {
    const proposal = await commonFunctions.fillTextInTextArea(
      page,
      'a'.repeat(4001),
      proposalField,
    );
    const rationale = await commonFunctions.fillTextInTextArea(
      page,
      'a'.repeat(20001),
      rationaleField,
    );
    const alternatives = await commonFunctions.fillTextInTextArea(
      page,
      'a'.repeat(20001),
      alternativesField,
    );
    const impact = await commonFunctions.fillTextInTextArea(page, 'a'.repeat(20001), impactField);
    await commonFunctions.clickOnButtonByName(page, 'Save and continue');

    await commonFunctions.verifyValidationError(
      page,
      'proposedSentence',
      'Sentencing proposal must be 4,000 characters or less',
      proposal,
    );
    await commonFunctions.verifyValidationError(
      page,
      'proposedSentenceRationale',
      'Rationale for the proposed sentence must be 20,000 characters or less',
      rationale,
    );
    await commonFunctions.verifyValidationError(
      page,
      'alternativeSentencingOptions',
      'Alternative sentencing options must be 20,000 characters or less',
      alternatives,
    );
    await commonFunctions.verifyValidationError(
      page,
      'custodialSentenceImpact',
      'Impact of a custodial sentence must be 20,000 characters or less',
      impact,
    );
    for (const field of [
      'proposedSentence',
      'proposedSentenceRationale',
      'alternativeSentencingOptions',
    ]) {
      const warning = page.locator(`#${field}-info`);
      await expect(warning).toBeVisible();
      await expect(warning).toHaveText('You have 1 characters too many');
    }
    await commonFunctions.verifyNoAccessibilityViolations(makeAxeBuilder);
  });

  test('shows character count warnings while typing - @ui @regression @accessibility @sentencing-proposal', async ({
    page,
    makeAxeBuilder,
  }) => {
    await commonFunctions.fillTextInTextArea(page, 'a'.repeat(3999), proposalField);
    await commonFunctions.verifyCharacterCountMessage(
      page,
      'proposedSentence',
      'You have 1 characters remaining',
    );
    await commonFunctions.fillTextInTextArea(page, 'a'.repeat(19999), rationaleField);
    await commonFunctions.verifyCharacterCountMessage(
      page,
      'proposedSentenceRationale',
      'You have 1 characters remaining',
    );
    await commonFunctions.fillTextInTextArea(page, 'a'.repeat(19999), alternativesField);
    await commonFunctions.verifyCharacterCountMessage(
      page,
      'alternativeSentencingOptions',
      'You have 1 characters remaining',
    );

    await commonFunctions.fillTextInTextArea(page, 'a'.repeat(4001), proposalField);
    await commonFunctions.verifyCharacterCountMessage(
      page,
      'proposedSentence',
      'You have 1 characters too many',
    );
    await commonFunctions.fillTextInTextArea(page, 'a'.repeat(20001), rationaleField);
    await commonFunctions.verifyCharacterCountMessage(
      page,
      'proposedSentenceRationale',
      'You have 1 characters too many',
    );
    await commonFunctions.fillTextInTextArea(page, 'a'.repeat(20001), alternativesField);
    await commonFunctions.verifyCharacterCountMessage(
      page,
      'alternativeSentencingOptions',
      'You have 1 characters too many',
    );
    await commonFunctions.verifyNoAccessibilityViolations(makeAxeBuilder);
  });
});
