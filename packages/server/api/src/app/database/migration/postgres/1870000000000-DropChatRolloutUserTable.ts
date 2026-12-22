import { QueryRunner } from 'typeorm'
import { Migration } from '../../migration'

export class DropChatRolloutUserTable1870000000000 implements Migration {
    name = 'DropChatRolloutUserTable1870000000000'
    breaking = true
    release = '0.93.0'
    transaction = true

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            DROP TABLE IF EXISTS "chat_rollout_user" CASCADE
        `)
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            CREATE TABLE public."chat_rollout_user" (
                "id" character varying(21) NOT NULL,
                "created" timestamp with time zone NOT NULL DEFAULT now(),
                "updated" timestamp with time zone NOT NULL DEFAULT now(),
                "userId" character varying(21) NOT NULL,
                "platformId" character varying(21) NOT NULL,
                "landedAt" timestamp with time zone,
                "chattedAt" timestamp with time zone,
                "grantedFreeCreditAt" timestamp with time zone,
                CONSTRAINT "PK_chat_rollout_user" PRIMARY KEY ("id"),
                CONSTRAINT "fk_chat_rollout_user_user_id" FOREIGN KEY ("userId")
                    REFERENCES public."user" ("id") ON DELETE CASCADE,
                CONSTRAINT "fk_chat_rollout_user_platform_id" FOREIGN KEY ("platformId")
                    REFERENCES public."platform" ("id") ON DELETE CASCADE
            )
        `)
        await queryRunner.query(`
            CREATE UNIQUE INDEX "idx_chat_rollout_user_user_id"
            ON public."chat_rollout_user" ("userId")
        `)
        await queryRunner.query(`
            CREATE INDEX "idx_chat_rollout_user_chatted"
            ON public."chat_rollout_user" ("chattedAt") WHERE "chattedAt" IS NOT NULL
        `)
        await queryRunner.query(`
            CREATE INDEX "idx_chat_rollout_user_landed"
            ON public."chat_rollout_user" ("landedAt") WHERE "landedAt" IS NOT NULL
        `)
    }
}
