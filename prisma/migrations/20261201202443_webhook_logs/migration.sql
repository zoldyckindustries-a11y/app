-- CreateTable
CREATE TABLE "plataforma_webhook_logs" (
    "id" BIGSERIAL NOT NULL,
    "recebido_em" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "ip" TEXT NOT NULL DEFAULT '',
    "http_status" INTEGER NOT NULL,
    "resposta" JSONB NOT NULL,
    "code" TEXT,
    "status_venda" INTEGER,
    "produto_code" TEXT,
    "email" TEXT,
    "payload" JSONB,
    "corpo_bruto" TEXT,
    "duracao_ms" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "plataforma_webhook_logs_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "plataforma_webhook_logs_recebido_em_idx" ON "plataforma_webhook_logs"("recebido_em" DESC);

-- CreateIndex
CREATE INDEX "plataforma_webhook_logs_code_idx" ON "plataforma_webhook_logs"("code");
