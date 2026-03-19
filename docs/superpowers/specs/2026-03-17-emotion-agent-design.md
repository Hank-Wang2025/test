# Emotion Agent Design

**Date:** 2026-03-17
**Project Root:** `D:\test`

## Goal

Add an `emotion_agent` module backed by mock data so the UI can switch between `焦虑`, `放松`, and `疲劳` at any time and display the current emotion.

## Scope

This change will add or update:

- `emotion_agent.js`
- `preload.js`
- `ui/index.html`
- `ui/renderer.js`

This change will support:

- storing a current emotion value
- switching emotion from button clicks
- exposing emotion state through the preload bridge
- rendering the current emotion in the UI
- switching emotion repeatedly without restrictions

This change will not add:

- real emotion inference
- persistence
- coupling between emotion state and therapy/session state

## Architecture

`emotion_agent.js` will be a standalone in-memory state module parallel to the existing therapy flow.

It will expose:

- `getEmotion()`
- `setEmotion(nextEmotion)`
- `subscribeEmotion(listener)`

`preload.js` will forward those methods to the renderer.  
`ui/renderer.js` will render the current emotion and bind the three emotion buttons.

## State Model

Supported emotion values:

- `焦虑`
- `放松`
- `疲劳`

Initial mock state:

- `放松`

Behavior rules:

- any supported button click replaces the current emotion immediately
- repeated switches are allowed
- unsupported values fall back to the current emotion or the default `放松`

## UI Behavior

The page will include an emotion section showing:

- the current emotion
- buttons for `焦虑`
- `放松`
- `疲劳`

Clicking any button updates the visible emotion immediately.

## Error Handling

This version uses minimal defensive behavior:

- invalid emotion values are ignored or normalized to a safe value
- missing preload emotion methods should not crash the page

## Testing Strategy

Verification should confirm:

- `emotion_agent.js` stores and updates the current emotion
- subscribers are notified on emotion change
- preload exposes the emotion methods
- the renderer can render and switch emotions
- the HTML contains the new emotion section and buttons

## Environment Notes

- This workspace is not a Git repository, so the design document cannot be committed here.
- The current harness does not expose `spawn_agent`, so the normal spec review loop is replaced with local manual review in this session.
