import { MigrationInterface, QueryRunner } from 'typeorm'

export class DropLegacyTables1766015156683 implements MigrationInterface {
    name = 'DropLegacyTables1766015156683'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query('DROP TABLE IF EXISTS "mcp_run"')
        await queryRunner.query('DROP TABLE IF EXISTS "issue"')
        await queryRunner.query('DROP TABLE IF EXISTS "ai_usage"')

        await queryRunner.query(`
            ALTER TABLE "mcp_server" DROP CONSTRAINT "FK_dd85c7c51f3c8137aecb1cafd34"
        `)
        await queryRunner.query(`
            ALTER TABLE "mcp_server"
            ADD CONSTRAINT "FK_dd85c7c51f3c8137aecb1cafd34" FOREIGN KEY ("projectId") REFERENCES "project"("id") ON DELETE CASCADE ON UPDATE NO ACTION
        `)
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            ALTER TABLE "mcp_server" DROP CONSTRAINT "FK_dd85c7c51f3c8137aecb1cafd34"
        `)
        await queryRunner.query(`
            ALTER TABLE "mcp_server"
            ADD CONSTRAINT "FK_dd85c7c51f3c8137aecb1cafd34" FOREIGN KEY ("projectId") REFERENCES "project"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `)

        await queryRunner.query(`
            CREATE TABLE "ai_usage" (
                "id" character varying(21) NOT NULL,
                "created" timestamp with time zone NOT NULL DEFAULT now(),
                "updated" timestamp with time zone NOT NULL DEFAULT now(),
                "projectId" character varying(21) NOT NULL,
                "provider" character varying NOT NULL,
                "model" character varying NOT NULL,
                "cost" numeric NOT NULL,
                "metadata" jsonb NOT NULL,
                CONSTRAINT "PK_3dddab3a15520a9c3eba859195d" PRIMARY KEY ("id"),
                CONSTRAINT "fk_ai_usage_project_id" FOREIGN KEY ("projectId") REFERENCES "project"("id") ON DELETE CASCADE
            )
        `)
        await queryRunner.query('CREATE INDEX "idx_ai_usage_project_created" ON "ai_usage" ("projectId", "created")')

        await queryRunner.query(`
            CREATE TABLE "issue" (
                "id" character varying(21) NOT NULL,
                "created" timestamp with time zone NOT NULL DEFAULT now(),
                "updated" timestamp with time zone NOT NULL DEFAULT now(),
                "projectId" character varying(21) NOT NULL,
                "flowId" character varying(21) NOT NULL,
                "flowVersionId" character varying(21) NOT NULL,
                "stepName" character varying NOT NULL,
                "status" character varying NOT NULL,
                "lastOccurrence" timestamp with time zone NOT NULL,
                CONSTRAINT "PK_f80e086c249b9f3f3ff2fd321b7" PRIMARY KEY ("id"),
                CONSTRAINT "fk_issue_project_id" FOREIGN KEY ("projectId") REFERENCES "project"("id") ON UPDATE RESTRICT ON DELETE CASCADE,
                CONSTRAINT "fk_issue_flow_id" FOREIGN KEY ("flowId") REFERENCES "flow"("id") ON DELETE CASCADE,
                CONSTRAINT "FK_eba4c662c378687bf44f97b3f1f" FOREIGN KEY ("flowVersionId") REFERENCES "flow_version"("id") ON DELETE CASCADE
            )
        `)
        await queryRunner.query('CREATE UNIQUE INDEX "idx_issue_flowId_stepName" ON "issue" ("flowId", "stepName")')
        await queryRunner.query('CREATE INDEX "idx_issue_projectId_status_updated" ON "issue" ("projectId", "status", "updated")')

        await queryRunner.query(`
            CREATE TABLE "mcp_run" (
                "id" character varying(21) NOT NULL,
                "created" timestamp with time zone NOT NULL DEFAULT now(),
                "updated" timestamp with time zone NOT NULL DEFAULT now(),
                "projectId" character varying(21) NOT NULL,
                "mcpId" character varying(21) NOT NULL,
                "toolId" character varying(21),
                "status" character varying NOT NULL,
                "input" jsonb NOT NULL,
                "output" jsonb NOT NULL,
                "metadata" jsonb NOT NULL,
                CONSTRAINT "PK_269f79a2f8cc476c30fee296741" PRIMARY KEY ("id"),
                CONSTRAINT "fk_mcp_run_project_id" FOREIGN KEY ("projectId") REFERENCES "project"("id") ON DELETE CASCADE,
                CONSTRAINT "fk_mcp_run_mcp_id" FOREIGN KEY ("mcpId") REFERENCES "mcp"("id") ON DELETE CASCADE,
                CONSTRAINT "fk_mcp_run_tool_id" FOREIGN KEY ("toolId") REFERENCES "mcp_tool"("id") ON DELETE SET NULL
            )
        `)
        await queryRunner.query('CREATE INDEX "idx_mcp_run_project_id" ON "mcp_run" ("projectId")')
        await queryRunner.query('CREATE INDEX "idx_mcp_run_mcp_id" ON "mcp_run" ("mcpId")')
        await queryRunner.query('CREATE INDEX "idx_mcp_run_tool_id" ON "mcp_run" ("toolId")')
    }

}
