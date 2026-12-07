-- CreateTable
CREATE TABLE "plataforma_gamificacao" (
    "telefone" TEXT NOT NULL,
    "xp" INTEGER NOT NULL DEFAULT 0,
    "nivel" INTEGER NOT NULL DEFAULT 1,
    "streak_atual" INTEGER NOT NULL DEFAULT 0,
    "maior_streak" INTEGER NOT NULL DEFAULT 0,
    "ultimo_acesso_dia" TEXT NOT NULL DEFAULT '',
    "dias_ativos" INTEGER NOT NULL DEFAULT 0,
    "atualizado_em" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "plataforma_gamificacao_pkey" PRIMARY KEY ("telefone")
);

-- CreateTable
CREATE TABLE "plataforma_xp_eventos" (
    "id" BIGSERIAL NOT NULL,
    "telefone" TEXT NOT NULL,
    "chave" TEXT NOT NULL,
    "titulo" TEXT NOT NULL,
    "xp" INTEGER NOT NULL,
    "criado_em" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "plataforma_xp_eventos_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "plataforma_conquistas" (
    "telefone" TEXT NOT NULL,
    "conquista_id" TEXT NOT NULL,
    "desbloqueada_em" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "plataforma_conquistas_pkey" PRIMARY KEY ("telefone","conquista_id")
);

-- CreateTable
CREATE TABLE "plataforma_missoes" (
    "telefone" TEXT NOT NULL,
    "missao_id" TEXT NOT NULL,
    "progresso" INTEGER NOT NULL DEFAULT 0,
    "concluida" BOOLEAN NOT NULL DEFAULT false,
    "resgatada" BOOLEAN NOT NULL DEFAULT false,
    "atualizada_em" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "plataforma_missoes_pkey" PRIMARY KEY ("telefone","missao_id")
);

-- CreateIndex
CREATE INDEX "plataforma_xp_eventos_telefone_criado_em_idx" ON "plataforma_xp_eventos"("telefone", "criado_em" DESC);

-- CreateIndex
CREATE UNIQUE INDEX "plataforma_xp_eventos_telefone_chave_key" ON "plataforma_xp_eventos"("telefone", "chave");

-- AddForeignKey
ALTER TABLE "plataforma_gamificacao" ADD CONSTRAINT "plataforma_gamificacao_telefone_fkey" FOREIGN KEY ("telefone") REFERENCES "plataforma_contas"("telefone") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "plataforma_xp_eventos" ADD CONSTRAINT "plataforma_xp_eventos_telefone_fkey" FOREIGN KEY ("telefone") REFERENCES "plataforma_contas"("telefone") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "plataforma_conquistas" ADD CONSTRAINT "plataforma_conquistas_telefone_fkey" FOREIGN KEY ("telefone") REFERENCES "plataforma_contas"("telefone") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "plataforma_missoes" ADD CONSTRAINT "plataforma_missoes_telefone_fkey" FOREIGN KEY ("telefone") REFERENCES "plataforma_contas"("telefone") ON DELETE CASCADE ON UPDATE CASCADE;
