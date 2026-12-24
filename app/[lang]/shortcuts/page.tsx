import ShortcutsView from "@/components/ShortcutsView";
export const metadata = { title: "Phím tắt", description: "Phím tắt Cinema 4D bằng tiếng Việt, có bàn phím ảo và bài luyện bấm phím thật." };
export default async function Page({ params }: { params: Promise<{ lang: string }> }) { return <ShortcutsView lang={(await params).lang} />; }
