import NewsView from "@/components/NewsView";
export const metadata = { title: "Mới trong 2027", description: "Điểm mới của Cinema 4D, Redshift, Octane 2027 và những chỗ video hướng dẫn cũ không còn khớp." };
export default async function Page({ params }: { params: Promise<{ lang: string }> }) { return <NewsView lang={(await params).lang} />; }
