# Sabor Express

Aplicativo de delivery completo com fluxo para cliente, cozinha, entregador e administrador.

## Funcionalidades implementadas

### Cliente
- Cadastro, login e recuperação de senha
- Cardápio com categorias e produtos
- Carrinho de compras
- Checkout com formas de pagamento
- Pedidos com acompanhamento de status em tempo real
- Histórico de pedidos
- Avaliação de pedidos e entregadores
- Gerenciamento de perfil e endereço

### Cozinha
- Fila de pedidos por status
- Avanço de status (Pendente → Confirmado → Em Preparo → Pronto)
- Visualização de detalhes dos pedidos

### Entregador
- Lista de entregas atribuídas
- Atualização de status (Pronto → Saiu para Entrega → Entregue)
- Visualização de detalhes das entregas

### Administrador
- Dashboard com métricas do negócio
- CRUD completo de Produtos
- CRUD completo de Categorias
- CRUD completo de Promoções
- CRUD completo de Cupons

## Como executar

1. Instale as dependências:
   ```bash
   npm install
   ```
2. No Windows, selecione a versão do Node (recomendado: 20.19.0):
   ```powershell
   nvm use 20.19.0
   ```
   Se aparecer `nvm não é reconhecido`, feche e abra um novo PowerShell.
   Se ainda assim não funcionar, use o executável direto:
   ```powershell
   & "C:\Users\pmaya\AppData\Local\nvm\nvm.exe" use 20.19.0
   ```
3. Inicie o Expo:
   ```bash
   npx expo start --clear
   ```
4. Abra o Expo Go no celular e escaneie o QR code.

## Estrutura principal

- `src/app`: telas e rotas do app (Expo Router)
- `src/components`: componentes reutilizáveis (UI e domínio)
- `src/services`: regras de negócio (Service Layer)
- `src/repositories`: acesso ao banco SQLite (Repository Pattern)
- `src/stores`: estado global (Zustand)
- `src/validations`: schemas de validação (Zod)
- `src/types`: tipos TypeScript e enums
- `src/theme`: tema e estilos globais

## Arquitetura

O projeto segue os princípios SOLID e utiliza:
- **Repository Pattern**: isolamento do acesso a dados
- **Service Layer**: encapsulamento de regras de negócio
- **Custom Hooks**: composição de serviços e repositórios
- **Zustand**: gerenciamento de estado global
- **Zod**: validação de dados em runtime
- **Expo Router**: navegação baseada em arquivos
- **SQLite**: banco de dados local

## Observações

- O app usa Expo Router e SQLite local.
- O fluxo de status é governado pela máquina de estados em `src/services/statusPedido.ts`.
- A documentação detalhada da arquitetura está em `docs/ARQUITETURA.md`.
- Os casos de uso estão documentados em `docs/CASOS_DE_USO.md`.

## Usuários de teste

O seed inicial cria usuários para teste:
- **Cliente**: cliente@sabor.com / senha123
- **Cozinha**: cozinha@sabor.com / senha123
- **Entregador**: entregador@sabor.com / senha123
- **Admin**: admin@sabor.com / senha123

