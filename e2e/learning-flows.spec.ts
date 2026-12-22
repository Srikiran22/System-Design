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
    await page.goto("/learn/keep-the-data-right/payments-and-ledgers");

    const revealButton = page.getByRole("button", { name: "Predict the output, then show it" });
    await expect(revealButton).toBeVisible();

    // Output must not be visible before the learner reveals it
    await expect(page.getByText("duplicate ignored")).not.toBeVisible();

    // Reveal output with keyboard Enter for accessibility check
    await revealButton.focus();
    await page.keyboard.press("Enter");
    await expect(page.getByText("duplicate ignored")).toBeVisible();
    await expect(page.getByText("drift: 0")).toBeVisible();

    // Hide again and verify consistent state
    const hideButton = page.getByRole("button", { name: "Hide output" });
    await expect(hideButton).toBeVisible();
    await hideButton.click();
    await expect(page.getByText("duplicate ignored")).not.toBeVisible();
    await expect(revealButton).toBeVisible();

    // Re-reveal once more
    await revealButton.click();
    await expect(page.getByText("duplicate ignored")).toBeVisible();
  });
});
