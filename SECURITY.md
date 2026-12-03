# Security and sandbox boundaries

Use these exports only in a dedicated test instance, with a test TiFlux account, fictional records, and separate credentials. Imports are inactive and include no credential IDs or pinned execution data. Do not enable the catalog schedule by default.

- The MCP entry point passes one fixed demo identity into the subflows. It does not accept an identity from the model. Map the demo operator to an appropriate test account; a Bearer credential authenticates access to the endpoint, not the identity of an individual user.
- For team use, design authenticated per-user identity, ownership checks on trusted records, separate credentials, and auditable approval for writes before deploying. A tool description or a `confirmado` field is not a substitute for an approval mechanism enforced by the service.
- The template does not expose free-form SQL or packaged sign-in, and editable ticket descriptions are not used to grant write permission. Administrative overrides have empty defaults.
- Keep credentials, real customer data, internal URLs, logs and source history outside any public snapshot.

## Em português

Use os exports apenas em um ambiente de testes isolado, com dados fictícios e credenciais próprias. O operador é fixo, não vem do modelo e não identifica usuários individuais. Antes de levar o fluxo para produção, defina identidade por usuário, permissões baseadas em registros confiáveis e aprovação de escrita auditável. Uma instrução no prompt ou o campo `confirmado` não substitui esse controle.
