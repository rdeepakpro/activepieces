import { QueryRunner } from 'typeorm'
import { Migration } from '../../migration'

export class AddAgentTable1825000000000 implements Migration {
    name = 'AddAgentTable1825000000000'
    breaking = true
    release = '0.88.1'
    transaction = true

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query('DROP TABLE IF EXISTS "agent_run" CASCADE')
        await queryRunner.query('DROP TABLE IF EXISTS "agent" CASCADE')

        await queryRunner.query(`
            CREATE TABLE "agent" (
                "id" character varying(21) NOT NULL,
                "created" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "updated" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "projectId" character varying(21) NOT NULL,
                "ownerId" character varying(21) NOT NULL,
                "externalId" character varying NOT NULL,
                "displayName" character varying NOT NULL,
                "description" character varying,
                "icon" character varying NOT NULL,
                "color" character varying NOT NULL,
                "visibility" character varying NOT NULL,
                "sharedWithUserIds" character varying array NOT NULL DEFAULT '{}',
                "draft" jsonb NOT NULL,
                "published" jsonb,
                CONSTRAINT "pk_agent" PRIMARY KEY ("id")
            )
        `)

        await queryRunner.query(`
            CREATE INDEX "idx_agent_project_created_id" ON "agent" ("projectId", "created", "id")
        `)

        await queryRunner.query(`
            CREATE UNIQUE INDEX "idx_agent_project_external_id" ON "agent" ("projectId", "externalId")
        `)

        await queryRunner.query(`
            ALTER TABLE "agent"
            ADD CONSTRAINT "fk_agent_project_id" FOREIGN KEY ("projectId") REFERENCES "project"("id") ON DELETE CASCADE ON UPDATE NO ACTION
        `)

        await queryRunner.query(`
            ALTER TABLE "agent"
            ADD CONSTRAINT "fk_agent_owner_id" FOREIGN KEY ("ownerId") REFERENCES "user"("id") ON UPDATE NO ACTION
        `)
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query('DROP TABLE "public"."agent"')

        // up dropped both original tables without retaining their rows.
        await queryRunner.query(`
            CREATE TABLE "public"."agent" (
                "id" character varying(21) NOT NULL,
                "created" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "updated" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "projectId" character varying NOT NULL,
                "platformId" character varying NOT NULL,
                "externalId" character varying NOT NULL,
                "displayName" character varying NOT NULL,
                "description" character varying NOT NULL,
                "profilePictureUrl" character varying NOT NULL,
                "systemPrompt" character varying NOT NULL,
                "maxSteps" integer NOT NULL,
                "mcpId" character varying NOT NULL,
                "outputType" character varying NOT NULL,
                "outputFields" jsonb NOT NULL,
                CONSTRAINT "PK_1000e989398c5d4ed585cf9a46f" PRIMARY KEY ("id"),
                CONSTRAINT "fk_agent_project_id" FOREIGN KEY ("projectId") REFERENCES "public"."project"("id") ON DELETE CASCADE,
                CONSTRAINT "fk_agent_platform_id" FOREIGN KEY ("platformId") REFERENCES "public"."platform"("id") ON DELETE CASCADE
            )
        `)

        await queryRunner.query(`
            CREATE UNIQUE INDEX "idx_agent_projectId_externalId" ON "public"."agent" ("projectId", "externalId")
        `)

        await queryRunner.query(`
            CREATE TABLE "public"."agent_run" (
                "id" character varying(21) NOT NULL,
                "created" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "updated" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "projectId" character varying(21) NOT NULL,
                "agentId" character varying(21) NOT NULL,
                "prompt" character varying NOT NULL,
                "status" character varying NOT NULL,
                "steps" jsonb NOT NULL,
                "startTime" TIMESTAMP WITH TIME ZONE,
                "finishTime" TIMESTAMP WITH TIME ZONE,
                "message" character varying,
                "output" jsonb,
                "metadata" jsonb,
                CONSTRAINT "PK_ea8d80275b57b9913c709094f52" PRIMARY KEY ("id"),
                CONSTRAINT "FK_a2642efaec1c09ebf098411314f" FOREIGN KEY ("projectId") REFERENCES "public"."project"("id") ON DELETE CASCADE,
                CONSTRAINT "FK_fd5968f224bbef0787a26563dd5" FOREIGN KEY ("agentId") REFERENCES "public"."agent"("id") ON DELETE CASCADE
            )
        `)

        await queryRunner.query(`
            CREATE INDEX "idx_agent_run_project_agent_starttime" ON "public"."agent_run" ("projectId", "agentId", "startTime")
        `)
    }
}
