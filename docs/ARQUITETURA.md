# Arquitetura — Sabor Express

Aplicativo de delivery para uma rede regional de restaurantes.
Projeto da disciplina de Desenvolvimento Mobile. Banco de dados 100% local (SQLite).

## 1. Stack e decisões técnicas

| Área             | Escolha             | Justificativa                                                                                                                                                                              |
| ---------------- | ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Roteamento       | **Expo Router**     | Construído sobre o React Navigation, então não há perda de recursos. Ganha-se roteamento por arquivos, deep linking, rotas tipadas e **grupos de rotas**, que isolam cada papel (`(cliente)`, `(admin)`, `(cozinha)`, `(entregador)`) com um layout-guarda próprio. |
| Estado global    | **Zustand**         | O Context API re-renderiza todos os consumidores a cada mudança. O carrinho muda a cada toque e é lido em várias telas simultaneamente. Com Zustand usamos seletores (`useCartStore(s => s.itens.length)`), então o badge só re-renderiza quando a contagem muda. Também é acessível fora da árvore React (guardas de rota). |
| UI               | **React Native Paper** | O requisito é Material Design. Paper é a implementação de referência do MD3: tema, elevação, tipografia, `Snackbar`, `Dialog`, `Portal`, acessibilidade. NativeWind entrega apenas estilos utilitários — exigiria reimplementar o Material Design do zero. |
| Banco            | **expo-sqlite**     | Requisito do projeto. API assíncrona, transações e migrations versionadas via `PRAGMA user_version`.                                                                                        |
| Sessão           | **expo-secure-store** | Guarda apenas id + papel do usuário logado, criptografado pelo SO (Keychain/Keystore). Nunca a senha.                                                                                     |
| Senhas           | **expo-crypto**     | `SHA-256(salt + senha)` com salt aleatório por usuário. Senha jamais em texto plano no banco.                                                                                               |
| Formulários      | **React Hook Form + Zod** | Validação declarativa, tipada e reaproveitável entre formulário e camada de serviço.                                                                                                  |
| HTTP             | Axios — **não instalado** | O banco é local. Instalar um cliente HTTP sem backend seria dependência morta. A camada de `services` isola o acesso a dados, então migrar para API no futuro é uma implementação nova, não uma refatoração. |

## 2. Camadas

Dependência **unidirecional**, respeitando o Princípio da Inversão de Dependência (SOLID):

```
UI (app/ + components/)   telas e componentes de apresentação
        ↓
stores/ + hooks/          estado de aplicação (Zustand, hooks de tela)
        ↓
services/                 REGRAS DE NEGÓCIO
        ↓                 (total do pedido, transição de status, cupom, permissões)
repositories/             acesso a dados: SQL puro, CRUD, zero regra de negócio
        ↓
database/                 driver expo-sqlite, migrations, seed
```

Duas regras invioláveis:

1. **`services` nunca escreve SQL.**
2. **`repositories` nunca decide nada.**

Os repositórios são expostos por interfaces (`IProdutoRepository`) e injetados nos serviços — é o que torna a regra de negócio testável e o banco substituível.

## 3. Estrutura de pastas

```
src/
├── app/                  # Expo Router (arquivo = rota)
│   ├── _layout.tsx       # providers globais: Paper, SQLite, Auth
│   ├── index.tsx         # splash + redirecionamento por papel
│   ├── (auth)/           # login, cadastro, esqueci-senha
│   ├── (cliente)/        # home, produto, carrinho, checkout, pedidos, perfil
│   ├── (admin)/          # dashboard e CRUDs
│   ├── (cozinha)/        # fila de pedidos
│   └── (entregador)/     # entregas
├── components/
│   ├── ui/               # Button, Input, Card, Badge, Loading, Empty, SearchBar
│   └── domain/           # ProductCard, CartItem, OrderStatusBadge
├── database/             # client, migrations/, seed
├── repositories/         # acesso a dados por entidade
├── services/             # regras de negócio
├── stores/               # authStore, cartStore
├── hooks/                # hooks reutilizáveis
├── types/                # entidades e enums
├── validations/          # schemas Zod
├── constants/            # configurações e textos
├── theme/                # tema MD3 + paleta
└── utils/                # formatadores e helpers
```

## 4. Identidade visual

| Papel              | Hex       | Uso                                     |
| ------------------ | --------- | --------------------------------------- |
| Primary            | `#D93025` | Marca, botões principais, badge do carrinho |
| Secondary          | `#F9A825` | Promoções, estrelas de avaliação        |
| Tertiary / Sucesso | `#2E7D32` | Pedido entregue, confirmações           |
| Error              | `#B3261E` | Erros e cancelamento                    |
| Surface            | `#FFFBFE` | Cards                                   |
| Background         | `#F7F5F5` | Fundo das telas                         |
| On-surface         | `#1C1B1F` | Texto                                   |

Cor nunca é decorativa: verde só significa sucesso, vermelho só significa marca/erro.
Fonte única de verdade: [`src/theme/colors.ts`](../src/theme/colors.ts).

## 5. Máquina de estados do pedido

```
PENDENTE ──> CONFIRMADO ──> EM_PREPARO ──> PRONTO ──> SAIU_PARA_ENTREGA ──> ENTREGUE
    │             │              │            │
    └─────────────┴──────────────┴────────────┴──────> CANCELADO   (ENTREGUE não cancela)
```

As transições são validadas em um único ponto — `PedidoService.alterarStatus` — que também verifica o papel do usuário. Nenhuma tela altera status diretamente.
