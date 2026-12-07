-- AlterTable
ALTER TABLE "SupportTicketReply" ADD COLUMN "adminSeenAt" TIMESTAMP(3);

-- CreateIndex
CREATE INDEX "SupportTicketReply_direction_adminSeenAt_idx" ON "SupportTicketReply"("direction", "adminSeenAt");