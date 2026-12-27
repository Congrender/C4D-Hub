import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowRight, Clock } from "lucide-react";
import { compileMDX } from "next-mdx-remote/rsc";
import remarkGfm from "remark-gfm";
import { DocLink, SrcTag, Verified } from "@/components/bits";
import CameraSandbox from "@/components/CameraSandbox";
import ColorSandbox from "@/components/ColorSandbox";
import CurveSandbox from "@/components/CurveSandbox";
import EffectorSandbox from "@/components/EffectorSandbox";
import LightSandbox from "@/components/LightSandbox";
import UVSandbox from "@/components/UVSandbox";
import RenderViewSandbox from "@/components/RenderViewSandbox";
import HdriSandbox from "@/components/HdriSandbox";
import MatchSandbox from "@/components/MatchSandbox";
import NodeSandbox from "@/components/NodeSandbox";
import GlassSandbox from "@/components/GlassSandbox";
import VolumeSandbox from "@/components/VolumeSandbox";
import RigidSandbox from "@/components/RigidSandbox";
import ClothSandbox from "@/components/ClothSandbox";
import FractureSandbox from "@/components/FractureSandbox";
import GrowSandbox from "@/components/GrowSandbox";
import LiquidSandbox from "@/components/LiquidSandbox";
import VolBuildSandbox from "@/components/VolBuildSandbox";
import ScatterSandbox from "@/components/ScatterSandbox";
import SculptSandbox from "@/components/SculptSandbox";
import TakeSandbox from "@/components/TakeSandbox";
import ExportSandbox from "@/components/ExportSandbox";
import XpressoSandbox from "@/components/XpressoSandbox";
import IKSandbox from "@/components/IKSandbox";
import HairSandbox from "@/components/HairSandbox";
import ToonSandbox from "@/components/ToonSandbox";
import TopoSandbox from "@/components/TopoSandbox";
import WeightSandbox from "@/components/WeightSandbox";
import RigFitSandbox from "@/components/RigFitSandbox";
import ControlSandbox from "@/components/ControlSandbox";
import MorphSandbox from "@/components/MorphSandbox";
import BounceSandbox from "@/components/BounceSandbox";
import WalkSandbox from "@/components/WalkSandbox";
import ClipSandbox from "@/components/ClipSandbox";
import FieldMixSandbox from "@/components/FieldMixSandbox";
import CapsuleSandbox from "@/components/CapsuleSandbox";
import NodeWireSandbox from "@/components/NodeWireSandbox";
import LoopNodeSandbox from "@/components/LoopNodeSandbox";
import FaceNodeSandbox from "@/components/FaceNodeSandbox";
import PackSandbox from "@/components/PackSandbox";
import PySandbox from "@/components/PySandbox";
import ParticleRuleSandbox from "@/components/ParticleRuleSandbox";
import TrackSandbox from "@/components/TrackSandbox";
import PlateSandbox from "@/components/PlateSandbox";
import SoundSandbox from "@/components/SoundSandbox";
import HardEdgeSandbox from "@/components/HardEdgeSandbox";
import RoomSandbox from "@/components/RoomSandbox";
import ShotSandbox from "@/components/ShotSandbox";
import ProductLightSandbox from "@/components/ProductLightSandbox";
import DayNightSandbox from "@/components/DayNightSandbox";
import LayerMatSandbox from "@/components/LayerMatSandbox";
import ArchMatSandbox from "@/components/ArchMatSandbox";
import ComposeSandbox from "@/components/ComposeSandbox";
import MoodSandbox from "@/components/MoodSandbox";
import BoardSandbox from "@/components/BoardSandbox";
import GradeSandbox from "@/components/GradeSandbox";
import FarmSandbox from "@/components/FarmSandbox";
import ReelSandbox from "@/components/ReelSandbox";
import AovSandbox from "@/components/AovSandbox";
import VramSandbox from "@/components/VramSandbox";
import LoopSandbox from "@/components/LoopSandbox";
import StudioSandbox from "@/components/StudioSandbox";
import PortalSandbox from "@/components/PortalSandbox";
import TypeSandbox from "@/components/TypeSandbox";
import SimSandbox from "@/components/SimSandbox";
import CompSandbox from "@/components/CompSandbox";
import ClonerSandbox from "@/components/ClonerSandbox";
import Icon from "@/components/Icon";
import Kbd from "@/components/Kbd";
import LatheSandbox from "@/components/LatheSandbox";
import MaterialSandbox from "@/components/MaterialSandbox";
import NavSandbox from "@/components/NavSandbox";
import NoiseSandbox from "@/components/NoiseSandbox";
import LessonActions from "@/components/LessonActions";
import OpenPbr from "@/components/mdx/OpenPbr";
import Callout from "@/components/mdx/Callout";
import Engine from "@/components/mdx/Engine";
import { Option, Question, Quiz } from "@/components/mdx/Quiz";
import SubdivSandbox from "@/components/SubdivSandbox";
import TreeSandbox from "@/components/TreeSandbox";
import LessonNav, { TrackSpot } from "@/components/LessonNav";
import Rubric from "@/components/Rubric";
import Practice, { type PracticeSet } from "@/components/Practice";
import practice from "@/content/practice.json";
import rubrics from "@/content/rubrics.json";
import ItemIcon, { hasOwnIcon } from "@/components/ItemIcon";
import { catalogRows, explained, getLessons, modules, readLesson, testParts, tracks, viName } from "@/lib/content";
import { SOURCES, fold, splitKey } from "@/lib/app";
import { sectionOf } from "@/lib/lesson-sections";
import type { Lang } from "@/lib/types";

export const dynamicParams = false;
export const generateStaticParams = () => getLessons("vi").filter((l) => l.hasContent).map((l) => ({ id: l.id }));
const slug = (s: string) => fold(s).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const TONE = { accent: "bg-accent-soft text-accent-ink", info: "bg-info-soft text-link", success: "bg-success-soft text-success", warning: "bg-warning-soft text-warning", neutral: "bg-sunken text-muted" };
export async function generateMetadata({ params }: PageProps<"/[lang]/lessons/[id]">): Promise<Metadata> { const { id } = await params; return { title: getLessons("vi").find((l) => l.id === id)!.title.vi }; }
export default async function LessonPage({ params }: PageProps<"/[lang]/lessons/[id]">) {
  const { lang: l, id } = await params; const lang = l as Lang;
  const all = getLessons(lang); const lesson = all.find((x) => x.id === id)!;
  const mod = modules.find((m) => m.id === lesson.module)!; const { fm, body } = readLesson(id, lang)!, parts = testParts(fm, body);
  const toc = [...body.matchAll(/^##\s+(.+)$/gm)].map((m) => ({ id: slug(m[1]), label: m[1].trim() })); if (id in rubrics) toc.push({ id: "tu-cham", label: "Tự chấm" });
  const { content } = await compileMDX({
    source: body, options: { mdxOptions: { remarkPlugins: [remarkGfm] } },
    components: {
      h2: ({ children }: { children?: ReactNode }) => { const s = slug(String(children)), sec = sectionOf(s); return <h2 id={s} className="lesson-h2">{sec && <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-md ${TONE[sec.tone]}`}><Icon name={sec.icon} size={20} /></span>}<span className="min-w-0">{children}</span></h2>; },
      table: ({ children }: { children?: ReactNode }) => <div className="overflow-x-auto"><table>{children}</table></div>,
      OpenPbr, Callout, Engine, Kbd, ReelSandbox, FarmSandbox, GradeSandbox, BoardSandbox, MoodSandbox, ComposeSandbox, ArchMatSandbox, LayerMatSandbox, DayNightSandbox, ProductLightSandbox, ShotSandbox, RoomSandbox, HardEdgeSandbox, SoundSandbox, PlateSandbox, TrackSandbox, ParticleRuleSandbox, PySandbox, PackSandbox, FaceNodeSandbox, LoopNodeSandbox, NodeWireSandbox, CapsuleSandbox, FieldMixSandbox, ClipSandbox, WalkSandbox, BounceSandbox, MorphSandbox, ControlSandbox, RigFitSandbox, WeightSandbox, TopoSandbox, XpressoSandbox, IKSandbox, HairSandbox, ToonSandbox, VolBuildSandbox, ScatterSandbox, SculptSandbox, TakeSandbox, ExportSandbox, RigidSandbox, ClothSandbox, FractureSandbox, GrowSandbox, LiquidSandbox, CompSandbox, SimSandbox, TypeSandbox, PortalSandbox, StudioSandbox, LoopSandbox, VramSandbox, AovSandbox, VolumeSandbox, GlassSandbox, NodeSandbox, MatchSandbox, HdriSandbox, RenderViewSandbox, CameraSandbox, ColorSandbox, CurveSandbox, EffectorSandbox, LightSandbox, UVSandbox, ClonerSandbox, LatheSandbox, NavSandbox, SubdivSandbox, TreeSandbox, MaterialSandbox, NoiseSandbox, Practice: () => <Practice id={id} data={(practice as Record<string, PracticeSet>)[id]} tracks={tracks.map((t) => ({ id: t.id, title: t.title.vi, icon: t.icon }))} />, Question, Option, Quiz: (p: { children?: ReactNode }) => <Quiz {...p} lang={lang} lessonId={id} />,
    },
  });
  // Công cụ được gọi tên trong bài và có trang riêng, mục có icon riêng đứng trước.
  const typeOf = new Map(catalogRows().map((r) => [r[0], r[2]]));
  const tools = explained.filter((e) => e.lessons.includes(id) && body.includes(e.name.replace(/ Object$/, ""))).map((e) => ({ id: e.id, name: e.name, type: typeOf.get(e.id)! })).sort((a, b) => Number(hasOwnIcon(b.id)) - Number(hasOwnIcon(a.id))).slice(0, 9);
  return (
    <article className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_240px]">
      <div className="min-w-0">
        <nav aria-label="Đường dẫn" className="text-sm text-muted"><Link className="hover:text-ink" href={`/${lang}/path/#${mod.id}`}>{mod.title[lang]}</Link><TrackSpot id={id} tracks={tracks} ready={all.filter((x) => x.hasContent).map((x) => x.id)} /></nav>
        <h1 className="mt-2 max-w-[24ch] text-[30px] font-extrabold leading-[1.15] tracking-tight sm:text-[36px]">{fm.title}</h1>
        <p className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted"><span className="inline-flex items-center gap-1"><Clock size={14} aria-hidden />{lesson.minutes} phút</span><span>{lesson.sources.every((x) => splitKey(x.path).src === "c4d") ? `Cinema 4D ${SOURCES.c4d.version}` : `Redshift ${SOURCES.rs.version}, Octane ${SOURCES.oc.version}`}</span>{parts.length ? parts.map((p) => <Verified key={p.id} status={p.ok ? "app" : "docs"} checked={fm.checked} part={p.label} />) : <Verified status={fm.verified} checked={fm.checked} />}</p>
        <div className="prose-tt mt-4">{content}</div>
        {id in rubrics && <Rubric id={id} data={rubrics[id as keyof typeof rubrics]} />}
        <ul className="mt-2 grid gap-2 sm:grid-cols-2">
          {lesson.sources.map((s) => { const { src, path } = splitKey(s.path); return <li key={s.path} className="rounded-md border border-line bg-raised p-3"><SrcTag src={src} /><DocLink src={src} path={path} className="block font-medium hover:text-accent-ink">{s.title}</DocLink></li>; })}
        </ul>
        {tools.length > 0 && <section className="mt-8"><h2 className="font-semibold">Tra công cụ trong bài</h2><ul className="mt-3 grid gap-2 sm:grid-cols-2 xl:grid-cols-3">{tools.map((x) => <li key={x.id}><Link href={`/${lang}/catalog/${x.id}/`} className="flex h-full min-h-12 items-center gap-3 rounded-md border border-line bg-raised px-3 py-2 hover:border-accent"><ItemIcon id={x.id} type={x.type} size={24} /><span className="min-w-0"><span className="block truncate text-sm font-medium leading-5">{x.name}</span><span className="block truncate text-[13px] leading-5 text-muted">{viName(x.id)}</span></span></Link></li>)}</ul></section>}
        <div className="mt-10 flex flex-wrap items-center gap-3 border-t border-line pt-6"><LessonActions id={id} lang={lang} /><LessonNav id={id} lang={lang} tracks={tracks} lessons={all.filter((x) => x.hasContent).map((x) => ({ id: x.id, title: x.title[lang] }))} /></div>
      </div>
      <aside className="hidden lg:sticky lg:top-20 lg:block lg:self-start"><nav aria-label="Trong bài này"><p className="mb-2 text-sm font-semibold">Trong bài này</p><ul className="border-l border-line text-sm">{toc.map((x) => <li key={x.id}><a href={`#${x.id}`} className="-ml-px flex min-h-9 items-center gap-2 border-l-2 border-transparent pl-3 text-muted hover:border-accent hover:text-ink">{sectionOf(x.id) && <Icon name={sectionOf(x.id)!.icon} size={14} />}{x.label}</a></li>)}</ul></nav></aside>
    </article>
  );
}
