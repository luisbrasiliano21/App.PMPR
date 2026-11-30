# Missão PMPR: como colocar o app no ar de graça e instalar no celular e no tablet

O app é um **PWA** (aplicativo web instalável). Você publica uma única vez em um site gratuito, abre o link
no celular e no tablet e escolhe "Instalar". Ele ganha ícone na tela inicial, abre em tela cheia e **funciona sem internet**.

> **Seus dados não vão para a internet.** Eles ficam salvos dentro de cada aparelho. O site serve só para
> entregar o app. Para levar os dados de um aparelho para outro, use **Mais → Configurações → Backup**.

---

## Opção 1 (recomendada): GitHub Pages, grátis e permanente

Não precisa instalar nada no computador. Tudo é feito pelo navegador.

### 1. Crie a conta
1. Acesse **https://github.com** e clique em **Sign up**.
2. Crie a conta gratuita e confirme o e-mail.

### 2. Crie o repositório (a "pasta" do app)
1. Logado, clique no **+** no canto superior direito e depois em **New repository**.
2. Em **Repository name**, digite: `missao-pmpr`
3. Marque **Public**. O GitHub Pages grátis exige isso. Só o código do app fica visível, **seus estudos não**.
4. Clique em **Create repository**.

### 3. Envie os arquivos
1. Na página do repositório recém-criado, clique no link **uploading an existing file**.
2. Abra no computador a pasta `App.PMPR`, selecione **tudo o que está dentro dela** e arraste para a página:
   - `index.html`
   - `manifest.webmanifest`
   - `sw.js`
   - pasta `css`
   - pasta `js`
   - pasta `icons`
   - (o arquivo `COMO_PUBLICAR.md` é opcional)
3. Espere carregar e clique em **Commit changes**.

> Use o Chrome ou o Edge para arrastar pastas. Se as pastas não forem enviadas, entre no repositório,
> clique em **Add file → Upload files** e repita o envio para cada pasta.

### 4. Ative o site
1. No repositório, abra **Settings** (engrenagem) e depois **Pages** no menu lateral.
2. Em **Build and deployment → Source**, escolha **Deploy from a branch**.
3. Em **Branch**, selecione `main` e a pasta `/ (root)`, depois clique em **Save**.
4. Espere de 1 a 3 minutos e atualize a página. Vai aparecer o seu link, por exemplo:
   **`https://SEU-USUARIO.github.io/missao-pmpr/`**

Pronto: o app está no ar. 🎉

---

## Opção 2: Netlify Drop, ainda mais rápido

1. Acesse **https://app.netlify.com/drop** e crie uma conta gratuita (pode entrar com o Google).
2. Arraste a **pasta `App.PMPR` inteira** para a área indicada.
3. Em poucos segundos ele mostra um link do tipo `https://nome-aleatorio.netlify.app`.
   Em **Site configuration → Change site name** você pode trocar o nome, por exemplo para `missao-pmpr`.

---

## Instalar no celular e no tablet

### Android (Chrome)
1. Abra o seu link no **Chrome**.
2. Toque no menu **⋮** e depois em **Instalar app** (ou "Adicionar à tela inicial").
3. O ícone ⭐ PMPR aparece junto com os seus outros apps.

### iPhone / iPad (Safari)
1. Abra o link no **Safari**. Precisa ser o Safari.
2. Toque no botão **Compartilhar** (quadrado com seta para cima).
3. Toque em **Adicionar à Tela de Início** e depois em **Adicionar**.

### Tablet Android
Faça o mesmo que no celular Android. No tablet, o app mostra um menu lateral e mais gráficos lado a lado.

---

## Passar os dados entre celular e tablet

Cada aparelho guarda os próprios dados. Para sincronizar:

1. No aparelho em que você mais registra (por exemplo, o celular): **Mais → Configurações → Exportar backup**.
   No celular, abre a tela de compartilhar: mande para você mesmo no WhatsApp, no Google Drive ou por e-mail.
2. No outro aparelho: **Mais → Configurações → Importar backup** e escolha o arquivo.
   ⚠️ A importação **substitui** os dados daquele aparelho.

Dica: escolha **um aparelho principal** para registrar e faça um backup por semana, mesmo que use um aparelho só.
Se o celular estragar ou for trocado, você não perde nada.

---

## Atualizar o app no futuro

Se quiser mudar algum arquivo (por exemplo, editar matérias padrão no `js/app.js`):

1. Abra `sw.js` e aumente a versão do cache: `missao-pmpr-v1` vira `missao-pmpr-v2`.
2. No GitHub, entre no repositório, use **Add file → Upload files**, envie os arquivos alterados e clique em **Commit**.
3. Nos aparelhos, feche o app e abra de novo, duas vezes. A versão nova é baixada automaticamente.

Seus dados **não** são apagados quando o app é atualizado.

---

## Testar no computador antes de publicar (opcional)

Basta dar dois cliques no `index.html`. O app abre no navegador e funciona, mas só instala e roda offline
depois de publicado com `https://`.
