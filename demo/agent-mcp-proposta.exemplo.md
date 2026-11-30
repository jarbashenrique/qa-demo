**1) Causa raiz**
O `outerHTML` do formulário de login em https://www.saucedemo.com mostra o botão assim:
`<input class="submit-button btn_action" data-test="login-button" id="login-button" type="submit" value="Login">`

O teste procura `[data-test="login-btn"]`, que não existe na página. Por isso o erro é "element(s) not found". O `expect` fica em `openLogin` (linha 10), então os 5 testes falham no mesmo ponto, antes de qualquer lógica própria deles.

**2) Tipo de bug**
É bug do **TESTE**. O produto está correto e o seletor está errado. Não precisa mexer no produto.

**3) Diff mínimo** (`tests/broken.demo.spec.ts`)
O `login-btn` aparece em 3 lugares: linha 10 (`openLogin`), no `login()` e no TC02.

```diff
 async function openLogin(page: Page) {
   await page.goto(BASE_URL);
-  await expect(byTest(page, 'login-btn')).toBeVisible();
+  await expect(byTest(page, 'login-button')).toBeVisible();
 }
 ...
-  await byTest(page, 'login-btn').click();
+  await byTest(page, 'login-button').click();
 ...
-  await expect(byTest(page, 'login-btn')).toBeVisible();   // TC02
+  await expect(byTest(page, 'login-button')).toBeVisible();   // TC02
```

Só inspecionei a página de login. Os outros seletores (`inventory-container`, `error`, `shopping-cart-badge`, `checkout`, `complete-header` etc.) não foram conferidos. Depois da correção, TC02 a TC05 ainda podem falhar em outro seletor. Se isso acontecer, o próximo passo é repetir a inspeção naquela página.

Não editei nenhum arquivo. O `browser_evaluate` só leu o DOM.
