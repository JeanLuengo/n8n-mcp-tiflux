# n8n MCP for TiFlux

[English](#english) · [Português](#português)

## English

Importable n8n workflows that expose four TiFlux ticket operations to an MCP client: **create, edit, close, and cancel**. The model can choose a tool and supply ticket details. n8n runs the business rules, and the TiFlux API performs the operation.

```mermaid
flowchart LR
  A[Compatible MCP client] -->|MCP over HTTP| B[n8n MCP Server Trigger]
  B --> C[Create / edit / close / cancel]
  C --> D[TiFlux test environment]
  C -->|client lookup and duplicate check| E[(PostgreSQL)]
  F[Optional catalog sync] --> D
  F --> E
```

### Try it in a sandbox

1. Use an n8n instance that supports **MCP Server Trigger** and **Call n8n Workflow Tool**, a dedicated TiFlux test account, and a separate PostgreSQL database. Apply [the sample schema](tiflux/sql/schema_minimo.sql) and seed it with fictional clients mapped to IDs in your test account.
2. Import workflows `01` through `04` from [tiflux/workflows](tiflux/workflows/). Assign your test TiFlux and PostgreSQL credentials through n8n's credential manager. Workflow `05` optionally synchronizes the desk catalog; leave its schedule off until a manual test succeeds.
3. Bind the IDs from the four imported workflows and import the generated MCP entry point:

   ```bash
   python3 tools/vincular_subfluxos.py tiflux/workflows/00_MCP_SERVER_TIFLUX.json \
     --criar CRIAR1234 --editar EDITAR1234 \
     --fechar FECHAR1234 --cancelar CANCELAR1234
   ```

   Replace the example IDs with the actual IDs from n8n, then import the file ending in `.vinculado.json`.

4. Set a separate **Bearer credential** on the MCP trigger. Use the URL shown by the trigger and a client that supports its HTTP transport and authentication. First list the tools, then run manual calls against fictional tickets. No model or model API key is required to test the tools directly.

### Demo script

Create a fictional ticket, try the same creation again to check duplicate handling, edit the description, and close it with a resolution. Create and cancel a second ticket to demonstrate the separate cancellation path. Check the statuses and internal audit notes in the test account after each step.

### Scope and limits

- Compatible with MCP clients that support the selected HTTP transport and Bearer authentication, not every chat app or model interface.
- The template maps the caller to one fixed demo operator. It does **not** provide per-user sign-in. Never use a shared Bearer token as an identity system for a production team. See [SECURITY.md](SECURITY.md).
- The sample PostgreSQL tables are fixtures, not synchronized production data. To exercise duplicate prevention, populate or refresh the ticket fixture the create workflow reads.
- These exports are off by default. Local checks cover JSON, connections, Code-node syntax, and the workflow ID binder. Import and end-to-end TiFlux execution still need a configured sandbox.

## Português

Fluxos importáveis do n8n que disponibilizam quatro operações do TiFlux para um cliente MCP: **criar, editar, fechar e cancelar chamados**. O modelo escolhe a ferramenta e informa os dados do chamado. O n8n aplica as regras de negócio, e a API do TiFlux executa a operação.

### Como testar em um ambiente isolado

1. Separe uma instância do n8n com os nós **MCP Server Trigger** e **Call n8n Workflow Tool**, uma conta de testes no TiFlux e um banco PostgreSQL próprio. Aplique o [esquema de exemplo](tiflux/sql/schema_minimo.sql) e cadastre clientes fictícios com os IDs da sua conta de testes.
2. Importe os fluxos `01` a `04` de [tiflux/workflows](tiflux/workflows/) e selecione as credenciais de teste pelo gerenciador do n8n. O fluxo `05` sincroniza o catálogo das mesas e é opcional. Deixe o agendamento desligado até validar a execução manual.
3. Rode o comando acima com os quatro IDs do n8n e importe o arquivo que termina em `.vinculado.json`.
4. Configure uma **credencial Bearer** separada no gatilho MCP. Use a URL indicada pelo próprio nó em um cliente compatível com o transporte HTTP e a autenticação escolhidos. Primeiro liste as ferramentas, depois chame cada uma com dados fictícios. Dá para fazer isso sem modelo e sem chave de API de IA.

### Roteiro de demonstração

Crie um chamado fictício e repita a criação para conferir o tratamento de duplicidade. Edite a descrição e feche o chamado registrando a solução. Crie um segundo chamado para demonstrar o cancelamento. Confira os status e as notas internas de auditoria na conta de testes.

### Escopo e limites

- Funciona como referência para clientes MCP que suportam o transporte HTTP e a autenticação Bearer configurados. Um chat qualquer não roda essas ferramentas só por usar um modelo de IA.
- O fluxo usa um operador de demonstração fixo. **Não há login por usuário** neste pacote. Não use um Bearer compartilhado como identidade de uma equipe em produção. Veja [SECURITY.md](SECURITY.md).
- As tabelas PostgreSQL de exemplo não recebem dados automaticamente. Para testar a checagem de duplicidade, alimente a tabela de chamados consultada pelo fluxo de criação.
- Todos os fluxos vêm desativados. Os testes locais cobrem JSON, conexões, sintaxe dos nós Code e vínculo dos IDs. A importação e a execução de ponta a ponta precisam de um ambiente de teste configurado.

Reference / Referência: [n8n MCP Server Trigger](https://docs.n8n.io/integrations/builtin/core-nodes/n8n-nodes-langchain.mcptrigger/) · [Call n8n Workflow Tool](https://docs.n8n.io/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain.toolworkflow/)
