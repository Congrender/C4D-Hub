import SettingsView from "@/components/SettingsView";
import { tracks } from "@/lib/content";
import type { Lang } from "@/lib/types";
export const metadata = { title: "Cài đặt" };
export default async function Page({ params }: PageProps<"/[lang]/settings">) { return <SettingsView lang={(await params).lang as Lang} tracks={tracks} />; }
