import assert from "node:assert/strict";
import test, { after, before } from "node:test";
import { unstable_dev } from "wrangler";

let worker;
before(async () => {
  worker = await unstable_dev("dist/server/index.js", {
    config: "dist/server/wrangler.json",
    local: true,
    logLevel: "error",
    persist: false,
    bundle: false,
    experimental: { disableExperimentalWarning: true, watch: false },
  });
});
after(async () => worker?.stop());

function render(pathname = "/") {
  return worker.fetch(pathname, { headers: { accept: "text/html" } });
}
test("home tem a nova jornada pública e navegação", async () => { const response = await render(); assert.equal(response.status, 200); const html = await response.text(); assert.match(html, /Não sei por onde começar/); assert.match(html, /Comece aqui/); assert.match(html, />Entrar</); assert.doesNotMatch(html, /Meu progresso/); assert.doesNotMatch(html, /pitagoricos\.org\.br/); assert.doesNotMatch(html, /codex-preview|Building your site|react-loading-skeleton/); assert.match(html, /lang="pt-BR"/); });
test("renderiza todas as rotas públicas esperadas", async () => { for (const pathname of ["/", "/comece", "/olimpiadas", "/olimpiadas/oba", "/olimpiadas/obmep", "/olimpiadas/onc", "/materiais", "/entrar", "/cadastro", "/recuperar-senha", "/auth/callback", "/sobre"]) { const response = await render(pathname); assert.equal(response.status, 200, pathname); const html = await response.text(); assert.match(html, /Projeto Pitagóricos|Pitagóricos/, pathname); } });
test("rota legada /estude permanece funcional", async () => { const response = await render("/estude"); assert.equal(response.status, 200); assert.match(await response.text(), /mesma experiência de Comece aqui/); });
