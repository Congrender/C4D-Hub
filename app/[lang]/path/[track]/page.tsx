import TrackView from "@/components/TrackView";
import { getLessons, tracks } from "@/lib/content";
import type { Lang } from "@/lib/types";
export const dynamicParams = false;
export const generateStaticParams = () => tracks.map((t) => ({ track: t.id }));
export async function generateMetadata({ params }: PageProps<"/[lang]/path/[track]">) { const { track } = await params; return { title: `Lộ trình ${tracks.find((t) => t.id === track)!.title.vi}` }; }
export default async function Page({ params }: PageProps<"/[lang]/path/[track]">) { const { lang, track } = await params; return <TrackView lang={lang as Lang} track={tracks.find((t) => t.id === track)!} tracks={tracks} lessons={getLessons(lang as Lang)} />; }
