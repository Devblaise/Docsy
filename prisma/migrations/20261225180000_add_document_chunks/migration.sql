-- pgvector: stores the embeddings.
CREATE EXTENSION IF NOT EXISTS vector;

-- AlterTable
ALTER TABLE "document" ADD COLUMN     "embeddingModel" TEXT,
ADD COLUMN     "indexAttempts" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "indexError" TEXT,
ADD COLUMN     "partCount" INTEGER;

-- CreateTable
CREATE TABLE "document_chunk" (
    "id" TEXT NOT NULL,
    "documentId" TEXT NOT NULL,
    "position" INTEGER NOT NULL,
    "part" INTEGER,
    "content" TEXT NOT NULL,
    "embedding" vector(1024) NOT NULL,

    CONSTRAINT "document_chunk_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "document_chunk_documentId_position_key" ON "document_chunk"("documentId", "position");

-- AddForeignKey
ALTER TABLE "document_chunk" ADD CONSTRAINT "document_chunk_documentId_fkey" FOREIGN KEY ("documentId") REFERENCES "document"("id") ON DELETE CASCADE ON UPDATE CASCADE;

