---
name: socketio-contract-handler
description: >-
  Implements real-time chat (HU-23) and notifications (HU-26) over Socket.IO
  following Riwi Social's JWT handshake, room validation, clientMessageId
  idempotency, optimistic UI, and reconnection refetch rules. Use whenever
  working on WebSocket providers, chat, or real-time notifications.
---

# Socket.IO Contract Handler — Riwi Social

## Scope & Guardrails

- In the MVP, Socket.IO is strictly scoped to **Chat (`NEW_MESSAGE`)** and **Notifications (`NEW_NOTIFICATION`)**. Never use sockets for the social feed.
- Always consult `contracts/api-and-events.md` for exact event names and payloads.

## Frontend Rules (`riwi-social-frontend`)

1. Initialize the single shared socket connection inside `SocketProvider` only after a valid JWT session exists in `authStore`; disconnect cleanly on logout.
2. Never instantiate `io()` inside a page or component. Expose `useChatSocket` and `useNotificationsSocket`.
3. Every `socket.on(...)` registered inside `useEffect` MUST be unregistered in the cleanup function (`socket.off(...)`).
4. **Idempotent Optimistic Chat (`send_message`):**
   - Generate a temporary UUID `clientMessageId` via `crypto.randomUUID()`.
   - Render the message immediately as `"enviando"` in the TanStack Query cache.
   - When `NEW_MESSAGE` arrives with the matching `clientMessageId`, replace the optimistic entry with the server-confirmed record (deduplicating cleanly).
5. **Reconnection Resilience:** On `connect` after a drop, re-emit `join_conversation` for the active conversation and trigger a TanStack Query `refetch` for messages and notifications to recover missed events.
6. **Graduate Rule (`RN-12`):** In direct chat UI, hide/disable starting a new 1-on-1 conversation with an active `CODER` if the current user is `GRADUATE` (graduates can only reply to existing threads).
