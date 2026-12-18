# Changelog

## 0.10.0

- Added `client.posts.editPublished()` to edit text on one published Facebook, LinkedIn, Google Business Profile, or eligible X post while keeping its media.
- Added filtering posts by `accountId`, post titles in list and detail responses, and `refundStatus` when canceling scheduled posts.
- Added Instagram Unified Login, Facebook feed location tags, and optional opening messages with a button for comment automations.
- TypeScript upgrade note — handle `null` for analytics `mediaType` and the new `awaiting_reply` status in comment automation logs. Response fixtures may need the new required fields.

## 0.9.1

- Added headless account-selection flows for Instagram and Google Business Profile.
- Added Google Business Profile reviews, review replies, performance metrics, and search-keyword analytics.
- Added follower counts, Instagram audio search, YouTube playlist and video management, and media deletion.
- Added media alt text, account-connection webhook events, and expanded Facebook, Instagram, and YouTube publishing options.

## 0.9.0

- Grouped integration moves, comments, messages, comment automations, post editing and syncing, and LinkedIn lookup into resource-based SDK namespaces.
- Added creating and editing draft posts, editing scheduled posts through the unified posts API, and Facebook Page Stories.
- Added syncing posts published outside PostPeer and filtering posts by their source.
- Added creating, listing, updating, deleting, and inspecting comment automations.
- Added LinkedIn organization lookup and connected-integration sorting and sync-capability fields.

## 0.8.6

- Added retrying failed platform targets for a post.
- Added Instagram follower statistics, account insights, and audience demographics.
- Added Trial Reels, Reel audio names, and idempotency keys for post creation.
- Added integration insight-permission status and profile names.

## 0.8.5

- Added listing, creating, replying to, hiding, unhiding, and deleting comments on supported Meta platforms.
- Added listing Instagram conversations, fetching their messages, and sending DM replies.

## 0.8.4

- Added moving connected integrations between profiles.
- Added authentication status and failure-reason fields to connected integrations.
- Added Instagram collaborator invitations for feed posts, carousels, and Reels.
- Added exact integration-ID matching when searching connected integrations.

## 0.8.3

- Added Facebook Page selection methods for multi-page OAuth connections.
- Added fetching details for a single connected integration.

## 0.8.2

- Added scheduled-post editing through `client.posts.scheduled.edit()`.
- Added LinkedIn company-page mentions and Instagram Story publishing options.

## 0.8.1

- Standardized the public SDK class name as `PostPeer` throughout generated code and documentation.

## 0.8.0

- Rebuilt the SDK with Hey API from the PostPeer OpenAPI specification.
- Added the `PostPeer` client with retries, timeouts, and typed errors.
- Simplified generation, testing, packaging, and releases.

Earlier release history remains available in Git tags.
