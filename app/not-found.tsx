import Link from "next/link";
export default function NotFound() {
  return <main className="mx-auto max-w-xl px-6 py-24 text-center"><h1 className="text-[28px] font-extrabold leading-9">Không tìm thấy trang này</h1><p className="mt-6"><Link className="text-link underline" href="/vi/">Về trang chính</Link></p></main>;
}
