import { relations, sql } from 'drizzle-orm'
import {
  bigint,
  boolean,
  customType,
  datetime,
  index,
  json,
  mysqlEnum,
  mysqlTable,
  primaryKey,
  text,
  uniqueIndex,
  varchar,
} from 'drizzle-orm/mysql-core'

// NOTE dates (correctif) : les colonnes datetime en mode 'date' utilisaient
// .$onUpdateFn(() => sql`CURRENT_TIMESTAMP`), ce qui crashait avec
// drizzle-orm 0.44 (l'objet SQL est passé à mapToDriverValue, qui appelle
// value.toISOString()). On retourne donc un objet Date.
// Pour les createdAt, .default(sql`CURRENT_TIMESTAMP`) est conservé : le
// default SQL est émis tel quel dans l'INSERT et ne passe pas par
// mapToDriverValue, donc aucun crash sur ce chemin.

// Colonnes binaires : le `binary` de Drizzle est typé `string` (et convertit
// le Buffer du driver en string à la lecture), alors que le code manipule des
// Buffer partout (hash SHA-256, bytes d'image). Ces helpers typent donc
// data/driverData en Buffer, sans changer le SQL généré : binary(n) / longblob.
const binaryBuffer = customType<{
  data: Buffer
  driverData: Buffer
  config: { length: number }
  configRequired: true
}>({
  dataType: (config) => `binary(${config.length})`,
  toDriver: (value) => value,
  fromDriver: (value) => value,
})

const longblob = customType<{
  data: Buffer
  driverData: Buffer
  config: { length: number }
  configRequired: true
}>({
  dataType: () => 'longblob',
  toDriver: (value) => value,
  fromDriver: (value) => value,
})

export const users = mysqlTable('user', {
  id: bigint('id', { mode: 'number' }).primaryKey().autoincrement(),
  email: varchar('email', { length: 255 }).notNull(),
  firstName: varchar('first_name', { length: 100 }).notNull(),
  lastName: varchar('last_name', { length: 100 }).notNull(),
  passwordHash: varchar('password_hash', { length: 255 }).notNull(),
  mustChangePassword: boolean('must_change_password').notNull().default(false),
  isSuperAdmin: boolean('is_super_admin').notNull().default(false),
  createdAt: datetime('created_at', { mode: 'date' }).notNull().default(sql`CURRENT_TIMESTAMP`),
  updatedAt: datetime('updated_at', { mode: 'date' }).notNull().default(sql`CURRENT_TIMESTAMP`).$onUpdateFn(() => new Date()),
}, (t) => ({
  emailUq: uniqueIndex('uq_user_email').on(t.email),
}))

export const organisations = mysqlTable('organisation', {
  id: bigint('id', { mode: 'number' }).primaryKey().autoincrement(),
  name: varchar('name', { length: 255 }).notNull(),
  slug: varchar('slug', { length: 255 }).notNull(),
  createdByUserId: bigint('created_by_user_id', { mode: 'number' }).notNull(),
  logoMimeType: varchar('logo_mime_type', { length: 127 }),
  logoBytes: longblob('logo_bytes', { length: 16_000_000 }),
  createdAt: datetime('created_at', { mode: 'date' }).notNull().default(sql`CURRENT_TIMESTAMP`),
}, (t) => ({
  slugUq: uniqueIndex('uq_org_slug').on(t.slug),
  createdByIdx: index('idx_org_created_by').on(t.createdByUserId),
}))

export const orgRoleEnum = mysqlEnum('role', ['ADMIN', 'DEVELOPER', 'USER'])

export const organisationMembers = mysqlTable('organisation_member', {
  organisationId: bigint('organisation_id', { mode: 'number' }).notNull(),
  userId: bigint('user_id', { mode: 'number' }).notNull(),
  role: orgRoleEnum.notNull(),
  createdAt: datetime('created_at', { mode: 'date' }).notNull().default(sql`CURRENT_TIMESTAMP`),
}, (t) => ({
  pk: primaryKey({ columns: [t.organisationId, t.userId, t.role] }),
  userOrgIdx: index('idx_member_user_org').on(t.userId, t.organisationId),
}))

export const projects = mysqlTable('project', {
  id: bigint('id', { mode: 'number' }).primaryKey().autoincrement(),
  organisationId: bigint('organisation_id', { mode: 'number' }).notNull(),
  name: varchar('name', { length: 255 }).notNull(),
  slug: varchar('slug', { length: 255 }).notNull(),
  description: text('description'),
  platform: mysqlEnum('platform', ['MOBILE', 'VR']).notNull().default('MOBILE'),
  isPublic: boolean('is_public').notNull().default(true),
  logoImageId: bigint('logo_image_id', { mode: 'number' }),
  // Ajout (suppression depuis le dashboard) : créateur du projet, nullable
  // pour les projets existants. Même style que le reste du schéma : pas de
  // contrainte FK déclarée, simple colonne bigint indexée.
  createdByUserId: bigint('created_by_user_id', { mode: 'number' }),
  createdAt: datetime('created_at', { mode: 'date' }).notNull().default(sql`CURRENT_TIMESTAMP`),
  updatedAt: datetime('updated_at', { mode: 'date' }).notNull().default(sql`CURRENT_TIMESTAMP`).$onUpdateFn(() => new Date()),
}, (t) => ({
  orgIdx: index('idx_project_org').on(t.organisationId),
  slugOrgUq: uniqueIndex('uq_project_org_slug').on(t.organisationId, t.slug),
  publicIdx: index('idx_project_public').on(t.isPublic),
  createdByIdx: index('idx_project_created_by').on(t.createdByUserId),
}))

export const projectImages = mysqlTable('project_image', {
  id: bigint('id', { mode: 'number' }).primaryKey().autoincrement(),
  projectId: bigint('project_id', { mode: 'number' }).notNull(),
  mimeType: varchar('mime_type', { length: 127 }).notNull(),
  bytes: longblob('bytes', { length: 16_000_000 }).notNull(),
  sha256: binaryBuffer('sha256', { length: 32 }).notNull(),
  createdAt: datetime('created_at', { mode: 'date' }).notNull().default(sql`CURRENT_TIMESTAMP`),
}, (t) => ({
  projectIdx: index('idx_project_image_project').on(t.projectId),
  shaIdx: index('idx_project_image_sha').on(t.sha256),
}))

export const projectVersions = mysqlTable('project_version', {
  id: bigint('id', { mode: 'number' }).primaryKey().autoincrement(),
  projectId: bigint('project_id', { mode: 'number' }).notNull(),
  versionName: varchar('version_name', { length: 64 }).notNull(),
  changelog: text('changelog'),
  isPrerelease: boolean('is_prerelease').notNull().default(false),
  currentApkArtifactId: bigint('current_apk_artifact_id', { mode: 'number' }),
  createdAt: datetime('created_at', { mode: 'date' }).notNull().default(sql`CURRENT_TIMESTAMP`),
}, (t) => ({
  projectIdx: index('idx_version_project').on(t.projectId),
  uq: uniqueIndex('uq_version_project_name').on(t.projectId, t.versionName),
}))

export const apkArtifacts = mysqlTable('apk_artifact', {
  id: bigint('id', { mode: 'number' }).primaryKey().autoincrement(),
  projectVersionId: bigint('project_version_id', { mode: 'number' }).notNull(),
  filePath: varchar('file_path', { length: 1024 }).notNull(),
  fileSize: bigint('file_size', { mode: 'number' }).notNull(),
  sha256: binaryBuffer('sha256', { length: 32 }).notNull(),
  mimeType: varchar('mime_type', { length: 127 }).notNull(),
  uploadedByUserId: bigint('uploaded_by_user_id', { mode: 'number' }).notNull(),
  createdAt: datetime('created_at', { mode: 'date' }).notNull().default(sql`CURRENT_TIMESTAMP`),
  replacedAt: datetime('replaced_at', { mode: 'date' }),
}, (t) => ({
  verIdx: index('idx_apk_ver').on(t.projectVersionId),
  shaIdx: index('idx_apk_sha').on(t.sha256),
}))

export const projectSubscriptions = mysqlTable('project_subscription', {
  id: bigint('id', { mode: 'number' }).primaryKey().autoincrement(),
  userId: bigint('user_id', { mode: 'number' }).notNull(),
  projectId: bigint('project_id', { mode: 'number' }).notNull(),
  subscribedAt: datetime('subscribed_at', { mode: 'date' }).notNull().default(sql`CURRENT_TIMESTAMP`),
}, (t) => ({
  uq: uniqueIndex('uq_sub_user_project').on(t.userId, t.projectId),
  userIdx: index('idx_sub_user').on(t.userId),
  projectIdx: index('idx_sub_project').on(t.projectId),
}))

export const downloadEvents = mysqlTable('download_event', {
  id: bigint('id', { mode: 'number' }).primaryKey().autoincrement(),
  userId: bigint('user_id', { mode: 'number' }),
  apkArtifactId: bigint('apk_artifact_id', { mode: 'number' }).notNull(),
  projectId: bigint('project_id', { mode: 'number' }).notNull(),
  organisationId: bigint('organisation_id', { mode: 'number' }).notNull(),
  downloadedAt: datetime('downloaded_at', { mode: 'date' }).notNull().default(sql`CURRENT_TIMESTAMP`),
  ip: binaryBuffer('ip', { length: 16 }),
  userAgent: varchar('user_agent', { length: 512 }),
}, (t) => ({
  userProjectIdx: index('idx_dl_user_project').on(t.userId, t.projectId),
  artifactIdx: index('idx_dl_artifact').on(t.apkArtifactId),
}))

export const domainEventTypeEnum = mysqlEnum('type', [
  'APK_REPLACED',
  'APK_CREATED',
  'VERSION_CREATED',
  'VERSION_DELETED',
])

export const domainEvents = mysqlTable('domain_event', {
  id: bigint('id', { mode: 'number' }).primaryKey().autoincrement(),
  type: domainEventTypeEnum.notNull(),
  organisationId: bigint('organisation_id', { mode: 'number' }).notNull(),
  projectId: bigint('project_id', { mode: 'number' }).notNull(),
  projectVersionId: bigint('project_version_id', { mode: 'number' }),
  apkArtifactId: bigint('apk_artifact_id', { mode: 'number' }),
  payloadJson: json('payload_json').notNull(),
  createdAt: datetime('created_at', { mode: 'date' }).notNull().default(sql`CURRENT_TIMESTAMP`),
}, (t) => ({
  projectIdx: index('idx_evt_project').on(t.projectId, t.createdAt),
}))

export const notificationTypeEnum = mysqlEnum('type', ['PROJECT_UPDATE'])

export const notifications = mysqlTable('notification', {
  id: bigint('id', { mode: 'number' }).primaryKey().autoincrement(),
  userId: bigint('user_id', { mode: 'number' }).notNull(),
  type: notificationTypeEnum.notNull(),
  title: varchar('title', { length: 255 }).notNull(),
  body: text('body').notNull(),
  readAt: datetime('read_at', { mode: 'date' }),
  createdAt: datetime('created_at', { mode: 'date' }).notNull().default(sql`CURRENT_TIMESTAMP`),
}, (t) => ({
  userReadIdx: index('idx_notif_user_read').on(t.userId, t.readAt, t.createdAt),
}))

export const projectTags = mysqlTable('project_tag', {
  id: bigint('id', { mode: 'number' }).primaryKey().autoincrement(),
  name: varchar('name', { length: 64 }).notNull(),
  slug: varchar('slug', { length: 64 }).notNull(),
  createdAt: datetime('created_at', { mode: 'date' }).notNull().default(sql`CURRENT_TIMESTAMP`),
}, (t) => ({
  slugUq: uniqueIndex('uq_tag_slug').on(t.slug),
  nameUq: uniqueIndex('uq_tag_name').on(t.name),
}))

export const projectToTags = mysqlTable('project_to_tag', {
  projectId: bigint('project_id', { mode: 'number' }).notNull(),
  tagId: bigint('tag_id', { mode: 'number' }).notNull(),
}, (t) => ({
  pk: primaryKey({ columns: [t.projectId, t.tagId] }),
  projectIdx: index('idx_project_tag_project').on(t.projectId),
  tagIdx: index('idx_project_tag_tag').on(t.tagId),
}))

export const oauthClients = mysqlTable('oauth_client', {
  id: varchar('id', { length: 64 }).primaryKey(), // client_id
  name: varchar('name', { length: 255 }).notNull(),
  // redirect URIs stored as JSON array
  redirectUrisJson: json('redirect_uris_json').notNull(),
  // public client => no secret (PKCE)
  clientSecretHash: varchar('client_secret_hash', { length: 255 }),
  isConfidential: boolean('is_confidential').notNull().default(false),
  createdAt: datetime('created_at', { mode: 'date' }).notNull().default(sql`CURRENT_TIMESTAMP`),
})

export const oauthAuthCodes = mysqlTable('oauth_auth_code', {
  id: varchar('id', { length: 96 }).primaryKey(), // code (opaque)
  clientId: varchar('client_id', { length: 64 }).notNull(),
  userId: bigint('user_id', { mode: 'number' }).notNull(),
  redirectUri: varchar('redirect_uri', { length: 1024 }).notNull(),
  codeChallenge: varchar('code_challenge', { length: 255 }).notNull(),
  codeChallengeMethod: varchar('code_challenge_method', { length: 16 }).notNull(), // S256
  scope: varchar('scope', { length: 512 }).notNull(),
  expiresAt: datetime('expires_at', { mode: 'date' }).notNull(),
  createdAt: datetime('created_at', { mode: 'date' }).notNull().default(sql`CURRENT_TIMESTAMP`),
}, (t) => ({
  clientIdx: index('idx_code_client').on(t.clientId),
  expIdx: index('idx_code_exp').on(t.expiresAt),
}))

export const oauthRefreshTokens = mysqlTable('oauth_refresh_token', {
  id: bigint('id', { mode: 'number' }).primaryKey().autoincrement(),
  tokenHash: binaryBuffer('token_hash', { length: 32 }).notNull(), // SHA-256
  userId: bigint('user_id', { mode: 'number' }).notNull(),
  clientId: varchar('client_id', { length: 64 }).notNull(),
  scope: varchar('scope', { length: 512 }).notNull(),
  revokedAt: datetime('revoked_at', { mode: 'date' }),
  expiresAt: datetime('expires_at', { mode: 'date' }).notNull(),
  createdAt: datetime('created_at', { mode: 'date' }).notNull().default(sql`CURRENT_TIMESTAMP`),
}, (t) => ({
  uq: uniqueIndex('uq_refresh_hash').on(t.tokenHash),
  userIdx: index('idx_refresh_user').on(t.userId),
  expIdx: index('idx_refresh_exp').on(t.expiresAt),
}))

export const organisationsRelations = relations(organisations, ({ many }) => ({
  members: many(organisationMembers),
  projects: many(projects),
}))

export const projectsRelations = relations(projects, ({ many }) => ({
  versions: many(projectVersions),
  images: many(projectImages),
  tags: many(projectToTags),
}))

export const projectTagsRelations = relations(projectTags, ({ many }) => ({
  projects: many(projectToTags),
}))

export const projectToTagsRelations = relations(projectToTags, ({ one }) => ({
  project: one(projects, {
    fields: [projectToTags.projectId],
    references: [projects.id],
  }),
  tag: one(projectTags, {
    fields: [projectToTags.tagId],
    references: [projectTags.id],
  }),
}))

export const projectVersionsRelations = relations(projectVersions, ({ many }) => ({
  artifacts: many(apkArtifacts),
}))

export const verificationTypeEnum = mysqlEnum('verification_type', [
  'PASSWORD_RESET',
  'EMAIL_CHANGE',
  'PASSWORD_CHANGE',
  'CONTACT_FORM',
])

export const verificationCodes = mysqlTable('verification_code', {
  id: bigint('id', { mode: 'number' }).primaryKey().autoincrement(),
  userId: bigint('user_id', { mode: 'number' }), // Nullable pour le formulaire de contact
  email: varchar('email', { length: 255 }), // Ajouté pour le formulaire de contact
  type: verificationTypeEnum.notNull(),
  code: varchar('code', { length: 255 }).notNull(), // peut être un code court ou un token long
  expiresAt: datetime('expires_at', { mode: 'date' }).notNull(),
  createdAt: datetime('created_at', { mode: 'date' }).notNull().default(sql`CURRENT_TIMESTAMP`),
  usedAt: datetime('used_at', { mode: 'date' }),
}, (t) => ({
  userIdx: index('idx_verification_user').on(t.userId),
  codeIdx: index('idx_verification_code').on(t.code),
  emailIdx: index('idx_verification_email').on(t.email),
}))

export const contactSubjects = mysqlTable('contact_subject', {
  id: bigint('id', { mode: 'number' }).primaryKey().autoincrement(),
  label: varchar('label', { length: 255 }).notNull(),
})

export const contactMessages = mysqlTable('contact_message', {
  id: bigint('id', { mode: 'number' }).primaryKey().autoincrement(),
  name: varchar('name', { length: 255 }).notNull(),
  email: varchar('email', { length: 255 }).notNull(),
  subjectId: bigint('subject_id', { mode: 'number' }),
  otherSubject: varchar('other_subject', { length: 255 }),
  message: text('message').notNull(),
  createdAt: datetime('created_at', { mode: 'date' }).notNull().default(sql`CURRENT_TIMESTAMP`),
}, (t) => ({
  subjectIdx: index('idx_contact_msg_subject').on(t.subjectId),
}))
