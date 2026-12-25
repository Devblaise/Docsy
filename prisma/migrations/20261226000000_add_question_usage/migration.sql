-- CreateTable
CREATE TABLE "question_usage" (
    "organizationId" TEXT NOT NULL,
    "month" TEXT NOT NULL,
    "count" INTEGER NOT NULL,

    CONSTRAINT "question_usage_pkey" PRIMARY KEY ("organizationId","month")
);

-- AddForeignKey
ALTER TABLE "question_usage" ADD CONSTRAINT "question_usage_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "organization"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Start from the questions already asked.
INSERT INTO "question_usage" ("organizationId", "month", "count")
SELECT c."organizationId", to_char(m."createdAt", 'YYYY-MM'), count(*)::int
FROM "chat_message" m
JOIN "chat" c ON c."id" = m."chatId"
WHERE m."role" = 'user'
GROUP BY 1, 2;
