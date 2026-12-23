import PathView from "@/components/PathView";
import { getLessons, modules, tracks } from "@/lib/content";
import type { Lang } from "@/lib/types";
export const metadata = { title: "Lộ trình" };
export default async function Page({ params }: PageProps<"/[lang]/path">) { const lang = (await params).lang as Lang; return <PathView lang={lang} lessons={getLessons(lang)} modules={modules} tracks={tracks} />; }
