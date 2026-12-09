-- CreateTable
CREATE TABLE "plataforma_instagram_cache" (
    "username" TEXT NOT NULL,
    "dados" JSONB NOT NULL,
    "criado_em" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "atualizado_em" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "plataforma_instagram_cache_pkey" PRIMARY KEY ("username")
);
