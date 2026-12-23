import { expect, test } from "@playwright/test";

test.describe("Capstone workspace", () => {
  test("shows all six milestones with upstream dependency labels and working anchor navigation", async ({
    page,
  }) => {
    await page.goto("/labs?tab=capstone");

    const overview = page.getByRole("list", { name: "Project milestones overview" });
    await expect(overview).toBeVisible();

    const stepLinks = overview.getByRole("link");
    await expect(stepLinks).toHaveCount(6);

    await expect(overview).toContainText("Step 1");
    await expect(overview).toContainText("Depends on Step 1");
    await expect(overview).toContainText("Depends on Step 1, Step 2");
    await expect(overview).toContainText("Depends on Step 2, Step 3");
    await expect(overview).toContainText("Depends on Step 2, Step 4");
    await expect(overview).toContainText("Depends on Step 1, Step 2, Step 3, Step 4, Step 5");

    // Navigate from overview to Step 4 and verify its section and Builds on link
    await stepLinks.nth(3).click();
    await expect(page).toHaveURL(/#cap-m4-safety-security$/);
    const step4 = page.locator("#cap-m4-safety-security");
    await expect(step4).toBeVisible();
    await expect(step4).toContainText("Builds on:");

    // Jump back to Step 2 using the traceability link inside Step 4
    await step4.getByRole("link", { name: "Step 2" }).click();
    await expect(page).toHaveURL(/#cap-m2-requirements$/);
    await expect(page.locator("#cap-m2-requirements")).toBeVisible();
  });
});

test.describe("Lesson predict-before-reveal", () => {
  test("hides Python output initially, reveals on click, and hides again cleanly", async ({
    page,
  }) => {
    // Wait for client hydration before triggering keyboard interaction on SSR HTML.
    await page.goto("/learn/keep-the-data-right/payments-and-ledgers", {
      waitUntil: "networkidle",
    });

    const revealButton = page.getByRole("button", { name: "Predict the output, then show it" });
    await expect(revealButton).toBeVisible();

    // Scope assertions to the output <samp> inside this run block so we don't match Python source strings.
    const runBlock = page.locator("figure").filter({
      has: page.getByRole("button", { name: /^(Predict the output, then show it|Hide output)$/ }),
    });
    const output = runBlock.locator("samp");

    // Output must not be visible before the learner reveals it
    await expect(output).toBeHidden();

    // Reveal output with keyboard Enter for accessibility check
    await revealButton.focus();
    await page.keyboard.press("Enter");
    await expect(output).toBeVisible();
    await expect(output).toContainText("duplicate ignored");
    await expect(output).toContainText("drift: 0");

    // Hide again and verify consistent state
    const hideButton = runBlock.getByRole("button", { name: "Hide output" });
    await expect(hideButton).toBeVisible();
    await hideButton.click();
    await expect(output).toBeHidden();
    await expect(revealButton).toBeVisible();

    // Re-reveal once more
    await revealButton.click();
    await expect(output).toBeVisible();
    await expect(output).toContainText("duplicate ignored");
  });
});
