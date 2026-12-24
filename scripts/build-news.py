"""Sinh content/news.json cho trang Mới trong 2027. Chạy: python3 scripts/build-news.py
Nguồn: ghi chú phát hành của Maxon, Redshift và diễn đàn OTOY, đọc ngày 24/12/2026."""
import json
L = {l["id"] for l in json.load(open("content/lessons.json"))}
EXP = {e["id"] for e in json.load(open("content/explained.json"))}
MAN = {k: {x[2] for x in json.load(open(f"public/data/manual-{k}.json"))} for k in ("c4d", "rs", "oc")}
C, R, O = "c4d", "rs", "oc"
RN, C27, C26 = "doc:rs:html/Release+Notes+Latest.html", "doc:c4d:html/33010.html", "https://help.maxon.net/c4d/2026/en-us/Content/html/33010.html"
OF = "https://render.otoy.com/forum/viewtopic.php?t="
def link(s):
    if not s or s.startswith("https://"): return
    if s[0] == "L" and s[1].isdigit(): assert s in L, s
    elif s[:4] == "doc:": k, p = s[4:].split(":", 1); assert p in MAN[k], s
    else: assert s in EXP, s
# phần mềm, bản, việc, trong video cũ, bây giờ, đọc thêm, nguồn
OLD = [
(R, "2026.2", "Tạo vật liệu mới", "Bấm đúp trong Material Manager ra Standard Material, hoặc RS Material còn cũ hơn.", "Bấm đúp ra OpenPBR Material. Cách nghĩ giống nhau, vài tên đổi: Reflection thành Specular, Sheen thành Fuzz.", "L3.3", "doc:c4d:html/5808.html"),
(C, "2026.3", "Trải UV", "Mở layout BP UV Edit và dùng các bảng của BodyPaint 3D.", "Có UV Editor mới hoàn toàn. Công cụ chọn, kéo, xoay giống khung nhìn 3D. Các bảng cũ đã bị gỡ.", "L1.10", C26),
(R, "2027.0", "Màu của ảnh render", "Ảnh xem qua ACES 1.0 SDR-video.", "Mặc định là ACES 2.0 SDR-video, tương phản dịu hơn. Cùng một cảnh sẽ ra màu khác video cũ, đó không phải lỗi.", "L2.4", "doc:c4d:html/DDOC-DOCUMENT_GROUP_PROJECTSETTINGS.html"),
(R, "2025.3", "Giấu Dome Light khỏi nền", "Bỏ tích Background của Dome Light, hoặc bỏ tích Visible của Area Light.", "Mở Contribution và kéo Camera về 0. Hai ô tích kia không còn.", "L3.2", RN),
(R, "2025.0", "Caustics", "Một số đèn và vật liệu tự tạo caustics.", "Caustics phải tự bật. Có công tắc chung cho cả cảnh.", "L3.5", RN),
(R, "2026.1", "Phóng to, xoay texture", "Nối riêng một node chỉnh tỉ lệ cho từng ảnh.", "Một node UV Context Projection nối vào vật liệu, chỉnh cả bộ ảnh cùng lúc.", "L3.4", C26),
(R, "2026.4", "Xem trước thật nhanh", "Chọn chế độ Redshift RT.", "RT đã bị thay bằng Redshift Live. Live chưa có tán xạ dưới bề mặt, khói, motion blur và AOV, nên ảnh cuối vẫn dùng Production.", "L3.1", "doc:rs:html/Redshift+Live.html"),
(R, "2026.8", "Menu của Redshift RenderView", "Hàng menu nằm riêng phía trên.", "Menu dời vào cạnh nút ba gạch để đỡ tốn chỗ.", "L3.1", RN),
(R, "", "Vật liệu khói, lửa", "Dùng Pyro Volume.", "Dùng Standard Volume, rồi bấm Presets để điền tên kênh của Pyro.", "L3.6", "doc:c4d:html/RS_Pyro_Volume_Startpage.html"),
(C, "2024.4", "Hạt", "Emitter kiểu cũ hoặc Thinking Particles.", "Hệ hạt mới chạy bằng card đồ họa, trong menu Simulate. Maxon khuyên dùng hệ này cho mọi dự án mới.", "L4.5", "doc:c4d:html/Particles_Introduction.html"),
(O, "2.0", "Giao diện Live Viewer", "Biểu tượng cũ ở Live Viewer, đèn và tag.", "Bộ biểu tượng mới. Vị trí gần như cũ, nên hãy dò theo tên khi rê chuột.", "L3.1", OF + "85864"),
(O, "", "Tách lớp ảnh", "Dùng mục Render Passes.", "Dùng AOV, trong Render AOV Manager. Cảnh cũ dùng Render Passes có thể chuyển sang.", "L3.7", "doc:oc:AOVsandComposites.html"),
]
# phần mềm, bản, mức (1 nên biết ngay, 2 khi cần, 3 nâng cao), tên, tóm tắt, đọc thêm, nguồn
NEW = [
(C, "2027.0", 1, "Scatter Object", "Rải cỏ, đá, cây lên bề mặt bằng một đối tượng duy nhất. Trước đây phải ghép Cloner, Effector và Field.", "L1.6", "doc:c4d:html/OMOGRAPH_FXSCATTER.html"),
(C, "2027.0", 1, "Gợi ý phím ngay trong khung nhìn", "Bấm mũi tên nhỏ cạnh tên công cụ ở mép trái khung nhìn để xem mọi phím và thao tác chuột của công cụ đó.", "L1.1", "doc:c4d:html/5593.html"),
(C, "2027.0", 1, "Gom tag cùng loại", "Bấm biểu tượng thư mục ở đầu Object Manager. Năm tag vật liệu thu lại còn một.", "L1.2", "doc:c4d:html/5743.html"),
(C, "2027.0", 1, "Bend kéo được hướng", "Có thêm vòng vàng để xoay hướng uốn ngay trong khung nhìn, khỏi gõ số vào Angle.", "L1.5", "doc:c4d:html/OBEND.html"),
(R, "2027.0", 1, "Tự nhận không gian màu theo tên file", "Ảnh có chữ albedo, basecolor được đặt sRGB. Ảnh có chữ normal, roughness, height được đặt Raw. Đặt tên file đúng thì đỡ sai.", "L2.4", C27),
(R, "2027.0", 1, "Tự lấy nét giữa khung hình", "Bật Auto Focus Distance trong Redshift Camera, máy luôn nét vào vật ở giữa.", "L1.9", C27),
(O, "2027.1", 1, "Xem trước gần như hết hạt", "Chế độ real-time neural trong Live Viewer cho ảnh sạch chỉ sau vài mẫu. Cần card NVIDIA. Dùng để xem và đặt đèn, ảnh cuối vẫn render như thường.", "L3.1", OF + "85940"),
(R, "2026.1", 2, "Texture displacement", "Lồi lõm thật mà không cần lưới dày. Mức chi tiết không còn phụ thuộc số điểm của vật.", "L3.4", C26),
(R, "2026.8", 2, "Scratches", "Node tạo vết xước, không cần tìm ảnh.", "L3.4", RN),
(R, "2027.1", 2, "Sun & Sky chạy đúng với Portal", "Bản này sửa lỗi Sun & Sky render sai khi có Portal Light. Đang dùng bản cũ hơn thì cập nhật trước khi làm nội thất.", "L4.3", RN),
(R, "2027.1", 2, "Ảnh trên Area Light không lặp ở mép", "Ảnh gắn vào đèn chữ nhật và đĩa giờ dừng ở mép. Cảnh cũ vẫn giữ kiểu lặp.", "L4.2", RN),
(R, "2027.0", 2, "Procedural Fur", "Cỏ, lông, thảm sinh ra lúc render nên nhẹ cho khung nhìn. Bản 2027.1 thêm hình xem trước và vật liệu tự tạo.", "", "doc:c4d:html/ORSPROCEDURAL.html"),
(R, "2026.2", 2, "Trời đêm", "Sun & Sky có thêm phần trời đêm.", "L3.2", C26),
(R, "2026.0", 2, "Mây thật", "Redshift Cloud tạo mây ba chiều, đi cùng Sun & Sky.", "L3.6", RN),
(C, "2027.0", 2, "Liquid FX", "Thêm bọt, bong bóng và tia bắn cho mô phỏng chất lỏng.", "", "doc:c4d:html/Spray_Foam_Bubbles_Introduction.html"),
(C, "2027.0", 2, "Tô màu ngẫu nhiên trong khung nhìn", "Mỗi vật một màu, để nhìn ra vật nào tách với vật nào trong cảnh đông.", "", "doc:c4d:html/5860.html"),
(C, "2026.3", 2, "Particle Property Manager", "Một bảng để xem và thêm thuộc tính cho hạt.", "L4.5", "doc:c4d:html/OFPMANAGER.html"),
(C, "2026.3", 2, "Cloner rải theo cạnh và theo UV", "Thêm các kiểu xếp Edge, Rivet và UV Projection.", "L1.6", C26),
(O, "2027.1", 2, "Visibility cache cho môi trường", "Bật ở HDRI hoặc Daylight để cảnh nội thất bớt hạt, đổi lại tốn thêm VRAM. Đáng thử trước khi đặt portal từng cửa.", "L4.3", OF + "85747"),
(O, "2027.1", 2, "AI Light 2.0", "Cách chọn đèn mới, giúp cảnh có rất nhiều đèn sạch nhanh hơn. Cảnh cũ phải tự chuyển sang phiên bản mới nhất.", "L3.8", OF + "85940"),
(O, "2027.1", 2, "Khói và mây nhanh hơn", "OTOY công bố nhanh hơn tới 5 lần. Mức thực tế tùy cảnh.", "L3.6", OF + "85940"),
(O, "2.0.4", 2, "Chuyển vật liệu Redshift tốt hơn", "Lệnh Convert Materials được viết lại, giữ được texture, ramp và Color Correct.", "L3.3", OF + "85918"),
(O, "2.0.5", 2, "Phím chuyển lớp ảnh", "Trong Live Viewer, bấm Ctrl và mũi tên trái phải để xem lần lượt các lớp.", "L3.7", OF + "85944"),
(O, "2.0.2", 2, "Hỗ trợ Scatter và Liquid FX", "Octane render được hai tính năng mới của Cinema 4D 2027.", "", OF + "85892"),
(O, "2027.1", 2, "Physical Optics Material", "Vật liệu cho ánh cầu vồng: đĩa CD, màng xà phòng, tem hologram.", "L3.5", OF + "85940"),
(C, "2026.4", 3, "MCP Server", "Cho trợ lý AI điều khiển Cinema 4D: tạo vật, đọc thông số, chạy lệnh. Trợ lý không tự nhìn thấy cảnh của bạn.", "", "doc:c4d:html/What_is_an_MCP_Server.html"),
(C, "2027.0", 3, "Effector và Field bằng node", "Tự dựng Effector hoặc Field riêng trong Scene Nodes.", "", C27),
(C, "2027.1", 3, "Maxon Plus", "Tạo model và texture bằng AI, duyệt bài trực tuyến. Là gói riêng, không nằm trong Cinema 4D.", "", C27),
(R, "2027.1", 3, "Cắt gọt lúc render", "Cắt vật ngay khi render mà không sửa lưới, hợp với hình cắt sản phẩm.", "", RN),
(O, "2027.1", 3, "MCP Server của Octane", "Cho trợ lý AI điều khiển Octane bản Standalone, chưa phải plugin Cinema 4D.", "", "https://home.otoy.com/octane2027/"),
]
old = [dict(s=a, v=b, t=c, was=d, now=e, l=f, src=g) for a, b, c, d, e, f, g in OLD]
new = [dict(s=a, v=b, lv=c, t=d, d=e, l=f, src=g) for a, b, c, d, e, f, g in NEW]
for x in old + new: link(x["l"]); link(x["src"])
json.dump(dict(old=old, new=new), open("content/news.json", "w"), ensure_ascii=False, indent=1)
print(len(old), "chỗ đã đổi,", len(new), "điểm mới")
