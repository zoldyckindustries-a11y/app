-- Analytics do painel (D1). Um evento por linha.
--   login        → entrou digitando o e-mail (/api/entrar)
--   senha        → entrou criando a senha com o código (/api/senha/criar)
--   link_email   → clicou no link do e-mail (/e/<token>)
--   entrada_auto → caiu direto depois da compra (/api/entrada)
--   produto      → abriu a página de um produto (/produto/<codigo>)
CREATE TABLE IF NOT EXISTS eventos (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  criado_em   INTEGER NOT NULL,          -- epoch em ms
  tipo        TEXT    NOT NULL,
  telefone    TEXT,
  email       TEXT,
  nome        TEXT,
  produto     TEXT,                      -- código do produto, quando houver
  origem      TEXT,                      -- "email", "painel"... de onde veio
  ip          TEXT,
  pais        TEXT,
  cidade      TEXT,
  estado      TEXT,
  dispositivo TEXT,                      -- celular | computador | tablet
  user_agent  TEXT
);

CREATE INDEX IF NOT EXISTS idx_eventos_criado ON eventos (criado_em);
CREATE INDEX IF NOT EXISTS idx_eventos_tipo   ON eventos (tipo, criado_em);
CREATE INDEX IF NOT EXISTS idx_eventos_tel    ON eventos (telefone, criado_em);
CREATE INDEX IF NOT EXISTS idx_eventos_prod   ON eventos (produto, criado_em);
