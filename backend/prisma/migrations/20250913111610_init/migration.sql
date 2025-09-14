-- CreateEnum
CREATE TYPE "public"."ExceptionType" AS ENUM ('MODIFY', 'DELETE', 'ONE_OFF');

-- CreateTable
CREATE TABLE "public"."RecurringSlot" (
    "id" SERIAL NOT NULL,
    "weekday" INTEGER NOT NULL,
    "startTime" TEXT NOT NULL,
    "endTime" TEXT NOT NULL,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "title" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "RecurringSlot_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."Exception" (
    "id" SERIAL NOT NULL,
    "date" TIMESTAMP(3) NOT NULL,
    "type" "public"."ExceptionType" NOT NULL,
    "startTime" TEXT,
    "endTime" TEXT,
    "note" TEXT,
    "recurringSlotId" INTEGER,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Exception_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "RecurringSlot_weekday_idx" ON "public"."RecurringSlot"("weekday");

-- CreateIndex
CREATE UNIQUE INDEX "RecurringSlot_weekday_startTime_endTime_key" ON "public"."RecurringSlot"("weekday", "startTime", "endTime");

-- CreateIndex
CREATE INDEX "Exception_date_idx" ON "public"."Exception"("date");

-- CreateIndex
CREATE UNIQUE INDEX "unique_date_recurring_exception" ON "public"."Exception"("date", "recurringSlotId");

-- AddForeignKey
ALTER TABLE "public"."Exception" ADD CONSTRAINT "Exception_recurringSlotId_fkey" FOREIGN KEY ("recurringSlotId") REFERENCES "public"."RecurringSlot"("id") ON DELETE CASCADE ON UPDATE CASCADE;
