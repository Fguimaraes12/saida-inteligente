-- Logout revoga só o token daquele aparelho; logins como "portaria" são compartilhados.
CREATE TABLE "SessaoRevogada" (
    "jti" TEXT NOT NULL,
    "expiresAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "SessaoRevogada_pkey" PRIMARY KEY ("jti")
);

CREATE INDEX "SessaoRevogada_expiresAt_idx" ON "SessaoRevogada"("expiresAt");
