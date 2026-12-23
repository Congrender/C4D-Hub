import CatalogView from "@/components/CatalogView";
import type { Lang } from "@/lib/types";
export const metadata = { title: "Danh mục" };
export default async function Page({ params }: PageProps<"/[lang]/catalog">) { return <CatalogView lang={(await params).lang as Lang} />; }
