import CoverageView from "@/components/CoverageView";
import { coverage } from "@/lib/coverage";
export const metadata = { title: "Độ phủ" };
export default async function Page({ params }: PageProps<"/[lang]/coverage">) { return <CoverageView data={coverage()} lang={(await params).lang} build={process.env.NEXT_PUBLIC_BUILD || "dev"} />; }
