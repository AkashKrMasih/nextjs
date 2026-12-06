-- CreateEnum
CREATE TYPE "SupportTicketReplyDirection" AS ENUM ('OUTBOUND', 'INBOUND');

-- AlterTable
ALTER TABLE "SupportTicketReply" ADD COLUMN "direction" "SupportTicketReplyDirection" NOT NULL DEFAULT 'OUTBOUND',
ADD COLUMN "gmailMessageId" TEXT,
ADD COLUMN "emailSubject" TEXT,
ADD COLUMN "receivedAt" TIMESTAMP(3);

-- CreateIndex
CREATE UNIQUE INDEX "SupportTicketReply_gmailMessageId_key" ON "SupportTicketReply"("gmailMessageId");