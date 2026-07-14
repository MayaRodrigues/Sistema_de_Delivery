# Sabor Express

Aplicativo de delivery com fluxo completo para cliente, cozinha, entregador e admin.

## Funcionalidades implementadas

- Cadastro, login e sessão
- Cardápio com categorias e produtos
- Carrinho e checkout
- Pedidos com acompanhamento de status
- Cozinha com fila de pedidos e avanço de status
- Entregador com lista de entregas e atualização de status

## Como executar

1. Instale as dependências:
   ```bash
   npm install
   ```
2. Inicie o Expo:
   ```bash
   npx expo start --clear
   ```
3. Abra o Expo Go no celular e escaneie o QR code.

## Estrutura principal

- src/app: telas e rotas do app
- src/components: componentes reutilizáveis
- src/services: regras de negócio
- src/repositories: acesso ao banco SQLite
- src/stores: estado global

## Observações

- O app usa Expo Router e SQLite local.
- O fluxo de status é governado pela máquina de estados em src/services/statusPedido.ts.
