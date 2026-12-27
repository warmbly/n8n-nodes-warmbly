import type { INodeProperties } from 'n8n-workflow';

import { advisorOperations, advisorFields } from './advisor';
import { agentToolOperations, agentToolFields } from './agentTool';
import { aiSkillOperations, aiSkillFields } from './aiSkill';
import { analyticsOperations, analyticsFields } from './analytics';
import { apiKeyOperations, apiKeyFields } from './apiKey';
import { apolloOperations, apolloFields } from './apollo';
import { auditLogOperations, auditLogFields } from './auditLog';
import { automationOperations, automationFields } from './automation';
import { campaignOperations, campaignFields } from './campaign';
import { campaignVariantOperations, campaignVariantFields } from './campaignVariant';
import { folderOperations, folderFields } from './folder';
import { campaignLeadOperations, campaignLeadFields } from './campaignLead';
import { campaignReviewOperations, campaignReviewFields } from './campaignReview';
import { campaignStepOperations, campaignStepFields } from './campaignStep';
import { clientConnectLinkOperations, clientConnectLinkFields } from './clientConnectLink';
import { clientReportOperations, clientReportFields } from './clientReport';
import { companyEnrichOperations, companyEnrichFields } from './companyEnrich';
import { contactOperations, contactFields } from './contact';
import { contactCategoryOperations, contactCategoryFields } from './contactCategory';
import { contactImportOperations, contactImportFields } from './contactImport';
import { contactNoteOperations, contactNoteFields } from './contactNote';
import { crmOperations, crmFields } from './crm';
import { crmContactOperations, crmContactFields } from './crmContact';
import { crmTaskOperations, crmTaskFields } from './crmTask';
import { crmTaskTypeOperations, crmTaskTypeFields } from './crmTaskType';
import { deadLetterOperations, deadLetterFields } from './deadLetter';
import { dealOperations, dealFields } from './deal';
import { deliverabilityOperations, deliverabilityFields } from './deliverability';
import { emailImageOperations, emailImageFields } from './emailImage';
import { formOperations, formFields } from './form';
import { integrationOperations, integrationFields } from './integration';
import { leadOperations, leadFields } from './lead';
import { leadEnrichmentOperations, leadEnrichmentFields } from './leadEnrichment';
import { leadPersonOperations, leadPersonFields } from './leadPerson';
import { leadSearchOperations, leadSearchFields } from './leadSearch';
import { leadSyncOperations, leadSyncFields } from './leadSync';
import { mailboxOperations, mailboxFields } from './mailbox';
import { mailboxGrantOperations, mailboxGrantFields } from './mailboxGrant';
import { mailboxImportOperations, mailboxImportFields } from './mailboxImport';
import { mailboxOAuthAppOperations, mailboxOAuthAppFields } from './mailboxOAuthApp';
import { mailboxSignInLinkOperations, mailboxSignInLinkFields } from './mailboxSignInLink';
import { mailboxTagOperations, mailboxTagFields } from './mailboxTag';
import { meetingOperations, meetingFields } from './meeting';
import { oauthAppOperations, oauthAppFields } from './oauthApp';
import { outreachOperations, outreachFields } from './outreach';
import { pipelineOperations, pipelineFields } from './pipeline';
import { placementOperations, placementFields } from './placement';
import { placementBatchOperations, placementBatchFields } from './placementBatch';
import { placementMonitorOperations, placementMonitorFields } from './placementMonitor';
import { placementTestOperations, placementTestFields } from './placementTest';
import { templateOperations, templateFields } from './template';
import { salesforceOperations, salesforceFields } from './salesforce';
import { segmentOperations, segmentFields } from './segment';
import { sendingDomainOperations, sendingDomainFields } from './sendingDomain';
import { socialOperations, socialFields } from './social';
import { socialAccountOperations, socialAccountFields } from './socialAccount';
import { socialConnectionOperations, socialConnectionFields } from './socialConnection';
import { socialConversationOperations, socialConversationFields } from './socialConversation';
import { socialSearchOperations, socialSearchFields } from './socialSearch';
import { socialSavedSearchOperations, socialSavedSearchFields } from './socialSavedSearch';
import { storeOperations, storeFields } from './store';
import { storeCloudflareAccountOperations, storeCloudflareAccountFields } from './storeCloudflareAccount';
import { storeDnsRecordOperations, storeDnsRecordFields } from './storeDnsRecord';
import { storeDomainOperations, storeDomainFields } from './storeDomain';
import { storeMailboxOperations, storeMailboxFields } from './storeMailbox';
import { storeOrderOperations, storeOrderFields } from './storeOrder';
import { suppressionOperations, suppressionFields } from './suppression';
import { teamOperations, teamFields } from './team';
import { toolMigrationOperations, toolMigrationFields } from './toolMigration';
import { uniboxOperations, uniboxFields } from './unibox';
import { warmupRoutingOperations, warmupRoutingFields } from './warmupRouting';
import { webhookOperations, webhookFields } from './webhook';
import { workspaceOperations, workspaceFields } from './workspace';
import { workspaceInvitationOperations, workspaceInvitationFields } from './workspaceInvitation';
import { workspaceMemberOperations, workspaceMemberFields } from './workspaceMember';
import { workspaceRoleOperations, workspaceRoleFields } from './workspaceRole';

// AUTO-GENERATED by scripts/generate-node.mjs. Edit spec/node-overlay.json instead.
export const resourceProperty: INodeProperties = {
	displayName: 'Resource',
	name: 'resource',
	type: 'options',
	noDataExpression: true,
	options: [
		{
			name: 'Advisor',
			value: 'advisor',
		},
		{
			name: 'Agent Tool',
			value: 'agentTool',
		},
		{
			name: 'AI Skill',
			value: 'aiSkill',
		},
		{
			name: 'Analytics',
			value: 'analytics',
		},
		{
			name: 'API Key',
			value: 'apiKey',
		},
		{
			name: 'Apollo',
			value: 'apollo',
		},
		{
			name: 'Audit Log',
			value: 'auditLog',
		},
		{
			name: 'Automation',
			value: 'automation',
		},
		{
			name: 'Campaign',
			value: 'campaign',
		},
		{
			name: 'Campaign A/B Variant',
			value: 'campaignVariant',
		},
		{
			name: 'Campaign Folder',
			value: 'folder',
		},
		{
			name: 'Campaign Lead',
			value: 'campaignLead',
		},
		{
			name: 'Campaign Review',
			value: 'campaignReview',
		},
		{
			name: 'Campaign Step',
			value: 'campaignStep',
		},
		{
			name: 'Client Connect Link',
			value: 'clientConnectLink',
		},
		{
			name: 'Client Report',
			value: 'clientReport',
		},
		{
			name: 'CompanyEnrich',
			value: 'companyEnrich',
		},
		{
			name: 'Contact',
			value: 'contact',
		},
		{
			name: 'Contact Category',
			value: 'contactCategory',
		},
		{
			name: 'Contact Import',
			value: 'contactImport',
		},
		{
			name: 'Contact Note',
			value: 'contactNote',
		},
		{
			name: 'CRM',
			value: 'crm',
		},
		{
			name: 'CRM Contact',
			value: 'crmContact',
		},
		{
			name: 'CRM Task',
			value: 'crmTask',
		},
		{
			name: 'CRM Task Type',
			value: 'crmTaskType',
		},
		{
			name: 'Dead Letter',
			value: 'deadLetter',
		},
		{
			name: 'Deal',
			value: 'deal',
		},
		{
			name: 'Deliverability',
			value: 'deliverability',
		},
		{
			name: 'Email Image',
			value: 'emailImage',
		},
		{
			name: 'Form',
			value: 'form',
		},
		{
			name: 'Integration',
			value: 'integration',
		},
		{
			name: 'Lead',
			value: 'lead',
		},
		{
			name: 'Lead Enrichment',
			value: 'leadEnrichment',
		},
		{
			name: 'Lead Person',
			value: 'leadPerson',
		},
		{
			name: 'Lead Search',
			value: 'leadSearch',
		},
		{
			name: 'Lead Sync Source',
			value: 'leadSync',
		},
		{
			name: 'Mailbox',
			value: 'mailbox',
		},
		{
			name: 'Mailbox Admin Grant',
			value: 'mailboxGrant',
		},
		{
			name: 'Mailbox Import',
			value: 'mailboxImport',
		},
		{
			name: 'Mailbox OAuth App',
			value: 'mailboxOAuthApp',
		},
		{
			name: 'Mailbox Sign-In Link',
			value: 'mailboxSignInLink',
		},
		{
			name: 'Mailbox Tag',
			value: 'mailboxTag',
		},
		{
			name: 'Meeting',
			value: 'meeting',
		},
		{
			name: 'OAuth Application',
			value: 'oauthApp',
		},
		{
			name: 'Outreach Settings',
			value: 'outreach',
		},
		{
			name: 'Pipeline',
			value: 'pipeline',
		},
		{
			name: 'Placement',
			value: 'placement',
		},
		{
			name: 'Placement Batch',
			value: 'placementBatch',
		},
		{
			name: 'Placement Monitor',
			value: 'placementMonitor',
		},
		{
			name: 'Placement Test',
			value: 'placementTest',
		},
		{
			name: 'Reply Template',
			value: 'template',
		},
		{
			name: 'Salesforce',
			value: 'salesforce',
		},
		{
			name: 'Segment',
			value: 'segment',
		},
		{
			name: 'Sending Domain',
			value: 'sendingDomain',
		},
		{
			name: 'Social',
			value: 'social',
		},
		{
			name: 'Social Account',
			value: 'socialAccount',
		},
		{
			name: 'Social Connection',
			value: 'socialConnection',
		},
		{
			name: 'Social Conversation',
			value: 'socialConversation',
		},
		{
			name: 'Social Lead Search',
			value: 'socialSearch',
		},
		{
			name: 'Social Saved Search',
			value: 'socialSavedSearch',
		},
		{
			name: 'Store',
			value: 'store',
		},
		{
			name: 'Store Cloudflare Account',
			value: 'storeCloudflareAccount',
		},
		{
			name: 'Store DNS Record',
			value: 'storeDnsRecord',
		},
		{
			name: 'Store Domain',
			value: 'storeDomain',
		},
		{
			name: 'Store Mailbox',
			value: 'storeMailbox',
		},
		{
			name: 'Store Order',
			value: 'storeOrder',
		},
		{
			name: 'Suppression',
			value: 'suppression',
		},
		{
			name: 'Team',
			value: 'team',
		},
		{
			name: 'Tool Migration',
			value: 'toolMigration',
		},
		{
			name: 'Unibox',
			value: 'unibox',
		},
		{
			name: 'Warmup Routing Rule',
			value: 'warmupRouting',
		},
		{
			name: 'Webhook',
			value: 'webhook',
		},
		{
			name: 'Workspace',
			value: 'workspace',
		},
		{
			name: 'Workspace Invitation',
			value: 'workspaceInvitation',
		},
		{
			name: 'Workspace Member',
			value: 'workspaceMember',
		},
		{
			name: 'Workspace Role',
			value: 'workspaceRole',
		},
	],
	default: 'campaign',
};

export const operationProperties: INodeProperties[] = [
	...advisorOperations,
	...agentToolOperations,
	...aiSkillOperations,
	...analyticsOperations,
	...apiKeyOperations,
	...apolloOperations,
	...auditLogOperations,
	...automationOperations,
	...campaignOperations,
	...campaignVariantOperations,
	...folderOperations,
	...campaignLeadOperations,
	...campaignReviewOperations,
	...campaignStepOperations,
	...clientConnectLinkOperations,
	...clientReportOperations,
	...companyEnrichOperations,
	...contactOperations,
	...contactCategoryOperations,
	...contactImportOperations,
	...contactNoteOperations,
	...crmOperations,
	...crmContactOperations,
	...crmTaskOperations,
	...crmTaskTypeOperations,
	...deadLetterOperations,
	...dealOperations,
	...deliverabilityOperations,
	...emailImageOperations,
	...formOperations,
	...integrationOperations,
	...leadOperations,
	...leadEnrichmentOperations,
	...leadPersonOperations,
	...leadSearchOperations,
	...leadSyncOperations,
	...mailboxOperations,
	...mailboxGrantOperations,
	...mailboxImportOperations,
	...mailboxOAuthAppOperations,
	...mailboxSignInLinkOperations,
	...mailboxTagOperations,
	...meetingOperations,
	...oauthAppOperations,
	...outreachOperations,
	...pipelineOperations,
	...placementOperations,
	...placementBatchOperations,
	...placementMonitorOperations,
	...placementTestOperations,
	...templateOperations,
	...salesforceOperations,
	...segmentOperations,
	...sendingDomainOperations,
	...socialOperations,
	...socialAccountOperations,
	...socialConnectionOperations,
	...socialConversationOperations,
	...socialSearchOperations,
	...socialSavedSearchOperations,
	...storeOperations,
	...storeCloudflareAccountOperations,
	...storeDnsRecordOperations,
	...storeDomainOperations,
	...storeMailboxOperations,
	...storeOrderOperations,
	...suppressionOperations,
	...teamOperations,
	...toolMigrationOperations,
	...uniboxOperations,
	...warmupRoutingOperations,
	...webhookOperations,
	...workspaceOperations,
	...workspaceInvitationOperations,
	...workspaceMemberOperations,
	...workspaceRoleOperations,
];

export const fieldProperties: INodeProperties[] = [
	...advisorFields,
	...agentToolFields,
	...aiSkillFields,
	...analyticsFields,
	...apiKeyFields,
	...apolloFields,
	...auditLogFields,
	...automationFields,
	...campaignFields,
	...campaignVariantFields,
	...folderFields,
	...campaignLeadFields,
	...campaignReviewFields,
	...campaignStepFields,
	...clientConnectLinkFields,
	...clientReportFields,
	...companyEnrichFields,
	...contactFields,
	...contactCategoryFields,
	...contactImportFields,
	...contactNoteFields,
	...crmFields,
	...crmContactFields,
	...crmTaskFields,
	...crmTaskTypeFields,
	...deadLetterFields,
	...dealFields,
	...deliverabilityFields,
	...emailImageFields,
	...formFields,
	...integrationFields,
	...leadFields,
	...leadEnrichmentFields,
	...leadPersonFields,
	...leadSearchFields,
	...leadSyncFields,
	...mailboxFields,
	...mailboxGrantFields,
	...mailboxImportFields,
	...mailboxOAuthAppFields,
	...mailboxSignInLinkFields,
	...mailboxTagFields,
	...meetingFields,
	...oauthAppFields,
	...outreachFields,
	...pipelineFields,
	...placementFields,
	...placementBatchFields,
	...placementMonitorFields,
	...placementTestFields,
	...templateFields,
	...salesforceFields,
	...segmentFields,
	...sendingDomainFields,
	...socialFields,
	...socialAccountFields,
	...socialConnectionFields,
	...socialConversationFields,
	...socialSearchFields,
	...socialSavedSearchFields,
	...storeFields,
	...storeCloudflareAccountFields,
	...storeDnsRecordFields,
	...storeDomainFields,
	...storeMailboxFields,
	...storeOrderFields,
	...suppressionFields,
	...teamFields,
	...toolMigrationFields,
	...uniboxFields,
	...warmupRoutingFields,
	...webhookFields,
	...workspaceFields,
	...workspaceInvitationFields,
	...workspaceMemberFields,
	...workspaceRoleFields,
];
