-- CreateEnum
CREATE TYPE "Report_Reason" AS ENUM ('dead_link', 'wrong_info', 'other');

-- AlterEnum
ALTER TYPE "Activity_Action" ADD VALUE 'reported';

-- CreateTable
CREATE TABLE "WalkthroughReport" (
    "id" TEXT NOT NULL,
    "walkthroughId" TEXT NOT NULL,
    "reason" "Report_Reason" NOT NULL,
    "message" TEXT,
    "resolved" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "WalkthroughReport_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "WalkthroughReport" ADD CONSTRAINT "WalkthroughReport_walkthroughId_fkey" FOREIGN KEY ("walkthroughId") REFERENCES "Walkthrough"("id") ON DELETE CASCADE ON UPDATE CASCADE;
