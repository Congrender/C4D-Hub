import Dashboard from "@/components/Dashboard";
import { getLessons, modules, tracks } from "@/lib/content";
import type { Lang } from "@/lib/types";
export default async function Home({ params }: PageProps<"/[lang]">) { const lang = (await params).lang as Lang; return <Dashboard lang={lang} lessons={getLessons(lang)} modules={modules} tracks={tracks} />; }
