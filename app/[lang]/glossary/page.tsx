import GlossaryView from "@/components/GlossaryView";
export const metadata = { title: "Thuật ngữ", description: "Thuật ngữ 3D bằng tiếng Việt và bảng quy đổi Redshift, Octane, Blender, Houdini, Maya." };
export default async function Page({ params }: { params: Promise<{ lang: string }> }) { return <GlossaryView lang={(await params).lang} />; }
