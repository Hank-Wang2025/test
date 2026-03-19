# Music Therapy Audio Playback Design

**Date:** 2026-03-17
**Project Root:** `D:\test`

## Goal

Extend the existing Electron app so the UI can play and pause a local audio file at `music/test.mp3` and show the current playback state.

## Scope

This change will update:

- `ui/index.html`
- `ui/renderer.js`

The feature will add:

- one playback toggle button
- one playback status display
- one local audio element targeting `music/test.mp3`

This change will not add:

- playlists
- volume controls
- seek controls
- background audio service logic
- main-process audio handling

## Architecture

The feature will use the browser audio stack already available in the Electron renderer.

- `ui/index.html` will define the playback button, playback status text, and a local `<audio>` element
- `ui/renderer.js` will own playback state rendering and the play/pause toggle behavior
- the audio source will be a relative path from the UI page to `../music/test.mp3`

This keeps the implementation small and avoids unnecessary IPC or service-layer complexity for a single local track.

## UI Behavior

The page will show:

- the existing therapy controls
- one playback button
- one playback status label

Playback state rules:

- initial state is `stopped`
- clicking the button while stopped or paused calls `audio.play()` and updates the state to `playing`
- clicking the button while playing calls `audio.pause()` and updates the state to `paused`
- when the audio fires `ended`, the state returns to `stopped`
- button text changes with state, using `播放` when inactive and `暂停` when currently playing

## Error Handling

This version uses lightweight failure handling:

- if playback fails, the UI falls back to `stopped`
- if the audio file is missing, the UI remains usable and does not crash
- no custom modal or notification UI is required

## Testing Strategy

Verification should confirm:

- `index.html` contains the playback button, status node, and audio element
- `renderer.js` can toggle between play and pause states
- the visible playback status updates correctly for `stopped`, `playing`, and `paused`
- the UI resets to `stopped` when playback ends

## Environment Notes

- The current workspace does **not** contain `music/test.mp3` yet.
- The implementation can still wire the UI to that path, but real playback verification requires the file to be present.
- This workspace is not a Git repository, so the design document cannot be committed here.
- The current harness does not expose `spawn_agent`, so the normal spec review loop is replaced with local manual review in this session.
