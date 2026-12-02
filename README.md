# BRAVO — site para barbearias (ReVit Studio)

Site de barbearia com **agendamento online**, **loja de produtos** e **painel da barbearia** (`/admin`).

## Para usar com outra barbearia
Edite só `src/config.ts`: nome, endereço, WhatsApp, horários, serviços, equipe e produtos.
Fotos ficam em `public/images/`.

## O que tem
- Agendamento em 4 passos (serviço → barbeiro → dia e hora → dados), com horários ocupados bloqueados e confirmação pelo WhatsApp.
- Loja com sacola, retirada na barbearia ou entrega, e pedido finalizado pelo WhatsApp.
- Painel `/admin` com agenda semanal, clientes, serviços, barbeiros e **produtos** (nome, preço, foto, estoque, pausar/excluir). O que for alterado na aba Produtos aparece na loja do site na hora. Os horários marcados no site aparecem no painel (dados salvos no navegador — demonstração).

## Rodar
```
npm install
npm run dev
```
