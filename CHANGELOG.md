# Changelog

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
