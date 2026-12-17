# Saldo do Mês para Android

Planilha mensal em português com despesas recorrentes. Interface em React e TypeScript, aplicativo Tauri 2 e gravação local em SQLite pelo Rust. A versão de navegador usa armazenamento local separado. Não há sincronização entre as duas versões.

## Uso

1. Defina a renda do mês. Toque nas setas para navegar e no nome do mês para voltar ao atual.
2. Em Gastos avulsos, informe o nome e o valor de cada compra.
3. Em Despesas fixas, use as sugestões ou digite outro nome. Cada lançamento se repete a partir do mês selecionado.
4. O lápis edita o valor. A lixeira permite encerrar a recorrência no mês selecionado. Meses anteriores e alterações já programadas para datas posteriores são preservados.

O saldo previsto desconta todos os gastos cadastrados, inclusive as despesas fixas. Não lance a mesma despesa nas duas abas. A renda é independente a cada mês. O app não diferencia contas pagas e pendentes. Remover o aplicativo ou limpar os dados pode apagar o histórico.

## Testes e navegador

Use Node.js 22.23 ou compatível e npm.

```sh
npm ci
npm test
npm run build
```

Abra dist/index.html no navegador. Para testar a interface com Playwright e Microsoft Edge instalados, execute `node tests/browser.cjs`. A captura dos testes usa dados fictícios.

## Android ARM64

Requer Java 21, SDK Android 37, NDK, Rust e variáveis ANDROID_HOME, NDK_HOME e JAVA_HOME configuradas. Após instalar as dependências do front-end, execute os comandos abaixo na primeira compilação.

```sh
rustup target add aarch64-linux-android
npm run tauri android init -- --ci --skip-targets-install
npm run tauri icon -- icon.svg
node prepare-android.mjs
npm run tauri android build -- --debug --apk --target aarch64 --ci
```

O APK de depuração é para testes. Para publicar é necessário preparar a assinatura de distribuição e gerar o pacote AAB. A versão de produção tem um identificador separado e não importa dados de teste.

## Versão 0.3.0

Use Cartões para definir apelido, limite e vencimento. O mês da primeira fatura é selecionado manualmente. A divisão é em centavos, com a diferença nas primeiras parcelas. A estimativa de limite presume quitação das faturas anteriores. Alterar uma compra afeta todas as suas parcelas. Metas têm saldo próprio e não movimentam a renda. A aba Gráficos compara o mês selecionado com os cinco anteriores.

Execute `node tests/features.cjs` após a compilação web para testar os fluxos com Playwright. A variável TEST_NATIVE_VIEW=1 simula o transporte de dados do Tauri no Edge. O teste não executa SQLite nem substitui um teste Android.

Para gerar o bundle de produção, execute `npm run tauri android build -- --aab --target aarch64 --ci`. Assine com a chave de upload do desenvolvedor, armazenada fora do projeto. O repositório não contém chaves.
