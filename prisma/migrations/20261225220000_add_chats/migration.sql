-- CreateEnum
CREATE TYPE "chat_role" AS ENUM ('user', 'assistant');

-- CreateTable
CREATE TABLE "chat" (
    "id" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "chat_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "chat_document" (
    "chatId" TEXT NOT NULL,
    "documentId" TEXT NOT NULL,

    CONSTRAINT "chat_document_pkey" PRIMARY KEY ("chatId","documentId")
);

-- CreateTable
CREATE TABLE "chat_message" (
    "id" TEXT NOT NULL,
    "chatId" TEXT NOT NULL,
    "role" "chat_role" NOT NULL,
    "content" TEXT NOT NULL,
    "replyToId" TEXT,
    "helpful" BOOLEAN,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "chat_message_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "chat_citation" (
    "messageId" TEXT NOT NULL,
    "number" INTEGER NOT NULL,
    "documentId" TEXT NOT NULL,
    "part" INTEGER,
    "content" TEXT NOT NULL,

    CONSTRAINT "chat_citation_pkey" PRIMARY KEY ("messageId","number")
);

-- CreateIndex
CREATE INDEX "chat_userId_organizationId_updatedAt_idx" ON "chat"("userId", "organizationId", "updatedAt");

-- CreateIndex
CREATE INDEX "chat_organizationId_idx" ON "chat"("organizationId");

-- CreateIndex
CREATE INDEX "chat_document_documentId_idx" ON "chat_document"("documentId");

-- CreateIndex
CREATE UNIQUE INDEX "chat_message_replyToId_key" ON "chat_message"("replyToId");

-- CreateIndex
CREATE INDEX "chat_message_chatId_createdAt_idx" ON "chat_message"("chatId", "createdAt");

-- CreateIndex
CREATE INDEX "chat_citation_documentId_idx" ON "chat_citation"("documentId");

-- AddForeignKey
ALTER TABLE "chat" ADD CONSTRAINT "chat_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "organization"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "chat" ADD CONSTRAINT "chat_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "chat_document" ADD CONSTRAINT "chat_document_chatId_fkey" FOREIGN KEY ("chatId") REFERENCES "chat"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "chat_document" ADD CONSTRAINT "chat_document_documentId_fkey" FOREIGN KEY ("documentId") REFERENCES "document"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "chat_message" ADD CONSTRAINT "chat_message_chatId_fkey" FOREIGN KEY ("chatId") REFERENCES "chat"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "chat_message" ADD CONSTRAINT "chat_message_replyToId_fkey" FOREIGN KEY ("replyToId") REFERENCES "chat_message"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "chat_citation" ADD CONSTRAINT "chat_citation_messageId_fkey" FOREIGN KEY ("messageId") REFERENCES "chat_message"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "chat_citation" ADD CONSTRAINT "chat_citation_documentId_fkey" FOREIGN KEY ("documentId") REFERENCES "document"("id") ON DELETE CASCADE ON UPDATE CASCADE;


-- Search by words (lib/documents/search.ts). Prisma can't describe an index on
-- an expression, so it's only here.
CREATE INDEX "document_chunk_words_idx" ON "document_chunk" USING gin (to_tsvector('english', "content"));
