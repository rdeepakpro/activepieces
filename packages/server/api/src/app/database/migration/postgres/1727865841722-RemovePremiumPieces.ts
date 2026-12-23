import { MigrationInterface, QueryRunner } from 'typeorm'

export class RemovePremiumPieces1727865841722 implements MigrationInterface {
    name = 'RemovePremiumPieces1727865841722'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            ALTER TABLE "platform" DROP COLUMN "premiumPieces"
        `)
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            DO $$
            BEGIN
                ALTER TABLE "platform" ADD COLUMN "premiumPieces" character varying[];
                IF NOT EXISTS (SELECT 1 FROM "platform") THEN
                    ALTER TABLE "platform" ALTER COLUMN "premiumPieces" SET NOT NULL;
                END IF;
            END;
            $$;
        `)
    }

}
