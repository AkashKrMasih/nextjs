-- AlterTable
ALTER TABLE "SupportTicketReply" ADD COLUMN "customerSeenAt" TIMESTAMP(3);

-- CreateIndex
CREATE INDEX "SupportTicketReply_ticketId_customerSeenAt_idx" ON "SupportTicketReply"("ticketId", "customerSeenAt");