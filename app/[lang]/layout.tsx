import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { getLessons, searchDocs, tracks } from "@/lib/content";
import { LANGS, type Lang } from "@/lib/types";
export const dynamicParams = false;
export const generateStaticParams = () => LANGS.map((lang) => ({ lang }));
export default async function LangLayout({ children, params }: LayoutProps<"/[lang]">) {
  const lang = (await params).lang as Lang;
  const all = getLessons(lang);
  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-accent focus:px-4 focus:py-2 focus:text-on-accent">Tới nội dung chính</a>
      <Header lang={lang} docs={searchDocs(lang).filter((d) => all.find((l) => l.id === d.id)?.hasContent)} lessons={all.filter((l) => l.hasContent).map((l) => ({ id: l.id }))} tracks={tracks} footer={<Footer />}>{children}</Header>
    </>
  );
}
