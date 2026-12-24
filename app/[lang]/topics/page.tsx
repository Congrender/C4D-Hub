import { TopicsIndex } from "@/components/TopicView";
export const metadata = { title: "Kiến thức", description: "Cinema 4D, Redshift và Octane theo từng chủ đề: ý chính, chọn công cụ nào khi nào, bài học và cách sửa lỗi." };
export default async function Page({ params }: { params: Promise<{ lang: string }> }) { return <TopicsIndex lang={(await params).lang} />; }
