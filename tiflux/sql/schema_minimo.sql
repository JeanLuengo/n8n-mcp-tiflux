-- Esquema mínimo para os fluxos TiFlux rodarem com um Postgres próprio.
-- No ambiente de origem, gold.* são views alimentadas por ETL a partir da API do TiFlux;
-- aqui viram tabelas simples com só as colunas que os fluxos leem/escrevem.

CREATE SCHEMA IF NOT EXISTS gold;
CREATE SCHEMA IF NOT EXISTS silver;

-- Clientes (01 Criar: "Buscar cliente" e "Checar duplicata")
CREATE TABLE IF NOT EXISTS gold.vw_tiflux_clientes (
  cliente_key       bigserial PRIMARY KEY,
  tiflux_client_id  bigint UNIQUE NOT NULL,
  cliente           text NOT NULL,
  nome_tiflux       text,
  razao_social      text,
  cnpj              text,
  ativo             boolean NOT NULL DEFAULT true
);

-- Tickets (duplicata no Criar; consulta antes de editar/fechar/cancelar)
CREATE TABLE IF NOT EXISTS gold.vw_tickets (
  ticket_number  bigint PRIMARY KEY,
  title          text NOT NULL,
  desk_name      text NOT NULL,
  cliente_key    bigint REFERENCES gold.vw_tiflux_clientes(cliente_key),
  created_at     timestamptz NOT NULL DEFAULT now(),
  is_closed      boolean NOT NULL DEFAULT false
);
CREATE INDEX IF NOT EXISTS vw_tickets_dup_idx ON gold.vw_tickets (lower(title), lower(desk_name), created_at);

CREATE TABLE IF NOT EXISTS gold.vw_tickets_detalhe (
  ticket_number  bigint PRIMARY KEY,
  title          text,
  description    text,
  desk_name      text,
  cliente        text,
  is_closed      boolean
);

-- Catálogo e prioridades por mesa (05 Sync catálogo)
CREATE TABLE IF NOT EXISTS silver.tiflux_catalogo (
  desk_id       int  NOT NULL,
  desk_name     text NOT NULL,
  tipo          text NOT NULL,
  item_id       int  NOT NULL,
  area          text,
  item_name     text,
  atualizado_em timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (desk_id, tipo, item_id)
);

-- Importe tiflux/exemplos/clientes_demo.csv no ambiente de teste.
