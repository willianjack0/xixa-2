# Leitor de print (OCR)

Usado só por `ler-print.js`, quando alguém coloca o print de um tweet no nãotwitter. Roda no aparelho da pessoa.

- `tesseract.min.js` e `worker.min.js`: [Tesseract.js](https://github.com/naptha/tesseract.js) 7.0.0, licença Apache-2.0
- `tesseract-core-simd-lstm.wasm.js`: tesseract.js-core, licença Apache-2.0
- `por.traineddata.gz`: português, `@tesseract.js-data/por` (4.0.0_best_int), licença MIT

Os arquivos são os do pacote, só sem a linha do mapa de código. Para atualizar, troque os quatro juntos.
