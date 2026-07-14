# Casos de uso e regras de negócio — Sabor Express

## 1. Atores

| Ator             | Descrição                                                       |
| ---------------- | --------------------------------------------------------------- |
| **Cliente**      | Consumidor final. Navega no cardápio, faz e acompanha pedidos.   |
| **Cozinha**      | Operador do restaurante. Prepara os pedidos e evolui o status.   |
| **Entregador**   | Responsável pela entrega dos pedidos atribuídos a ele.           |
| **Administrador**| Gerencia catálogo, promoções, cupons e acompanha o dashboard.    |

## 2. Casos de uso por ator

### Cliente

| ID     | Caso de uso            | Pré-condição                    |
| ------ | ---------------------- | ------------------------------- |
| UC-01  | Cadastrar-se           | E-mail ainda não cadastrado     |
| UC-02  | Fazer login            | Conta existente                 |
| UC-03  | Recuperar senha (simulada) | Conta existente             |
| UC-04  | Editar perfil          | Autenticado                     |
| UC-05  | Visualizar cardápio    | —                               |
| UC-06  | Pesquisar produtos     | —                               |
| UC-07  | Filtrar por categoria  | —                               |
| UC-08  | Ver detalhes do produto| Produto ativo                   |
| UC-09  | Adicionar ao carrinho (quantidade + observação) | —          |
| UC-10  | Alterar quantidade / remover item | Item no carrinho     |
| UC-11  | Aplicar cupom          | Cupom ativo e dentro da validade|
| UC-12  | Finalizar pedido       | Autenticado, carrinho com ≥ 1 item, endereço e forma de pagamento |
| UC-13  | Acompanhar status      | Pedido próprio                  |
| UC-14  | Ver histórico          | Autenticado                     |
| UC-15  | Cancelar pedido        | Status `PENDENTE` ou `CONFIRMADO` |
| UC-16  | Avaliar pedido e entregador | Pedido `ENTREGUE` e ainda não avaliado |

### Cozinha

| ID     | Caso de uso                   | Transições permitidas                                     |
| ------ | ----------------------------- | --------------------------------------------------------- |
| UC-17  | Visualizar pedidos pendentes  | —                                                         |
| UC-18  | Evoluir status do pedido      | `PENDENTE→CONFIRMADO→EM_PREPARO→PRONTO→SAIU_PARA_ENTREGA` |

### Entregador

| ID     | Caso de uso                | Regra                                                        |
| ------ | -------------------------- | ------------------------------------------------------------ |
| UC-19  | Visualizar entregas        | Somente entregas atribuídas a ele                            |
| UC-20  | Evoluir status da entrega  | `PRONTO→SAIU_PARA_ENTREGA` e `SAIU_PARA_ENTREGA→ENTREGUE`    |

### Administrador

| ID     | Caso de uso                                    |
| ------ | ---------------------------------------------- |
| UC-21  | CRUD de produtos                               |
| UC-22  | CRUD de categorias                             |
| UC-23  | CRUD de promoções                              |
| UC-24  | CRUD de cupons                                 |
| UC-25  | Dashboard (pedidos do dia, faturamento, top produtos) |
| UC-26  | Visualizar todos os pedidos                    |

## 3. Regras de negócio

| ID     | Regra                                                                                     |
| ------ | ----------------------------------------------------------------------------------------- |
| RN-01  | Apenas clientes autenticados realizam pedidos.                                             |
| RN-02  | Um pedido deve conter pelo menos um item.                                                  |
| RN-03  | `total = subtotal + taxa_entrega − desconto`, e `total` nunca é negativo.                  |
| RN-04  | O cupom só é aplicável se estiver ativo e dentro da validade.                              |
| RN-05  | Status válidos: `PENDENTE`, `CONFIRMADO`, `EM_PREPARO`, `PRONTO`, `SAIU_PARA_ENTREGA`, `ENTREGUE`, `CANCELADO`. |
| RN-06  | Transições de status seguem estritamente a máquina de estados; qualquer outra é rejeitada. |
| RN-07  | Pedido `ENTREGUE` não pode ser cancelado.                                                  |
| RN-08  | O cliente só avalia pedidos com status `ENTREGUE`, e apenas uma vez por pedido.            |
| RN-09  | O entregador só altera pedidos atribuídos a ele.                                           |
| RN-10  | O preço do item é congelado no momento do pedido (`preco_unitario`), assim como o endereço de entrega. Alterações posteriores no catálogo ou no perfil não modificam pedidos passados. |
| RN-11  | Senhas são armazenadas como `SHA-256(salt + senha)` — nunca em texto plano.                |

## 4. Fluxo principal (cliente)

```
Splash → há sessão no Secure Store?
   ├── não → Login → (Cadastro | Esqueci senha)
   └── sim → redireciona conforme o papel
              └── cliente → Home (cardápio, busca, filtro)
                            → Produto (quantidade + observação)
                            → Carrinho (alterar/remover/cupom)
                            → Checkout (endereço + pagamento + taxa)
                            → cria pedido PENDENTE (transação SQL única)
                            → Detalhes do pedido (acompanha status)
                            → quando ENTREGUE → Avaliação
```
