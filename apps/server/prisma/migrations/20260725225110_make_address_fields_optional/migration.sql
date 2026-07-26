-- AlterTable
ALTER TABLE "job_seeker" ALTER COLUMN "address_line_1" DROP NOT NULL,
ALTER COLUMN "city" DROP NOT NULL,
ALTER COLUMN "pin_code" DROP NOT NULL;
