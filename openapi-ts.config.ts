import { readFileSync } from 'node:fs';
import { defineConfig } from '@hey-api/openapi-ts';

const operationPaths: Record<string, string[]> = {
  healthCheck: ['health', 'check'],
  healthCheckAuth: ['health', 'verifyAccessKey'],
  getLinkedInSelection: ['connect', 'linkedin', 'getSelection'],
  submitLinkedInSelection: ['connect', 'linkedin', 'submitSelection'],
  getFacebookSelection: ['connect', 'facebook', 'getSelection'],
  submitFacebookSelection: ['connect', 'facebook', 'submitSelection'],
  getOAuthUrl: ['connect', 'getOAuthUrl'],
  connectBluesky: ['connect', 'bluesky'],
  listIntegrations: ['connect', 'integrations', 'list'],
  getIntegration: ['connect', 'integrations', 'get'],
  moveIntegration: ['connect', 'integrations', 'move'],
  disconnectIntegration: ['connect', 'integrations', 'disconnect'],
  createProfile: ['profiles', 'create'],
  listProfiles: ['profiles', 'list'],
  getProfile: ['profiles', 'get'],
  updateProfile: ['profiles', 'update'],
  deleteProfile: ['profiles', 'delete'],
  createApp: ['apps', 'create'],
  listApps: ['apps', 'list'],
  getApp: ['apps', 'get'],
  updateApp: ['apps', 'update'],
  deleteApp: ['apps', 'delete'],
  testNotification: ['notifications', 'test'],
  createNotification: ['notifications', 'create'],
  listNotifications: ['notifications', 'list'],
  getNotification: ['notifications', 'get'],
  updateNotification: ['notifications', 'update'],
  deleteNotification: ['notifications', 'delete'],
  listPlatforms: ['platforms', 'list'],
  createPost: ['posts', 'create'],
  listPosts: ['posts', 'list'],
  getPost: ['posts', 'get'],
  editPublishedPost: ['posts', 'editPublished'],
  editPost: ['posts', 'edit'],
  deletePost: ['posts', 'delete'],
  syncExternalPosts: ['posts', 'syncExternal'],
  listScheduledPosts: ['posts', 'scheduled', 'list'],
  editScheduledPost: ['posts', 'scheduled', 'edit'],
  cancelScheduledPost: ['posts', 'scheduled', 'cancel'],
  reschedulePost: ['posts', 'scheduled', 'reschedule'],
  retryPost: ['posts', 'retry'],
  listComments: ['comments', 'list'],
  createComment: ['comments', 'create'],
  deleteComment: ['comments', 'delete'],
  hideComment: ['comments', 'hide'],
  listConversations: ['messages', 'listConversations'],
  sendMessage: ['messages', 'send'],
  getConversationMessages: ['messages', 'getConversation'],
  listCommentAutomations: ['commentAutomations', 'list'],
  createCommentAutomation: ['commentAutomations', 'create'],
  listCommentAutomationPosts: ['commentAutomations', 'posts', 'list'],
  updateCommentAutomation: ['commentAutomations', 'update'],
  deleteCommentAutomation: ['commentAutomations', 'delete'],
  listCommentAutomationLogs: ['commentAutomations', 'logs', 'list'],
  lookupLinkedInOrganization: ['linkedin', 'lookupOrganization'],
  createMediaUpload: ['media', 'upload'],
  getAnalytics: ['analytics', 'get'],
  getInstagramFollowerStats: ['analytics', 'instagram', 'getFollowerStats'],
  getInstagramAccountInsights: ['analytics', 'instagram', 'getAccountInsights'],
  getInstagramDemographics: ['analytics', 'instagram', 'getDemographics'],
  getUsage: ['usage', 'get'],
  getPinterestBoards: ['pinterest', 'getBoards'],
  getTikTokCreatorInfo: ['tiktok', 'getCreatorInfo'],
  aiWriteContent: ['ai', 'write'],
  aiGenerateImage: ['ai', 'generateImage'],
};

// The API emits OpenAPI 3.1 null branches in a 3.0 document. Hey API
// otherwise generates unknown for these unions. Keep the fetched spec intact.
const specification = JSON.parse(readFileSync('./openapi.json', 'utf8'), (key, schema) => {
  if ((key === 'mediaType' || key === 'opener') && Array.isArray(schema?.anyOf)) {
    schema.anyOf = schema.anyOf.map((variant: { type: string }) =>
      variant.type === 'null' ? { enum: [null], nullable: true } : variant,
    );
  }
  return schema;
});

export default defineConfig({
  input: specification,
  output: {
    path: './src/generated',
  },
  plugins: [
    {
      name: '@hey-api/client-fetch',
    },
    {
      name: '@hey-api/sdk',
      auth: true,
      paramsStructure: 'grouped',
      operations: {
        containerName: 'PostPeer',
        nesting(operation) {
          return operationPaths[operation.operationId ?? ''] ?? [operation.operationId ?? 'request'];
        },
        strategy: 'single',
      },
    },
  ],
});
