// Website: announcements are not pushed to browsers; they show on the Announcements page.
import type { Lang } from '../i18n';

export async function syncAnnouncementTopic(_on: boolean, _lang: Lang) {}
export function listenForAnnouncements(_onOpen: () => void): () => void { return () => {}; }
