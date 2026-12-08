CREATE TYPE "public"."business_unit_key" AS ENUM('pousada', 'restaurante');--> statement-breakpoint
CREATE TYPE "public"."scope" AS ENUM('geral', 'pousada', 'restaurante');--> statement-breakpoint
CREATE TYPE "public"."source_system" AS ENUM('mock', 'hits_api', 'hits_file', 'hits_browser', 'app');--> statement-breakpoint
CREATE TYPE "public"."reservation_status" AS ENUM('confirmada', 'hospedado', 'finalizada', 'cancelada', 'no_show');--> statement-breakpoint
CREATE TYPE "public"."action_status" AS ENUM('pendente', 'em_execucao', 'concluida', 'cancelada');--> statement-breakpoint
CREATE TYPE "public"."alert_level" AS ENUM('critico', 'atencao', 'oportunidade', 'informativo');--> statement-breakpoint
CREATE TYPE "public"."alert_status" AS ENUM('novo', 'em_analise', 'em_acao', 'resolvido', 'descartado');--> statement-breakpoint
CREATE TYPE "public"."result_status" AS ENUM('em_medicao', 'atingido', 'parcial', 'nao_atingido');--> statement-breakpoint
CREATE TYPE "public"."role_key" AS ENUM('proprietario', 'gestor', 'financeiro', 'recepcao');--> statement-breakpoint
CREATE TYPE "public"."sync_status" AS ENUM('em_andamento', 'sucesso', 'parcial', 'falha');--> statement-breakpoint
CREATE TABLE "customer" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"source_system" "source_system" NOT NULL,
	"source_id" text NOT NULL,
	"source_updated_at" timestamp with time zone,
	"ingested_at" timestamp with time zone DEFAULT now() NOT NULL,
	"sync_run_id" uuid,
	"checksum" text,
	"name" text NOT NULL,
	"birth_date" date,
	"first_seen_on" date
);
--> statement-breakpoint
CREATE TABLE "financial_category" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"source_system" "source_system" NOT NULL,
	"source_id" text NOT NULL,
	"source_updated_at" timestamp with time zone,
	"ingested_at" timestamp with time zone DEFAULT now() NOT NULL,
	"sync_run_id" uuid,
	"checksum" text,
	"code" text NOT NULL,
	"name" text NOT NULL,
	"parent_code" text
);
--> statement-breakpoint
CREATE TABLE "payment" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"source_system" "source_system" NOT NULL,
	"source_id" text NOT NULL,
	"source_updated_at" timestamp with time zone,
	"ingested_at" timestamp with time zone DEFAULT now() NOT NULL,
	"sync_run_id" uuid,
	"checksum" text,
	"unit" "business_unit_key" NOT NULL,
	"paid_on" date NOT NULL,
	"amount" bigint NOT NULL,
	"category_code" text NOT NULL,
	"supplier_source_id" text,
	"document_number" text
);
--> statement-breakpoint
CREATE TABLE "reservation" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"source_system" "source_system" NOT NULL,
	"source_id" text NOT NULL,
	"source_updated_at" timestamp with time zone,
	"ingested_at" timestamp with time zone DEFAULT now() NOT NULL,
	"sync_run_id" uuid,
	"checksum" text,
	"customer_source_id" text,
	"check_in" date NOT NULL,
	"check_out" date NOT NULL,
	"status" "reservation_status" NOT NULL,
	"channel" text,
	"created_on" date NOT NULL
);
--> statement-breakpoint
CREATE TABLE "room" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"source_system" "source_system" NOT NULL,
	"source_id" text NOT NULL,
	"source_updated_at" timestamp with time zone,
	"ingested_at" timestamp with time zone DEFAULT now() NOT NULL,
	"sync_run_id" uuid,
	"checksum" text,
	"code" text NOT NULL,
	"room_type" text NOT NULL,
	"active" boolean DEFAULT true NOT NULL
);
--> statement-breakpoint
CREATE TABLE "sale" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"source_system" "source_system" NOT NULL,
	"source_id" text NOT NULL,
	"source_updated_at" timestamp with time zone,
	"ingested_at" timestamp with time zone DEFAULT now() NOT NULL,
	"sync_run_id" uuid,
	"checksum" text,
	"unit" "business_unit_key" NOT NULL,
	"date" date NOT NULL,
	"total" bigint NOT NULL,
	"covers" integer,
	"customer_source_id" text,
	"cancelled" boolean DEFAULT false NOT NULL
);
--> statement-breakpoint
CREATE TABLE "sale_item" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"source_system" "source_system" NOT NULL,
	"source_id" text NOT NULL,
	"source_updated_at" timestamp with time zone,
	"ingested_at" timestamp with time zone DEFAULT now() NOT NULL,
	"sync_run_id" uuid,
	"checksum" text,
	"sale_source_id" text NOT NULL,
	"product_source_id" text,
	"description" text NOT NULL,
	"quantity" integer NOT NULL,
	"total" bigint NOT NULL
);
--> statement-breakpoint
CREATE TABLE "stay_night" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"source_system" "source_system" NOT NULL,
	"source_id" text NOT NULL,
	"source_updated_at" timestamp with time zone,
	"ingested_at" timestamp with time zone DEFAULT now() NOT NULL,
	"sync_run_id" uuid,
	"checksum" text,
	"reservation_source_id" text NOT NULL,
	"room_source_id" text NOT NULL,
	"date" date NOT NULL,
	"amount" bigint NOT NULL
);
--> statement-breakpoint
CREATE TABLE "supplier" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"source_system" "source_system" NOT NULL,
	"source_id" text NOT NULL,
	"source_updated_at" timestamp with time zone,
	"ingested_at" timestamp with time zone DEFAULT now() NOT NULL,
	"sync_run_id" uuid,
	"checksum" text,
	"name" text NOT NULL,
	"document" text
);
--> statement-breakpoint
CREATE TABLE "action_plan" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"title" text NOT NULL,
	"description" text,
	"scope" "scope" NOT NULL,
	"alert_id" uuid,
	"owner_id" uuid,
	"due_on" date,
	"status" "action_status" DEFAULT 'pendente' NOT NULL,
	"execution_progress" integer DEFAULT 0 NOT NULL,
	"metric_key" text,
	"baseline_value" numeric(20, 6),
	"target_value" numeric(20, 6),
	"result_status" "result_status" DEFAULT 'em_medicao' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "action_plan_update" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"action_plan_id" uuid NOT NULL,
	"author_id" uuid,
	"note" text NOT NULL,
	"execution_progress" integer,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "alert" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"dedupe_key" text NOT NULL,
	"rule_key" text NOT NULL,
	"level" "alert_level" NOT NULL,
	"title" text NOT NULL,
	"description" text NOT NULL,
	"category" text NOT NULL,
	"scope" "scope" NOT NULL,
	"metric_key" text,
	"evidence" jsonb NOT NULL,
	"possible_cause" text,
	"estimated_impact" bigint,
	"recommendation" text,
	"status" "alert_status" DEFAULT 'novo' NOT NULL,
	"owner_id" uuid,
	"first_seen_at" timestamp with time zone DEFAULT now() NOT NULL,
	"last_seen_at" timestamp with time zone DEFAULT now() NOT NULL,
	"simulated" boolean NOT NULL,
	CONSTRAINT "alert_dedupeKey_unique" UNIQUE("dedupe_key")
);
--> statement-breakpoint
CREATE TABLE "alert_occurrence" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"alert_id" uuid NOT NULL,
	"detected_at" timestamp with time zone DEFAULT now() NOT NULL,
	"evidence" jsonb NOT NULL
);
--> statement-breakpoint
CREATE TABLE "app_user" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"email" text NOT NULL,
	"name" text NOT NULL,
	"role" "role_key" NOT NULL,
	"active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "app_user_email_unique" UNIQUE("email")
);
--> statement-breakpoint
CREATE TABLE "audit_log" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"actor_id" uuid,
	"action" text NOT NULL,
	"entity" text NOT NULL,
	"entity_id" text,
	"before" jsonb,
	"after" jsonb,
	"at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "cmv_category_rule" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"unit" "business_unit_key" NOT NULL,
	"category_code" text NOT NULL,
	"eligible" boolean NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "customer_consent" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"customer_source_id" text NOT NULL,
	"channel" text NOT NULL,
	"granted" boolean NOT NULL,
	"recorded_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "customer_preference" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"customer_source_id" text NOT NULL,
	"kind" text NOT NULL,
	"value" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "goal" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"metric_key" text NOT NULL,
	"scope" "scope" NOT NULL,
	"valid_from" date NOT NULL,
	"valid_until" date,
	"target" numeric(18, 6) NOT NULL,
	"created_by" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "insight_summary" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"scope" "scope" NOT NULL,
	"period_start" date NOT NULL,
	"period_end" date NOT NULL,
	"facts" jsonb NOT NULL,
	"hypotheses" jsonb NOT NULL,
	"recommendations" jsonb NOT NULL,
	"insufficient_information" jsonb NOT NULL,
	"generator" text NOT NULL,
	"simulated" boolean NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "metric_snapshot" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"metric_key" text NOT NULL,
	"scope" "scope" NOT NULL,
	"period_start" date NOT NULL,
	"period_end" date NOT NULL,
	"numerator" numeric(20, 4) NOT NULL,
	"denominator" numeric(20, 4) NOT NULL,
	"value" numeric(20, 6),
	"rule_version" text NOT NULL,
	"simulated" boolean NOT NULL,
	"computed_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "column_mapping" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"report_type" text NOT NULL,
	"mapping" jsonb NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "column_mapping_reportType_unique" UNIQUE("report_type")
);
--> statement-breakpoint
CREATE TABLE "import_file" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"sync_run_id" uuid,
	"file_name" text NOT NULL,
	"sha256" text NOT NULL,
	"report_type" text NOT NULL,
	"uploaded_by" uuid,
	"uploaded_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "import_file_sha256_unique" UNIQUE("sha256")
);
--> statement-breakpoint
CREATE TABLE "integration_log" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"sync_run_id" uuid,
	"level" text NOT NULL,
	"message" text NOT NULL,
	"context" jsonb,
	"at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "raw_record" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"sync_run_id" uuid NOT NULL,
	"category" text NOT NULL,
	"source_id" text,
	"payload" jsonb NOT NULL,
	"received_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "rejected_record" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"sync_run_id" uuid NOT NULL,
	"category" text NOT NULL,
	"payload" jsonb NOT NULL,
	"reason" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "sync_run" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"source_system" "source_system" NOT NULL,
	"category" text NOT NULL,
	"status" "sync_status" DEFAULT 'em_andamento' NOT NULL,
	"started_at" timestamp with time zone DEFAULT now() NOT NULL,
	"finished_at" timestamp with time zone,
	"attempt" integer DEFAULT 1 NOT NULL,
	"received" integer DEFAULT 0 NOT NULL,
	"inserted" integer DEFAULT 0 NOT NULL,
	"updated" integer DEFAULT 0 NOT NULL,
	"rejected" integer DEFAULT 0 NOT NULL,
	"error" text
);
--> statement-breakpoint
ALTER TABLE "action_plan" ADD CONSTRAINT "action_plan_alert_id_alert_id_fk" FOREIGN KEY ("alert_id") REFERENCES "public"."alert"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "action_plan" ADD CONSTRAINT "action_plan_owner_id_app_user_id_fk" FOREIGN KEY ("owner_id") REFERENCES "public"."app_user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "action_plan_update" ADD CONSTRAINT "action_plan_update_action_plan_id_action_plan_id_fk" FOREIGN KEY ("action_plan_id") REFERENCES "public"."action_plan"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "action_plan_update" ADD CONSTRAINT "action_plan_update_author_id_app_user_id_fk" FOREIGN KEY ("author_id") REFERENCES "public"."app_user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "alert" ADD CONSTRAINT "alert_owner_id_app_user_id_fk" FOREIGN KEY ("owner_id") REFERENCES "public"."app_user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "alert_occurrence" ADD CONSTRAINT "alert_occurrence_alert_id_alert_id_fk" FOREIGN KEY ("alert_id") REFERENCES "public"."alert"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "audit_log" ADD CONSTRAINT "audit_log_actor_id_app_user_id_fk" FOREIGN KEY ("actor_id") REFERENCES "public"."app_user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "goal" ADD CONSTRAINT "goal_created_by_app_user_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."app_user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "import_file" ADD CONSTRAINT "import_file_sync_run_id_sync_run_id_fk" FOREIGN KEY ("sync_run_id") REFERENCES "public"."sync_run"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "integration_log" ADD CONSTRAINT "integration_log_sync_run_id_sync_run_id_fk" FOREIGN KEY ("sync_run_id") REFERENCES "public"."sync_run"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "raw_record" ADD CONSTRAINT "raw_record_sync_run_id_sync_run_id_fk" FOREIGN KEY ("sync_run_id") REFERENCES "public"."sync_run"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "rejected_record" ADD CONSTRAINT "rejected_record_sync_run_id_sync_run_id_fk" FOREIGN KEY ("sync_run_id") REFERENCES "public"."sync_run"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "customer_source_system_source_id_index" ON "customer" USING btree ("source_system","source_id");--> statement-breakpoint
CREATE UNIQUE INDEX "financial_category_source_system_source_id_index" ON "financial_category" USING btree ("source_system","source_id");--> statement-breakpoint
CREATE UNIQUE INDEX "payment_source_system_source_id_index" ON "payment" USING btree ("source_system","source_id");--> statement-breakpoint
CREATE INDEX "payment_unit_paid_on_index" ON "payment" USING btree ("unit","paid_on");--> statement-breakpoint
CREATE UNIQUE INDEX "reservation_source_system_source_id_index" ON "reservation" USING btree ("source_system","source_id");--> statement-breakpoint
CREATE INDEX "reservation_check_in_index" ON "reservation" USING btree ("check_in");--> statement-breakpoint
CREATE UNIQUE INDEX "room_source_system_source_id_index" ON "room" USING btree ("source_system","source_id");--> statement-breakpoint
CREATE UNIQUE INDEX "sale_source_system_source_id_index" ON "sale" USING btree ("source_system","source_id");--> statement-breakpoint
CREATE INDEX "sale_unit_date_index" ON "sale" USING btree ("unit","date");--> statement-breakpoint
CREATE UNIQUE INDEX "sale_item_source_system_source_id_index" ON "sale_item" USING btree ("source_system","source_id");--> statement-breakpoint
CREATE UNIQUE INDEX "stay_night_source_system_source_id_index" ON "stay_night" USING btree ("source_system","source_id");--> statement-breakpoint
CREATE INDEX "stay_night_date_index" ON "stay_night" USING btree ("date");--> statement-breakpoint
CREATE UNIQUE INDEX "supplier_source_system_source_id_index" ON "supplier" USING btree ("source_system","source_id");--> statement-breakpoint
CREATE UNIQUE INDEX "cmv_category_rule_unit_category_code_index" ON "cmv_category_rule" USING btree ("unit","category_code");--> statement-breakpoint
CREATE UNIQUE INDEX "metric_snapshot_unq" ON "metric_snapshot" USING btree ("metric_key","scope","period_start","period_end","simulated");