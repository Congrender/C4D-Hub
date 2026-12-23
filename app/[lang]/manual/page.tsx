import ManualView from "@/components/ManualView";
import { getLessons } from "@/lib/content";
import type { Lang } from "@/lib/types";
export const metadata = { title: "Tài liệu gốc" };
export default async function Page({ params }: PageProps<"/[lang]/manual">) { const lang = (await params).lang as Lang; return <ManualView lang={lang} ready={getLessons(lang).filter((l) => l.hasContent).map((l) => l.id)} />; }
