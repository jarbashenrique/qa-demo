import { test, expect, Page } from '@playwright/test';

const BASE_URL = 'https://www.saucedemo.com';
const PASSWORD = 'secret_sauce';

const byTest = (page: Page, id: string) => page.locator(`[data-test="${id}"]`);

async function openLogin(page: Page) {
  await page.goto(BASE_URL);
  await expect(byTest(page, 'login-button')).toBeVisible();
}

async function login(page: Page, username: string, password: string) {
  await openLogin(page);
  await byTest(page, 'username').fill(username);
  await byTest(page, 'password').fill(password);
  await byTest(page, 'login-button').click();
}

async function loginAsStandardUser(page: Page) {
  await login(page, 'standard_user', PASSWORD);
  await expect(page).toHaveURL(/\/inventory\.html$/);
  await expect(byTest(page, 'inventory-container')).toBeVisible();
}

test.describe('SauceDemo', () => {
  test('TC01 - Login válido com standard_user', async ({ page }) => {
    await login(page, 'standard_user', PASSWORD);

    await expect(page).toHaveURL(/\/inventory\.html$/);
    await expect(byTest(page, 'inventory-container')).toBeVisible();
  });

  test('TC02 - Bloquear login de locked_out_user', async ({ page }) => {
    await login(page, 'locked_out_user', PASSWORD);

    await expect(byTest(page, 'error')).toBeVisible();
    await expect(byTest(page, 'error')).toContainText('Sorry, this user has been locked out.');
    await expect(page).not.toHaveURL(/inventory\.html/);
    await expect(byTest(page, 'login-button')).toBeVisible();
  });

  test('TC03 - Exibir erro em login com senha errada', async ({ page }) => {
    await login(page, 'standard_user', 'senha_errada');

    await expect(byTest(page, 'error')).toBeVisible();
    await expect(byTest(page, 'error')).toContainText(
      'Username and password do not match any user in this service'
    );
    await expect(page).not.toHaveURL(/inventory\.html/);
  });

  test('TC04 - Adicionar produtos ao carrinho', async ({ page }) => {
    await loginAsStandardUser(page);

    await byTest(page, 'add-to-cart-sauce-labs-backpack').click();
    await byTest(page, 'add-to-cart-sauce-labs-bike-light').click();

    await expect(byTest(page, 'shopping-cart-badge')).toHaveText('2');

    await byTest(page, 'shopping-cart-link').click();
    await expect(page).toHaveURL(/\/cart\.html$/);

    await expect(byTest(page, 'inventory-item-name')).toHaveText([
      'Sauce Labs Backpack',
      'Sauce Labs Bike Light',
    ]);
  });

  test('TC05 - Finalizar compra informando nome e CEP e receber confirmação', async ({ page }) => {
    await loginAsStandardUser(page);

    await byTest(page, 'add-to-cart-sauce-labs-backpack').click();
    await byTest(page, 'shopping-cart-link').click();
    await expect(page).toHaveURL(/\/cart\.html$/);

    await byTest(page, 'checkout').click();
    await expect(page).toHaveURL(/\/checkout-step-one\.html$/);

    await byTest(page, 'firstName').fill('Maria');
    await byTest(page, 'lastName').fill('Silva');
    await byTest(page, 'postalCode').fill('01001000');
    await byTest(page, 'continue').click();

    await expect(page).toHaveURL(/\/checkout-step-two\.html$/);
    await byTest(page, 'finish').click();

    await expect(byTest(page, 'complete-header')).toBeVisible();
    await expect(byTest(page, 'complete-header')).toHaveText('Thank you for your order!');
    await expect(byTest(page, 'back-to-products')).toBeVisible();
  });
});
