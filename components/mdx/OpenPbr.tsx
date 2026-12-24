import Callout from "./Callout";
const MAP = [["Base Color", "Base › Color"], ["Reflection Weight, Color", "Specular › Weight, Color"], ["Reflection Roughness", "Specular › Roughness"], ["Reflection IOR", "Specular › IOR"], ["Sheen", "Fuzz"], ["Subsurface Radius (màu)", "Subsurface › Radius Scale"], ["Subsurface Scale (khoảng cách)", "Subsurface › Radius"], ["Emission Radiance", "Emission › Luminance"]];
/** Từ Cinema 4D 2026.2, vật liệu Redshift tạo mới mặc định là OpenPBR. Ghi chú đổi tên dùng chung cho các bài vật liệu. */
export default function OpenPbr() {
  return (
    <Callout type="note" title="Bấm đúp ra OpenPBR chứ không phải Standard?">
      <p>Đúng như vậy từ bản 2026.2. Bạn làm bài bằng loại nào cũng được, vì các thông số chính giống nhau. Muốn đúng tên như trong bài thì tạo từ menu <b>Create › Redshift › Materials</b>.</p>
      <details className="mt-2"><summary className="min-h-11 cursor-pointer py-2 font-semibold">Xem bảng đổi tên</summary>
        <table className="mt-1 w-full text-left text-[15px]"><thead><tr><th className="pr-4 text-[13px] font-semibold">Standard, dùng trong bài</th><th className="text-[13px] font-semibold">OpenPBR</th></tr></thead><tbody>{MAP.map(([a, b]) => <tr key={a}><td className="pr-4">{a}</td><td>{b}</td></tr>)}</tbody></table>
        <p className="mt-2">Hai dòng Subsurface dễ nhầm nhất: chữ <b>Radius</b> ở hai loại chỉ hai thứ khác nhau.</p></details>
    </Callout>
  );
}
