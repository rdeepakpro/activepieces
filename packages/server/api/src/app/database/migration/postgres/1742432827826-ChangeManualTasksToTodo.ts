import { MigrationInterface, QueryRunner } from 'typeorm'

export class ChangeManualTasksToTodo1742432827826 implements MigrationInterface {
    name = 'ChangeManualTasksToTodo1742432827826'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            DROP TABLE IF EXISTS manual_task_comment
        `)
        await queryRunner.query(`
            DROP TABLE IF EXISTS manual_task
        `)
        await queryRunner.query(`
            CREATE TABLE "todo" (
                "id" character varying(21) NOT NULL,
                "created" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "updated" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "title" character varying NOT NULL,
                "description" character varying,
                "status" jsonb NOT NULL,
                "statusOptions" jsonb NOT NULL,
                "assigneeId" character varying(21),
                "platformId" character varying(21) NOT NULL,
                "projectId" character varying(21) NOT NULL,
                "flowId" character varying(21) NOT NULL,
                "runId" character varying(21),
                "approvalUrl" character varying,
                CONSTRAINT "PK_d429b7114371f6a35c5cb4776a7" PRIMARY KEY ("id")
            )
        `)
        await queryRunner.query(`
            CREATE INDEX idx_todo_project_id ON "todo" ("projectId")
        `)
        await queryRunner.query(`
            CREATE INDEX idx_todo_flow_id ON "todo" ("flowId")
        `)
        await queryRunner.query(`
            CREATE INDEX idx_todo_platform_id ON "todo" ("platformId")
        `)
        await queryRunner.query(`
            ALTER TABLE "todo"
            ADD CONSTRAINT "fk_todo_platform_id" FOREIGN KEY ("platformId") REFERENCES "platform"("id") ON DELETE CASCADE ON UPDATE NO ACTION
        `)
        await queryRunner.query(`
            ALTER TABLE "todo"
            ADD CONSTRAINT "fk_todo_project_id" FOREIGN KEY ("projectId") REFERENCES "project"("id") ON DELETE CASCADE ON UPDATE NO ACTION
        `)
        await queryRunner.query(`
            ALTER TABLE "todo"
            ADD CONSTRAINT "fk_todo_flow_id" FOREIGN KEY ("flowId") REFERENCES "flow"("id") ON DELETE CASCADE ON UPDATE NO ACTION
        `)
        await queryRunner.query(`
            ALTER TABLE "todo"
            ADD CONSTRAINT "fk_todo_run_id" FOREIGN KEY ("runId") REFERENCES "flow_run"("id") ON DELETE CASCADE ON UPDATE NO ACTION
        `)
        await queryRunner.query(`
            ALTER TABLE "todo"
            ADD CONSTRAINT "fk_todo_assignee_id" FOREIGN KEY ("assigneeId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE NO ACTION
        `)
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "todo" RENAME TO "manual_task"`)
        await queryRunner.query(`
            ALTER TABLE "manual_task" RENAME CONSTRAINT "PK_d429b7114371f6a35c5cb4776a7" TO "PK_b6956ec0d1c639c863c5254a1af"
        `)
        for (const key of ['assignee', 'run', 'flow', 'project', 'platform']) {
            await queryRunner.query(`
                ALTER TABLE "manual_task" RENAME CONSTRAINT "fk_todo_${key}_id" TO "fk_manual_task_${key}_id"
            `)
        }
        for (const key of ['platform', 'flow', 'project']) {
            await queryRunner.query(`ALTER INDEX "idx_todo_${key}_id" RENAME TO "idx_manual_task_${key}_id"`)
        }

        // PostgreSQL 18+ stores named NOT NULL constraints in pg_constraint.
        await queryRunner.query(`
            DO $$
            DECLARE
                constraint_name text;
            BEGIN
                FOR constraint_name IN
                    SELECT conname FROM pg_constraint
                    WHERE conrelid = 'manual_task'::regclass AND contype = 'n'
                      AND starts_with(conname, 'todo_')
                LOOP
                    EXECUTE format('ALTER TABLE manual_task RENAME CONSTRAINT %I TO %I',
                        constraint_name, 'manual_task_' || substr(constraint_name, 6));
                END LOOP;
            END $$
        `)
    }
}
