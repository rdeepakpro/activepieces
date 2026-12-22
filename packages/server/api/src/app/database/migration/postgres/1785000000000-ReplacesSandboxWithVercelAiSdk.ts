import { QueryRunner } from 'typeorm'
import { Migration } from '../../migration'

export class ReplacesSandboxWithVercelAiSdk1785000000000 implements Migration {
    name = 'ReplacesSandboxWithVercelAiSdk1785000000000'
    breaking = false
    release = '0.82.1'
    transaction = true

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            ALTER TABLE "chat_conversation"
            ADD COLUMN IF NOT EXISTS "messages" jsonb NOT NULL DEFAULT '[]'
        `)

        await queryRunner.query(`
            ALTER TABLE "chat_conversation"
            DROP COLUMN IF EXISTS "sandboxSessionId"
        `)

        await queryRunner.query(`
            ALTER TABLE "chat_conversation"
            DROP COLUMN IF EXISTS "summary"
        `)

        await queryRunner.query(`
            ALTER TABLE "ai_provider"
            ADD COLUMN IF NOT EXISTS "enabledForChat" boolean NOT NULL DEFAULT false
        `)

        await queryRunner.query(`
            UPDATE "ai_provider" SET "enabledForChat" = true
            WHERE "provider" = 'activepieces'
        `)

        await queryRunner.query('DROP TABLE IF EXISTS "sandbox_events"')
        await queryRunner.query('DROP TABLE IF EXISTS "sandbox_sessions"')
        await queryRunner.query('DROP TABLE IF EXISTS "user_sandbox"')
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            ALTER TABLE "chat_conversation"
            DROP COLUMN IF EXISTS "messages"
        `)

        await queryRunner.query(`
            ALTER TABLE "chat_conversation"
            ADD COLUMN IF NOT EXISTS "sandboxSessionId" character varying
        `)

        await queryRunner.query(`
            ALTER TABLE "chat_conversation"
            ADD COLUMN IF NOT EXISTS "summary" text
        `)

        await queryRunner.query(`
            ALTER TABLE "ai_provider"
            DROP COLUMN IF EXISTS "enabledForChat"
        `)

        await queryRunner.query(`
            CREATE TABLE "sandbox_sessions" (
                "id" character varying NOT NULL,
                "agent" character varying NOT NULL,
                "agent_session_id" character varying NOT NULL,
                "last_connection_id" character varying NOT NULL,
                "created_at" bigint NOT NULL,
                "destroyed_at" bigint,
                "sandbox_id" character varying,
                "session_init_json" jsonb,
                "modes_json" jsonb,
                "config_options_json" jsonb,
                CONSTRAINT "pk_sandbox_sessions" PRIMARY KEY ("id")
            )
        `)
        await queryRunner.query(`
            CREATE INDEX "idx_sandbox_sessions_created_at" ON "sandbox_sessions" ("created_at")
        `)

        await queryRunner.query(`
            CREATE TABLE "sandbox_events" (
                "id" character varying NOT NULL,
                "session_id" character varying NOT NULL,
                "connection_id" character varying NOT NULL,
                "event_index" bigint NOT NULL,
                "sender" character varying NOT NULL,
                "payload_json" jsonb NOT NULL,
                "created_at" bigint NOT NULL,
                CONSTRAINT "pk_sandbox_events" PRIMARY KEY ("id")
            )
        `)
        await queryRunner.query(`
            CREATE INDEX "idx_sandbox_events_session_order" ON "sandbox_events" ("session_id", "event_index", "id")
        `)

        await queryRunner.query(`
            CREATE TABLE "user_sandbox" (
                "id" character varying(21) NOT NULL,
                "created" timestamp with time zone NOT NULL DEFAULT now(),
                "updated" timestamp with time zone NOT NULL DEFAULT now(),
                "userId" character varying(21) NOT NULL,
                "platformId" character varying(21) NOT NULL,
                "sandboxId" character varying NOT NULL,
                "lastUsedAt" timestamp with time zone NOT NULL,
                CONSTRAINT "pk_user_sandbox" PRIMARY KEY ("id"),
                CONSTRAINT "fk_user_sandbox_user_id" FOREIGN KEY ("userId") REFERENCES "user" ("id") ON DELETE CASCADE
            )
        `)
        await queryRunner.query(`
            CREATE UNIQUE INDEX "idx_user_sandbox_user_id" ON "user_sandbox" ("userId")
        `)
    }
}
