import HelpView from "@/components/HelpView";
export const metadata = { title: "Gỡ rối", description: "Chọn triệu chứng, trả lời vài câu và biết cần sửa ở đâu trong Cinema 4D, Redshift, Octane." };
export default async function Page({ params }: { params: Promise<{ lang: string }> }) { return <HelpView lang={(await params).lang} />; }
