-- CreateTable
CREATE TABLE "plataforma_contas" (
    "telefone" TEXT NOT NULL,
    "email" TEXT NOT NULL DEFAULT '',
    "comprador" TEXT NOT NULL DEFAULT '',
    "nome" TEXT NOT NULL DEFAULT '',
    "cidade" TEXT NOT NULL DEFAULT '',
    "estado" TEXT NOT NULL DEFAULT '',
    "alvo_telefone" TEXT NOT NULL DEFAULT '',
    "codigo" TEXT NOT NULL,
    "senha_hash" TEXT,
    "senha_definida_em" TIMESTAMPTZ(6),
    "criado_em" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "pago" BOOLEAN NOT NULL DEFAULT false,
    "upsell1" BOOLEAN NOT NULL DEFAULT false,
    "upsell2" BOOLEAN NOT NULL DEFAULT false,
    "venda_code" TEXT,
    "lid" TEXT,

    CONSTRAINT "plataforma_contas_pkey" PRIMARY KEY ("telefone")
);

-- CreateTable
CREATE TABLE "plataforma_sessoes" (
    "token_hash" TEXT NOT NULL,
    "telefone" TEXT NOT NULL,
    "criada_em" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "expira_em" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "plataforma_sessoes_pkey" PRIMARY KEY ("token_hash")
);

-- CreateTable
CREATE TABLE "plataforma_acessos" (
    "token" TEXT NOT NULL,
    "telefone" TEXT NOT NULL,
    "criado_em" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "expira_em" TIMESTAMPTZ(6) NOT NULL,
    "usado_em" TIMESTAMPTZ(6),

    CONSTRAINT "plataforma_acessos_pkey" PRIMARY KEY ("token")
);

-- CreateTable
CREATE TABLE "plataforma_vendas" (
    "code" TEXT NOT NULL,
    "status" INTEGER NOT NULL,
    "telefone" TEXT,
    "email" TEXT,
    "produto_code" TEXT,
    "assinatura" TEXT,
    "recebido_em" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "payload" JSONB NOT NULL,

    CONSTRAINT "plataforma_vendas_pkey" PRIMARY KEY ("code","status")
);

-- CreateTable
CREATE TABLE "plataforma_tentativas" (
    "id" BIGSERIAL NOT NULL,
    "chave" TEXT NOT NULL,
    "criada_em" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "plataforma_tentativas_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "plataforma_contas_email_idx" ON "plataforma_contas"("email");

-- CreateIndex
CREATE INDEX "plataforma_contas_alvo_telefone_idx" ON "plataforma_contas"("alvo_telefone");

-- CreateIndex
CREATE INDEX "plataforma_contas_lid_idx" ON "plataforma_contas"("lid");

-- CreateIndex
CREATE INDEX "plataforma_sessoes_telefone_idx" ON "plataforma_sessoes"("telefone");

-- CreateIndex
CREATE INDEX "plataforma_sessoes_expira_em_idx" ON "plataforma_sessoes"("expira_em");

-- CreateIndex
CREATE INDEX "plataforma_acessos_telefone_idx" ON "plataforma_acessos"("telefone");

-- CreateIndex
CREATE INDEX "plataforma_vendas_recebido_em_idx" ON "plataforma_vendas"("recebido_em" DESC);

-- CreateIndex
CREATE INDEX "plataforma_vendas_produto_code_idx" ON "plataforma_vendas"("produto_code");

-- CreateIndex
CREATE INDEX "plataforma_tentativas_chave_criada_em_idx" ON "plataforma_tentativas"("chave", "criada_em");

-- AddForeignKey
ALTER TABLE "plataforma_sessoes" ADD CONSTRAINT "plataforma_sessoes_telefone_fkey" FOREIGN KEY ("telefone") REFERENCES "plataforma_contas"("telefone") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "plataforma_acessos" ADD CONSTRAINT "plataforma_acessos_telefone_fkey" FOREIGN KEY ("telefone") REFERENCES "plataforma_contas"("telefone") ON DELETE CASCADE ON UPDATE CASCADE;
