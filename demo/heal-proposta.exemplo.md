**(1) Causa raiz:** o seletor `[data-test="login-btn"]` não existe. No SauceDemo o botão é `data-test="login-button"`. O `openLogin` falha no `expect(...).toBeVisible()` antes de qualquer ação, então os 5 testes caem pelo mesmo motivo. O TC01 e o TC02 têm a mesma falha, só não aparecem no trecho que você colou.

**(2) Bug do teste, não do produto.** O erro é "element(s) not found" na própria página de login, e o resto dos seletores (`username`, `password`, `error`, `checkout`, etc.) bate com o app. Não rodei o teste depois da correção, e o `login-button` vem do que conheço do site, não de uma inspeção ao vivo.

**(3) Diff mínimo** (3 ocorrências de `login-btn`):

```diff
 async function openLogin(page: Page) {
   await page.goto(BASE_URL);
-  await expect(byTest(page, 'login-btn')).toBeVisible();
+  await expect(byTest(page, 'login-button')).toBeVisible();
 }
 
 async function login(page: Page, username: string, password: string) {
   await openLogin(page);
   await byTest(page, 'username').fill(username);
   await byTest(page, 'password').fill(password);
-  await byTest(page, 'login-btn').click();
+  await byTest(page, 'login-button').click();
 }
@@ TC02
-    await expect(byTest(page, 'login-btn')).toBeVisible();
+    await expect(byTest(page, 'login-button')).toBeVisible();
```

Se quiser, aplico no arquivo e rodo a suíte para confirmar.
