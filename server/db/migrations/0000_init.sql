CREATE TABLE `apk_artifact` (
	`id` bigint AUTO_INCREMENT NOT NULL,
	`project_version_id` bigint NOT NULL,
	`file_path` varchar(1024) NOT NULL,
	`file_size` bigint NOT NULL,
	`sha256` binary(32) NOT NULL,
	`mime_type` varchar(127) NOT NULL,
	`uploaded_by_user_id` bigint NOT NULL,
	`created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
	`replaced_at` datetime,
	CONSTRAINT `apk_artifact_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `contact_message` (
	`id` bigint AUTO_INCREMENT NOT NULL,
	`name` varchar(255) NOT NULL,
	`email` varchar(255) NOT NULL,
	`subject_id` bigint,
	`other_subject` varchar(255),
	`message` text NOT NULL,
	`created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
	CONSTRAINT `contact_message_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `contact_subject` (
	`id` bigint AUTO_INCREMENT NOT NULL,
	`label` varchar(255) NOT NULL,
	CONSTRAINT `contact_subject_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `domain_event` (
	`id` bigint AUTO_INCREMENT NOT NULL,
	`type` enum('APK_REPLACED','APK_CREATED','VERSION_CREATED','VERSION_DELETED') NOT NULL,
	`organisation_id` bigint NOT NULL,
	`project_id` bigint NOT NULL,
	`project_version_id` bigint,
	`apk_artifact_id` bigint,
	`payload_json` json NOT NULL,
	`created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
	CONSTRAINT `domain_event_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `download_event` (
	`id` bigint AUTO_INCREMENT NOT NULL,
	`user_id` bigint,
	`apk_artifact_id` bigint NOT NULL,
	`project_id` bigint NOT NULL,
	`organisation_id` bigint NOT NULL,
	`downloaded_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
	`ip` binary(16),
	`user_agent` varchar(512),
	CONSTRAINT `download_event_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `notification` (
	`id` bigint AUTO_INCREMENT NOT NULL,
	`user_id` bigint NOT NULL,
	`type` enum('PROJECT_UPDATE') NOT NULL,
	`title` varchar(255) NOT NULL,
	`body` text NOT NULL,
	`read_at` datetime,
	`created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
	CONSTRAINT `notification_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `oauth_auth_code` (
	`id` varchar(96) NOT NULL,
	`client_id` varchar(64) NOT NULL,
	`user_id` bigint NOT NULL,
	`redirect_uri` varchar(1024) NOT NULL,
	`code_challenge` varchar(255) NOT NULL,
	`code_challenge_method` varchar(16) NOT NULL,
	`scope` varchar(512) NOT NULL,
	`expires_at` datetime NOT NULL,
	`created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
	CONSTRAINT `oauth_auth_code_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `oauth_client` (
	`id` varchar(64) NOT NULL,
	`name` varchar(255) NOT NULL,
	`redirect_uris_json` json NOT NULL,
	`client_secret_hash` varchar(255),
	`is_confidential` boolean NOT NULL DEFAULT false,
	`created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
	CONSTRAINT `oauth_client_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `oauth_refresh_token` (
	`id` bigint AUTO_INCREMENT NOT NULL,
	`token_hash` binary(32) NOT NULL,
	`user_id` bigint NOT NULL,
	`client_id` varchar(64) NOT NULL,
	`scope` varchar(512) NOT NULL,
	`revoked_at` datetime,
	`expires_at` datetime NOT NULL,
	`created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
	CONSTRAINT `oauth_refresh_token_id` PRIMARY KEY(`id`),
	CONSTRAINT `uq_refresh_hash` UNIQUE(`token_hash`)
);
--> statement-breakpoint
CREATE TABLE `organisation_member` (
	`organisation_id` bigint NOT NULL,
	`user_id` bigint NOT NULL,
	`role` enum('ADMIN','DEVELOPER','USER') NOT NULL,
	`created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
	CONSTRAINT `organisation_member_organisation_id_user_id_role_pk` PRIMARY KEY(`organisation_id`,`user_id`,`role`)
);
--> statement-breakpoint
CREATE TABLE `organisation` (
	`id` bigint AUTO_INCREMENT NOT NULL,
	`name` varchar(255) NOT NULL,
	`slug` varchar(255) NOT NULL,
	`created_by_user_id` bigint NOT NULL,
	`created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
	CONSTRAINT `organisation_id` PRIMARY KEY(`id`),
	CONSTRAINT `uq_org_slug` UNIQUE(`slug`)
);
--> statement-breakpoint
CREATE TABLE `project_image` (
	`id` bigint AUTO_INCREMENT NOT NULL,
	`project_id` bigint NOT NULL,
	`mime_type` varchar(127) NOT NULL,
	`bytes` longblob NOT NULL,
	`sha256` binary(32) NOT NULL,
	`created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
	CONSTRAINT `project_image_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `project_subscription` (
	`id` bigint AUTO_INCREMENT NOT NULL,
	`user_id` bigint NOT NULL,
	`project_id` bigint NOT NULL,
	`subscribed_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
	CONSTRAINT `project_subscription_id` PRIMARY KEY(`id`),
	CONSTRAINT `uq_sub_user_project` UNIQUE(`user_id`,`project_id`)
);
--> statement-breakpoint
CREATE TABLE `project_tag` (
	`id` bigint AUTO_INCREMENT NOT NULL,
	`name` varchar(64) NOT NULL,
	`slug` varchar(64) NOT NULL,
	`created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
	CONSTRAINT `project_tag_id` PRIMARY KEY(`id`),
	CONSTRAINT `uq_tag_slug` UNIQUE(`slug`),
	CONSTRAINT `uq_tag_name` UNIQUE(`name`)
);
--> statement-breakpoint
CREATE TABLE `project_to_tag` (
	`project_id` bigint NOT NULL,
	`tag_id` bigint NOT NULL,
	CONSTRAINT `project_to_tag_project_id_tag_id_pk` PRIMARY KEY(`project_id`,`tag_id`)
);
--> statement-breakpoint
CREATE TABLE `project_version` (
	`id` bigint AUTO_INCREMENT NOT NULL,
	`project_id` bigint NOT NULL,
	`version_name` varchar(64) NOT NULL,
	`changelog` text,
	`is_prerelease` boolean NOT NULL DEFAULT false,
	`current_apk_artifact_id` bigint,
	`created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
	CONSTRAINT `project_version_id` PRIMARY KEY(`id`),
	CONSTRAINT `uq_version_project_name` UNIQUE(`project_id`,`version_name`)
);
--> statement-breakpoint
CREATE TABLE `project` (
	`id` bigint AUTO_INCREMENT NOT NULL,
	`organisation_id` bigint NOT NULL,
	`name` varchar(255) NOT NULL,
	`slug` varchar(255) NOT NULL,
	`description` text,
	`platform` enum('MOBILE','VR') NOT NULL DEFAULT 'MOBILE',
	`is_public` boolean NOT NULL DEFAULT true,
	`logo_image_id` bigint,
	`created_by_user_id` bigint,
	`created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
	`updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
	CONSTRAINT `project_id` PRIMARY KEY(`id`),
	CONSTRAINT `uq_project_org_slug` UNIQUE(`organisation_id`,`slug`)
);
--> statement-breakpoint
CREATE TABLE `user` (
	`id` bigint AUTO_INCREMENT NOT NULL,
	`email` varchar(255) NOT NULL,
	`first_name` varchar(100) NOT NULL,
	`last_name` varchar(100) NOT NULL,
	`password_hash` varchar(255) NOT NULL,
	`must_change_password` boolean NOT NULL DEFAULT false,
	`is_super_admin` boolean NOT NULL DEFAULT false,
	`created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
	`updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
	CONSTRAINT `user_id` PRIMARY KEY(`id`),
	CONSTRAINT `uq_user_email` UNIQUE(`email`)
);
--> statement-breakpoint
CREATE TABLE `verification_code` (
	`id` bigint AUTO_INCREMENT NOT NULL,
	`user_id` bigint,
	`email` varchar(255),
	`verification_type` enum('PASSWORD_RESET','EMAIL_CHANGE','PASSWORD_CHANGE','CONTACT_FORM') NOT NULL,
	`code` varchar(255) NOT NULL,
	`expires_at` datetime NOT NULL,
	`created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
	`used_at` datetime,
	CONSTRAINT `verification_code_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE INDEX `idx_apk_ver` ON `apk_artifact` (`project_version_id`);--> statement-breakpoint
CREATE INDEX `idx_apk_sha` ON `apk_artifact` (`sha256`);--> statement-breakpoint
CREATE INDEX `idx_contact_msg_subject` ON `contact_message` (`subject_id`);--> statement-breakpoint
CREATE INDEX `idx_evt_project` ON `domain_event` (`project_id`,`created_at`);--> statement-breakpoint
CREATE INDEX `idx_dl_user_project` ON `download_event` (`user_id`,`project_id`);--> statement-breakpoint
CREATE INDEX `idx_dl_artifact` ON `download_event` (`apk_artifact_id`);--> statement-breakpoint
CREATE INDEX `idx_notif_user_read` ON `notification` (`user_id`,`read_at`,`created_at`);--> statement-breakpoint
CREATE INDEX `idx_code_client` ON `oauth_auth_code` (`client_id`);--> statement-breakpoint
CREATE INDEX `idx_code_exp` ON `oauth_auth_code` (`expires_at`);--> statement-breakpoint
CREATE INDEX `idx_refresh_user` ON `oauth_refresh_token` (`user_id`);--> statement-breakpoint
CREATE INDEX `idx_refresh_exp` ON `oauth_refresh_token` (`expires_at`);--> statement-breakpoint
CREATE INDEX `idx_member_user_org` ON `organisation_member` (`user_id`,`organisation_id`);--> statement-breakpoint
CREATE INDEX `idx_org_created_by` ON `organisation` (`created_by_user_id`);--> statement-breakpoint
CREATE INDEX `idx_project_image_project` ON `project_image` (`project_id`);--> statement-breakpoint
CREATE INDEX `idx_project_image_sha` ON `project_image` (`sha256`);--> statement-breakpoint
CREATE INDEX `idx_sub_user` ON `project_subscription` (`user_id`);--> statement-breakpoint
CREATE INDEX `idx_sub_project` ON `project_subscription` (`project_id`);--> statement-breakpoint
CREATE INDEX `idx_project_tag_project` ON `project_to_tag` (`project_id`);--> statement-breakpoint
CREATE INDEX `idx_project_tag_tag` ON `project_to_tag` (`tag_id`);--> statement-breakpoint
CREATE INDEX `idx_version_project` ON `project_version` (`project_id`);--> statement-breakpoint
CREATE INDEX `idx_project_org` ON `project` (`organisation_id`);--> statement-breakpoint
CREATE INDEX `idx_project_public` ON `project` (`is_public`);--> statement-breakpoint
CREATE INDEX `idx_project_created_by` ON `project` (`created_by_user_id`);--> statement-breakpoint
CREATE INDEX `idx_verification_user` ON `verification_code` (`user_id`);--> statement-breakpoint
CREATE INDEX `idx_verification_code` ON `verification_code` (`code`);--> statement-breakpoint
CREATE INDEX `idx_verification_email` ON `verification_code` (`email`);