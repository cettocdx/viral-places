import { create } from 'zustand';

/**
 * Sound choice for the session: videos start muted; once the viewer turns sound on, it stays on from video to
 * video and from the feed to a venue page (and back) until they mute again. Not persisted: every launch starts quiet.
 */
export const useSoundStore = create<{ muted: boolean; setMuted: (muted: boolean) => void }>()((set) => ({
  muted: true,
  setMuted: (muted) => set({ muted }),
}));
