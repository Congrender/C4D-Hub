"""Sinh content/diagnose.json và content/glossary.json, kiểm tra mọi liên kết. Chạy: python3 scripts/build-help.py"""
import json
L = {l["id"] for l in json.load(open("content/lessons.json"))}
CAT = {r[0] for r in json.load(open("public/data/catalog.json"))}
EXP = {e["id"] for e in json.load(open("content/explained.json"))}
MAN = {k: {x[2] for x in json.load(open(f"public/data/manual-{k}.json"))} for k in ("c4d", "rs", "oc")}
def link(s):
    if not s: return
    if s[0] == "L" and s[1].isdigit(): assert s in L, s
    elif s[:4] == "doc:": k, p = s[4:].split(":", 1); assert p in MAN[k], s
    else: assert s in EXP, s

# mỗi triệu chứng: id, icon, nhóm, tên, mô tả, từ khóa, [ (câu hỏi, nguyên nhân, cách sửa, renderer, liên kết) ]
RS, OC, ALL = "redshift", "octane", ""
D = [
("nhieu-hat", "Sparkles", "Ảnh render", "Ảnh nhiều hạt", "Lốm đốm như phim cũ, rõ nhất ở vùng tối", "nhieu noise grain hat lam tam", [
 ("Hạt chỉ có ở góc tối trong phòng, ánh sáng vào qua cửa sổ?", "Tia sáng khó tìm ra cửa sổ.", "Đặt portal ở mọi ô cửa, mặt hướng vào trong phòng.", ALL, "L4.3"),
 ("Hạt chỉ ở chỗ mờ hậu cảnh hoặc chỗ phản chiếu mờ?", "Độ mờ và phản chiếu nhám cần nhiều mẫu hơn bề mặt thường.", "Giảm độ mờ một chút, hoặc tăng chất lượng riêng cho cảnh này. Bật Show Samples trong Render View để thấy chỗ tốn mẫu nhất.", RS, "L3.8"),
 ("Hạt chỉ ở chỗ mờ hậu cảnh hoặc chỗ phản chiếu mờ?", "Độ mờ và phản chiếu nhám cần nhiều mẫu hơn bề mặt thường.", "Tăng Max Samples. Mỗi lần gấp 4 thì hạt giảm khoảng một nửa.", OC, "L2.3"),
 ("Đang để chất lượng Low hoặc Threshold cao?", "Renderer dừng quá sớm.", "Đổi Bucket Quality sang Medium hoặc High. Ở chế độ Advanced thì hạ Threshold xuống 0.01, rồi 0.005.", RS, "rs-basic-render-settings"),
 ("Max Samples đang dưới 500?", "Chưa đủ mẫu.", "Tăng Max Samples lên 1000 rồi xem lại. Bật Denoiser để dọn phần hạt mịn còn lại.", OC, "oc-path-tracing"),
 ("Hạt đều khắp ảnh, dù chất lượng đã cao?", "Một đèn hoặc một vật liệu nào đó khó tính.", "Tắt từng đèn, rồi thay từng vật liệu bằng màu xám. Hạt biến mất ở bước nào thì lỗi nằm ở đó.", ALL, "L2.3"),
]),
("dom-sang", "Target", "Ảnh render", "Đốm sáng li ti", "Vài chấm trắng rất chói, rải rác, tăng mẫu cũng không hết", "firefly fireflies dom trang cham sang", [
 ("Đang bật Caustics?", "Caustics tạo ra các tia hiếm nhưng rất sáng.", "Tắt Caustics nếu cảnh không cần. Đây là cách hết đốm nhanh nhất.", RS, "L2.3"),
 ("Đang dùng Path Tracing hoặc Photon Tracing?", "Vài tia hiếm mang độ sáng quá lớn.", "Hạ GI Clamp từng nấc. Còn sót thì giảm Hot Pixel Removal trong Camera Imager.", OC, "oc-path-tracing"),
 ("Trong cảnh có đèn rất nhỏ mà rất mạnh?", "Tia ngẫu nhiên hiếm khi trúng đèn nhỏ. Khi trúng thì chói.", "Làm đèn to ra và giảm độ mạnh tương ứng.", ALL, "L2.1"),
 ("HDRI có mặt trời nhỏ và gắt?", "Mặt trời trong ảnh hoạt động như một đèn tí hon.", "Dùng HDRI trời mây, rồi thêm một đèn mặt trời riêng để dễ kiểm soát.", ALL, "L3.2"),
 ("Đốm chỉ xuất hiện gần gương hoặc kim loại bóng?", "Ánh sáng dội qua gương rồi mới tới tường.", "Tăng nhẹ roughness của vật bóng, từ 0 lên khoảng 0.05.", ALL, "L2.2"),
]),
("anh-den", "Eye", "Ảnh render", "Ảnh đen hoặc quá tối", "Không thấy gì, hoặc chỉ thấy lờ mờ", "den thui toi black dark", [
 ("Vừa thêm một đèn, và trước đó cảnh vẫn sáng?", "Khi có đèn thật, đèn mặc định tự tắt.", "Tăng Exposure của đèn vừa thêm, hoặc thêm môi trường. Đây không phải lỗi.", RS, "L2.1"),
 ("Vừa đổi Default Environment thành đen?", "Không còn nguồn sáng nào ngoài đèn bạn đặt.", "Thêm Octane Area Light hoặc HDRI. Tăng Power của đèn.", OC, "L2.1"),
 ("Máy ảnh có nằm trong một vật kín, hoặc sau bức tường?", "Tường che hết khung hình.", "Dời máy ảnh ra, hoặc tạm ẩn từng vật lớn để tìm vật đang che.", ALL, "L1.9"),
 ("Cảnh trong nhà, chỉ có ánh sáng từ cửa sổ?", "Ánh sáng vào ít và nảy chưa đủ.", "Kiểm tra portal có quay vào trong không. Sau đó tăng số lần sáng nảy và phơi sáng của máy ảnh.", ALL, "L4.3"),
 ("Có cả Dome Light lẫn Environment shader?", "Dome Light lấn át environment shader.", "Giữ lại một trong hai.", RS, "rs-environment"),
 ("Exposure của máy ảnh đang âm nhiều?", "Phơi sáng bị kéo xuống, thường sót lại từ cảnh dùng Sun & Sky.", "Đưa Exposure về 0 rồi chỉnh lại.", ALL, "L2.1"),
]),
("chay-trang", "Lightbulb", "Ảnh render", "Ảnh cháy trắng", "Vùng sáng thành mảng trắng, mất chi tiết", "chay sang trang xoa over exposure", [
 ("Đang dùng Sun & Sky hoặc Physical Sun?", "Độ sáng của chúng theo mặt trời thật.", "Hạ Exposure (EV) của Redshift Camera xuống khoảng −4 hoặc −5.", RS, "rs-sun-sky"),
 ("Vừa phóng to đèn?", "Đèn đang tính sáng theo diện tích.", "Đổi Units sang Lumens, hoặc bật Normalize Intensity.", RS, "rs-physical-light"),
 ("Vừa phóng to đèn?", "Đèn đang tính sáng theo diện tích.", "Tắt Surface Brightness trong Octane Light Tag.", OC, "oc-octane-area-targeted-area-light"),
 ("Cả khung hình trắng mờ, vừa thêm sương hoặc fog?", "Mật độ sương quá cao.", "Giảm Scattering hoặc Density xuống thật nhỏ rồi tăng dần.", ALL, "L3.6"),
 ("Chỉ vùng sáng nhất bị cắt gắt, màu chói?", "Chưa nén dải sáng cho vừa màn hình.", "Dùng view transform ACES.", ALL, "L2.4"),
]),
("het-vram", "Laptop", "Ảnh render", "Báo hết bộ nhớ card đồ họa", "Render dừng, hoặc bỗng chậm đi gấp nhiều lần", "vram out of memory het bo nho gpu crash", [
 ("Đang mở trình duyệt, Photoshop hoặc một phần mềm 3D khác?", "Chúng dùng chung bộ nhớ card với renderer.", "Đóng hết rồi render lại. Tài liệu Redshift nêu đích danh Chrome là chương trình hay ngốn VRAM.", ALL, "L3.8"),
 ("Có Cloner hoặc nhiều bản sao cùng một vật?", "Mỗi bản sao đang được lưu riêng.", "Đổi chế độ của Cloner sang Render Instance. Bản sao thủ công thì đổi sang Instance.", ALL, "c4d-cloner-object"),
 ("Có texture 4K hoặc 8K trên vật nhỏ hay ở xa?", "Ảnh lớn gấp đôi thì nặng gấp bốn.", "Thay bằng bản 1K hoặc 2K cho những vật đó.", ALL, "L3.8"),
 ("Ảnh roughness, mask đang nạp như ảnh màu?", "Ảnh đen trắng chiếm bộ nhớ của ba kênh màu.", "Đặt Type của Image Texture thành Float.", OC, "oc-image-texture"),
 ("Vừa cài driver mới hoặc máy chạy đã nhiều ngày?", "Driver cũ hoặc chương trình bị kẹt giữ bộ nhớ.", "Khởi động lại máy. Dùng driver ra trong vài tháng gần đây.", ALL, "doc:rs:html/Dealing+with+Out-Of-VRAM+situations.html"),
]),
("render-lau", "Repeat", "Ảnh render", "Render quá lâu", "Chạy đều, không báo lỗi, nhưng mãi không xong", "cham lau slow render time", [
 ("Threshold đang dưới 0.003?", "Đang trả thời gian cho phần mắt không thấy.", "Đưa về 0.01 rồi bật denoiser. Hạ dần chỉ khi thấy còn hạt.", RS, "L3.8"),
 ("Max Samples trên 5000 mà chưa bật Denoiser?", "Phần hạt cuối cùng tốn thời gian nhất.", "Bật Denoiser và giảm Max Samples còn một nửa, rồi so hai ảnh.", OC, "oc-denoiser"),
 ("Có khói, sương hoặc nhiều lớp kính?", "Volume và kính là thứ đắt nhất.", "Khói: tăng cỡ bước. Kính: giảm số lần tia đi xuyên khi không cần nhiều lớp.", ALL, "L3.6"),
 ("Là phim motion graphics, không cần thật tuyệt đối?", "Path Tracing chính xác hơn mức cần.", "Thử kernel Direct Lighting với GI_DIFFUSE.", OC, "oc-direct-lighting"),
 ("Kích thước ảnh lớn hơn nơi sẽ dùng?", "4K nặng gấp bốn Full HD.", "Render đúng cỡ sẽ dùng.", ALL, "L3.8"),
]),
("lech-mau", "Palette", "Ảnh render", "Ảnh lưu ra khác màu lúc xem", "Nhạt hơn, đậm hơn hoặc xỉn hơn cửa sổ render", "sai mau lech mau color gamma washed out aces", [
 ("Lưu EXR rồi mở ở phần mềm khác thấy tối hoặc gắt?", "EXR lưu dữ liệu thô, chưa có view transform.", "Đọc file là linear, rồi áp cùng view transform đã xem trong Cinema 4D.", ALL, "L2.4"),
 ("Lưu PNG hoặc JPG mà ảnh nhạt hoặc gắt?", "View transform chưa được ghi vào ảnh.", "Bật Bake View Transform khi lưu PNG hoặc JPG.", RS, "L2.4"),
 ("Bật ACES Tone Mapping và cài cả OCIO?", "Màu bị nén hai lần.", "Chỉ giữ một trong hai cách.", OC, "oc-camera-imager"),
 ("Lưu bằng phần Save của Cinema 4D?", "Phiên bản cũ của Cinema 4D có thể thêm một lớp chỉnh sáng ngoài ý muốn.", "Lưu bằng đường dẫn trong Render AOV Manager và bật Save Beauty.", OC, "oc-render-aov-manager"),
 ("Chỉ có màu logo bị lệch?", "Nén sáng làm đổi mọi màu, kể cả màu thương hiệu.", "Ghép logo phẳng ở hậu kỳ, sau bước hiển thị.", ALL, "L4.6"),
]),
("khac-xem-truoc", "LayoutPanelLeft", "Ảnh render", "Render cuối khác cửa sổ xem trước", "Lúc xem thì đúng, bản cuối thì khác", "picture viewer live viewer render view khac nhau", [
 ("Đang dùng Live Viewer?", "Live Viewer có bộ thiết lập chất lượng riêng.", "Dùng Copy to Video Post để chép thiết lập sang render chính.", OC, "L3.1"),
 ("Khác ở độ nhòe chuyển động hoặc mô phỏng?", "Cửa sổ xem trước không phải lúc nào cũng tính đủ hai thứ này.", "Render thử một khung trong Picture Viewer. Mô phỏng thì cache trước.", ALL, "L3.1"),
 ("Có vật hiện thêm hoặc biến mất?", "Chấm hiện trong khung nhìn và chấm hiện khi render là hai thứ riêng.", "Xem chấm dưới bên cạnh tên vật trong Object Manager. Đỏ là ẩn khi render.", ALL, "L1.2"),
 ("Góc máy khác hẳn?", "Đang xem qua một máy ảnh, render qua máy khác.", "Trong khung nhìn, mở Cameras › Use Camera và chọn đúng máy ảnh muốn render.", ALL, "L1.9"),
]),
("nhap-nhay", "Film", "Ảnh render", "Phim nhấp nháy giữa các khung", "Từng ảnh thì đẹp, ghép lại thì vùng tối hoặc bóng rung", "flicker nhay rung chop", [
 ("GI đang dùng Irradiance Cache hoặc Irradiance Point Cloud?", "Hai kiểu này nội suy, nên mỗi khung có thể ra hơi khác.", "Đổi cả hai engine sang Brute Force. Hoặc dùng chế độ Rebuild (prepass) rồi Load, trộn 2 đến 4 khung.", RS, "doc:rs:html/The+Irradiance+Point+Cloud+GI+Engine.html"),
 ("Nhiều hạt, và đang dựa vào denoiser để dọn?", "Denoiser đoán lại từ đầu ở mỗi khung.", "Tăng mẫu cho đến khi ảnh gốc gần sạch, rồi mới khử nhiễu.", ALL, "L2.3"),
 ("Chỉ vật do Cloner hoặc mô phỏng bị rung?", "Mỗi khung được tính lại hơi khác nhau.", "Bake MoGraph Cache, hoặc cache mô phỏng trước khi render.", ALL, "c4d-mograph-cache"),
 ("Clip lặp chỉ giật đúng lúc quay về đầu?", "Khung cuối trùng khung đầu, hoặc khóa đang chậm dần.", "Render tới khung ngay trước khung lặp, và đổi khóa sang Linear.", ALL, "L4.1"),
]),
("mat-texture", "FileSearch", "Vật liệu", "Texture mất hoặc nằm sai chỗ", "Vật trơn màu, hoặc hình bị kéo giãn, lệch, lặp", "texture mat anh missing uv keo gian", [
 ("Vừa chép file sang máy khác hoặc dời thư mục?", "Đường dẫn ảnh không còn đúng.", "Mở Project Asset Inspector. Chọn Edit › Select Missing Assets, rồi Assets › Relink Assets và chỉ vào thư mục chứa ảnh. Lần sau lưu bằng Save Project with Assets.", ALL, "doc:c4d:html/68600.html"),
 ("Hình bị kéo thành vệt dài ở mặt bên?", "Vật chưa có UV phù hợp.", "Trải UV lại, hoặc dùng Triplanar nếu là đá, bê tông, đất.", ALL, "L1.10"),
 ("Texture đúng nhưng quá to hoặc quá nhỏ?", "Tỉ lệ lặp chưa đúng.", "Dùng một node chung để phóng to và xoay cả bộ ảnh, đừng chỉnh từng ảnh.", ALL, "L3.4"),
 ("Đang dùng node Bitmap của Cinema 4D trong vật liệu Octane?", "Octane không đọc node này như ảnh của nó.", "Thay bằng node Image Texture.", OC, "oc-image-texture"),
 ("Viền trắng quanh lá cây hoặc hình cắt bằng alpha?", "Màu nền của ảnh lọt ra ở mép.", "Xem mục Texture Sampler để chỉnh cách đọc alpha.", RS, "rs-texture-sampler"),
]),
("sai-be-mat", "Shapes", "Vật liệu", "Vật quá bóng hoặc gồ ghề lạ", "Trông như nhựa ướt, kim loại, hoặc lồi lõm ngược", "bong kim loai roughness normal bump nguoc", [
 ("Vật liệu Octane mới tạo trông như kim loại?", "Universal Material mới có Metallic bằng 1.", "Hạ Metallic về 0.", OC, "oc-universal-material"),
 ("Vừa nối ảnh roughness hoặc metalness?", "Ảnh đo đang bị đọc như ảnh màu.", "Đổi Color Space của ảnh sang Raw.", RS, "L2.4"),
 ("Vừa nối ảnh roughness hoặc metalness?", "Ảnh đo đang bị đọc như ảnh màu.", "Đổi Color Space sang Non-Color Data, Type sang Float.", OC, "L3.4"),
 ("Chỗ lõm trông thành lồi?", "Ảnh normal theo kiểu DirectX, renderer dùng kiểu OpenGL.", "Bật Flip Normal Y trong node Bump Map.", RS, "rs-bump-map"),
 ("Nhìn thẳng thì gồ ghề, nhưng đường viền vẫn thẳng băng?", "Bump và normal chỉ đánh lừa ánh sáng.", "Cảnh cận thì dùng Displacement. Vật ở xa thì để nguyên.", ALL, "L3.4"),
 ("Nối cả Bump lẫn Normal mà bump mất tác dụng?", "Octane ưu tiên normal map và bỏ qua bump.", "Chỉ dùng một trong hai.", OC, "doc:oc:Issue5RenderLooksStrange.html"),
]),
("kinh-den", "Aperture", "Vật liệu", "Kính đen hoặc không trong", "Ly, chai, cửa kính tối sầm", "kinh glass den thuy tinh", [
 ("Dựng bằng một lớp mặt, không có bề dày?", "Ánh sáng vào mà không có mặt để đi ra.", "Thêm Thicken, hoặc dựng cả mặt trong. Cửa kính mỏng thì bật Thin Walled.", RS, "L3.5"),
 ("Dựng bằng một lớp mặt, không có bề dày?", "Ánh sáng vào mà không có mặt để đi ra.", "Thêm Thicken, hoặc dựng cả mặt trong. Cửa kính mỏng thì bật Thin Wall.", OC, "L3.5"),
 ("Kính trong nhưng bóng của nó đen đặc?", "Ánh sáng không được phép đi xuyên khi tính bóng.", "Bật Fake Shadows.", OC, "oc-specular-material"),
 ("Nhiều lớp kính chồng nhau, lớp trong đen?", "Tia bị dừng trước khi đi hết các lớp.", "Tăng Trace Depth cho khúc xạ, từng nấc một.", RS, "doc:rs:html/Globals+-+Advanced.html"),
 ("Xung quanh vật chỉ là nền đen?", "Kính lấy hình từ những gì quanh nó. Không có gì thì nó đen.", "Thêm HDRI hoặc vài tấm sáng quanh vật.", ALL, "L3.2"),
]),
("gay-khuc", "Box", "Vật liệu", "Bề mặt gãy khúc hoặc có vệt lạ", "Thấy rõ từng mặt phẳng, hoặc vệt sáng tối kỳ lạ", "phong facet normal gay vet", [
 ("Mặt cong hiện rõ từng ô phẳng?", "Vật thiếu Phong Tag, hoặc Angle Limit quá thấp.", "Thêm Phong Tag, hoặc tăng Angle Limit.", ALL, "doc:c4d:html/TPHONG.html"),
 ("Có vệt tối ở vài mặt lẻ?", "Normal của vài mặt quay ngược.", "Chọn hết các mặt, dùng Align Normals.", ALL, "doc:c4d:html/5669.html"),
 ("Uốn hoặc xoắn rồi mới bị gãy?", "Vật không đủ điểm để uốn cong.", "Tăng số đoạn chia dọc theo hướng uốn.", ALL, "L1.5"),
 ("Vòng tròn đồng tâm phủ khắp ảnh?", "Cảnh sai tỉ lệ rất nhiều lần.", "Đưa cảnh về đúng cỡ thật, hoặc chỉnh Ray Epsilon.", OC, "doc:oc:Issue5RenderLooksStrange.html"),
 ("Vệt tam giác ở góc sau khi gắn Round Corners?", "Bán kính bo quá lớn so với vật.", "Giảm Radius trước, rồi mới tăng Num samples.", RS, "rs-round-corners"),
]),
("cong-cu-khong-chay", "Wrench", "Cảnh và chuyển động", "Công cụ không có tác dụng", "Thêm Bend, Cloner, Effector… mà không thấy gì đổi", "generator deformer effector cloner khong co tac dung", [
 ("Là generator: Extrude, Cloner, Subdivision Surface?", "Generator tác động lên con của nó.", "Kéo vật vào làm con của generator.", ALL, "L1.2"),
 ("Là deformer: Bend, Twist?", "Deformer tác động lên cha của nó.", "Đặt deformer làm con của vật, hoặc cùng nhóm với vật.", ALL, "L1.5"),
 ("Là Effector?", "Effector chưa nằm trong danh sách của Cloner.", "Chọn Cloner, mở tab Effectors và kéo Effector vào.", ALL, "L1.6"),
 ("Là Field?", "Field đặt làm con thì không có tác dụng.", "Kéo Field vào danh sách trong tab Fields của Effector.", ALL, "c4d-spherical-field"),
 ("Dấu tích cạnh tên công cụ đang tắt?", "Công cụ bị tắt.", "Bấm dấu tích cho tới khi chuyển xanh.", ALL, "L1.2"),
 ("Bevel, Extrude của công cụ dựng lưới không chạy?", "Vật vẫn là đối tượng tham số.", "Bấm C để chuyển sang lưới, rồi chọn đúng chế độ điểm, cạnh hoặc mặt.", ALL, "L1.4"),
]),
("chuyen-dong-loi", "Play", "Cảnh và chuyển động", "Chuyển động không ghi hoặc đi sai", "Đặt khóa rồi mà vật đứng yên, vọt lố hoặc khựng", "keyframe autokey timeline khong ghi giat", [
 ("Autokeying bật mà không ghi?", "Autokeying chỉ ghi vào track đã có.", "Bấm F9 một lần để tạo khóa đầu tiên.", ALL, "L1.8"),
 ("Vật đi quá đích rồi lùi về?", "Tay nắm của đường cong kéo quá khóa.", "Mở F-Curve, hạ tay nắm xuống ngang khóa, hoặc bật Clamp.", ALL, "L1.8"),
 ("Vật xoay đều mà cứ chậm lại ở đầu và cuối?", "Khóa mặc định là loại Spline.", "Đổi hai khóa sang Linear.", ALL, "L4.1"),
 ("Delay không có tác dụng?", "Delay đứng trước Effector cần làm trễ.", "Kéo Delay xuống sau trong danh sách Effectors.", ALL, "c4d-delay-effectors"),
]),
("mo-phong-sai", "Atom", "Cảnh và chuyển động", "Mô phỏng sai hoặc không hiện", "Khói, lửa, hạt nhảy lung tung, hoặc render ra trống", "pyro khoi lua hat simulation cache volume trong", [
 ("Sai khi kéo timeline tới lui?", "Mỗi khung phải được tính từ khung trước.", "Chạy lại từ khung đầu, rồi cache.", ALL, "L4.5"),
 ("Khung nhìn có khói mà render ra trống?", "Tên kênh trong vật liệu không khớp.", "Kiểm tra Volume Channel là density, Emission Channel là temperature. Trên Pyro Output, đặt các kênh đó thành On hoặc On Export.", RS, "rs-standard-volume-shader"),
 ("Khung nhìn có khói mà render ra trống?", "Tên kênh trong vật liệu không khớp.", "Kiểm tra Density Channel là density. Trên Pyro Output, đặt các kênh cần dùng thành On hoặc On Export.", OC, "oc-standard-volume-medium"),
 ("Khói thô thành từng ô vuông?", "Voxel quá lớn.", "Hạ Voxel Size, hoặc dùng Upres trên bản đã cache.", ALL, "L4.5"),
 ("Hạt không bay theo khói?", "Cache khói thiếu kênh Velocity.", "Đặt Velocity thành On Export rồi cache lại.", ALL, "c4d-pyro-advect"),
]),
]
out = []
for id, icon, grp, name, sub, kw, checks in D:
    for c in checks: link(c[4]); assert len(c) == 5
    for e in (RS, OC): assert sum(c[3] in (ALL, e) for c in checks) >= 3, id
    out.append(dict(id=id, icon=icon, group=grp, name=name, sub=sub, kw=kw, checks=[dict(q=c[0], why=c[1], fix=c[2], **({"only": c[3]} if c[3] else {}), link=c[4]) for c in checks]))
json.dump(out, open("content/diagnose.json", "w"), ensure_ascii=False, indent=1)

T = {
"Cinema 4D": [
 ("Object Manager", "cây đối tượng", "Danh sách mọi thứ trong cảnh, xếp theo cha con. Vị trí trong cây quyết định vật nào tác động lên vật nào.", "L1.2"),
 ("Attribute Manager", "bảng thuộc tính", "Nơi chỉnh thông số của thứ đang chọn.", "L1.1"),
 ("Null", "đối tượng rỗng", "Chiếc hộp rỗng để gom nhóm hoặc làm mốc. Không hiện khi render.", "L1.2"),
 ("Generator", "bộ tạo hình", "Đối tượng tạo ra hình từ con của nó, như Extrude hay Cloner. Luôn làm cha.", "L1.2"),
 ("Deformer", "bộ biến dạng", "Đối tượng bẻ cong, xoắn vật khác, như Bend. Luôn làm con hoặc nằm cùng nhóm.", "L1.5"),
 ("Primitive", "khối cơ bản, đối tượng tham số", "Hình có sẵn như Cube, Sphere. Còn chỉnh được bằng con số cho tới khi bấm C.", "L1.1"),
 ("Make Editable", "chuyển sang lưới, phím C", "Biến đối tượng tham số thành lưới để sửa từng điểm. Không quay lại được, trừ khi Undo.", "L1.4"),
 ("Spline", "đường cong", "Đường vẽ không có bề mặt. Dùng để đùn khối, làm đường đi hoặc đường dẫn.", "L1.3"),
 ("Polygon", "mặt, lưới", "Mảnh nhỏ tạo nên bề mặt, thường có bốn cạnh. Nhiều mảnh ghép thành lưới.", "L1.4"),
 ("Normal", "pháp tuyến, hướng mặt", "Hướng mà một mặt đang quay ra. Quay ngược thì vật có vệt tối, portal thì không hoạt động.", "L4.3"),
 ("Phong Tag", "làm mượt bóng", "Làm bề mặt trông cong mượt mà không thêm mặt. Đường viền vẫn gãy khúc.", "doc:c4d:html/TPHONG.html"),
 ("Tag", "nhãn gắn trên vật", "Biểu tượng nhỏ bên phải tên vật, thêm tính năng cho vật đó.", "L1.2"),
 ("Subdivision Surface", "SDS, làm mịn lưới", "Chia nhỏ và làm tròn lưới thô. Cạnh gần nhau thì góc sắc hơn.", "L1.4"),
 ("UV", "bản trải bề mặt", "Bề mặt vật được trải phẳng, để biết điểm nào của ảnh dán vào đâu.", "L1.10"),
 ("Seam", "đường cắt UV", "Nơi bề mặt bị cắt ra khi trải phẳng. Nên giấu ở chỗ khuất.", "L1.10"),
 ("Keyframe", "khóa, khung khóa", "Điểm ghi giá trị ở một thời điểm. Phần mềm tự tính các khung ở giữa.", "L1.8"),
 ("F-Curve", "đường cong chuyển động", "Đồ thị giá trị theo thời gian. Độ dốc là tốc độ.", "L1.8"),
],
"MoGraph": [
 ("Cloner", "nhân bản", "Tạo nhiều bản sao từ một vật, xếp theo lưới, vòng tròn hoặc bám lên vật khác.", "L1.6"),
 ("Effector", "bộ điều khiển clone", "Thay đổi vị trí, cỡ, góc, màu của các bản sao.", "L1.6"),
 ("Field", "vùng tác động", "Quyết định chỗ nào chịu tác động và mạnh bao nhiêu.", "L1.6"),
 ("Falloff", "vùng chuyển tiếp", "Khoảng tác động giảm dần từ mạnh tới không.", "L1.6"),
 ("Weightmap", "bản đồ trọng số", "Ghi mỗi bản sao chịu bao nhiêu phần trăm tác động.", "L1.7"),
 ("Fracture", "tách mảnh", "Biến các vật có sẵn thành bản sao, để Effector điều khiển được.", "L4.1"),
],
"Ánh sáng và máy ảnh": [
 ("Area Light", "đèn mặt, đèn có diện tích", "Đèn có bề mặt thật. Càng to và càng gần thì bóng càng mềm.", "L2.1"),
 ("HDRI", "ảnh môi trường, bầu trời 360 độ", "Ảnh chụp trọn xung quanh, lưu cả độ sáng thật, dùng để chiếu sáng cảnh.", "L3.2"),
 ("Exposure", "phơi sáng, EV", "Độ sáng của cả ảnh, tính theo nấc. Thêm 1 EV là sáng gấp đôi.", "L2.1"),
 ("Global Illumination", "GI, sáng nảy, chiếu sáng gián tiếp", "Ánh sáng dội từ vật này sang vật khác. Thiếu nó, góc phòng đen kịt.", "L4.3"),
 ("Portal", "cổng sáng cửa sổ", "Tấm phẳng ở ô cửa, chỉ cho renderer biết ánh sáng vào từ đâu.", "L4.3"),
 ("Caustics", "vệt sáng hội tụ", "Vệt sáng lấp lánh khi ánh sáng đi qua ly nước hoặc dội từ kim loại.", "L3.5"),
 ("Rim Light", "đèn viền", "Đèn đặt sau vật, tạo đường sáng ở mép để tách vật khỏi nền.", "L4.2"),
 ("Focal Length", "tiêu cự", "Số nhỏ thì góc rộng, số lớn thì góc hẹp và hình ít méo.", "L1.9"),
 ("Depth of Field", "DOF, độ sâu trường ảnh, xóa phông", "Khoảng nét trước và sau điểm lấy nét. Ngoài khoảng đó thì mờ.", "L1.9"),
 ("Bokeh", "đốm sáng mờ", "Hình của điểm sáng khi nằm ngoài vùng nét.", "L1.9"),
],
"Vật liệu": [
 ("PBR", "vật liệu theo vật lý", "Cách mô tả vật liệu bằng vài thông số thật, để vật trông đúng dưới mọi ánh sáng.", "L2.2"),
 ("Roughness", "độ nhám", "0 là bóng như gương, 1 là nhám hoàn toàn.", "L2.2"),
 ("Metalness", "tính kim loại, metallic", "0 là không phải kim loại, 1 là kim loại. Hiếm khi dùng số ở giữa.", "L2.2"),
 ("IOR", "chiết suất", "Độ bẻ cong ánh sáng. Nước 1.33, thủy tinh khoảng 1.5.", "L3.5"),
 ("Fresnel", "phản chiếu theo góc nhìn", "Nhìn nghiêng thì bề mặt phản chiếu mạnh hơn nhìn thẳng.", "L2.2"),
 ("Bump Map", "gồ ghề giả", "Đánh lừa ánh sáng để bề mặt trông lồi lõm. Đường viền vẫn thẳng.", "L3.4"),
 ("Normal Map", "bản đồ hướng mặt", "Giống bump nhưng lưu cả hướng nghiêng, nên chi tiết hơn.", "L3.4"),
 ("Displacement", "dịch bề mặt thật", "Đẩy bề mặt ra vào thật, nên viền cũng lồi lõm. Tốn máy hơn.", "L3.4"),
 ("Subsurface Scattering", "SSS, tán xạ dưới bề mặt", "Ánh sáng vào trong rồi ló ra chỗ khác, như ở da, sáp, sữa.", "L3.5"),
 ("Triplanar", "chiếu ba phía", "Dán ảnh từ ba hướng, không cần UV.", "L3.4"),
 ("Node", "nút", "Một ô làm một việc trong mạng vật liệu. Dây mang kết quả sang ô kế tiếp.", "L3.4"),
],
"Render": [
 ("Sample", "mẫu, tia mẫu", "Một lần bắn tia để đoán màu của pixel. Nhiều mẫu thì ít hạt.", "L2.3"),
 ("Noise", "nhiễu, hạt", "Lốm đốm do chưa đủ mẫu. Muốn giảm một nửa cần khoảng 4 lần số mẫu.", "L2.3"),
 ("Denoiser", "khử nhiễu", "Đoán và làm sạch phần hạt còn lại. Cần ảnh đã tương đối sạch.", "L2.3"),
 ("Firefly", "đốm sáng", "Chấm trắng chói do một tia hiếm nhưng quá sáng.", "L2.3"),
 ("VRAM", "bộ nhớ card đồ họa", "Nơi chứa lưới và texture khi render bằng GPU. Đầy thì chậm hẳn hoặc dừng.", "L3.8"),
 ("Out-of-core", "tràn sang RAM", "Mượn RAM của máy khi VRAM đầy. Chạy được nhưng chậm.", "L3.8"),
 ("Instance", "bản sao dùng chung", "Bản sao chỉ lưu vị trí, dùng chung lưới với bản gốc nên rất nhẹ.", "L3.8"),
 ("Kernel", "kiểu tính của Octane", "Bộ quy tắc render: Direct Lighting nhanh, Path Tracing thật, Photon Tracing cho caustics.", "L3.8"),
 ("Bucket", "ô render", "Render từng ô vuông cho tới khi sạch. Kiểu dùng cho ảnh cuối.", "L3.1"),
 ("Trace Depth", "số lần tia đi tiếp", "Tia được dội hoặc xuyên bao nhiêu lần. Thấp quá thì kính đen.", "L3.5"),
 ("Motion Blur", "nhòe chuyển động", "Vệt nhòe của vật chạy nhanh, như máy ảnh thật.", "L4.5"),
],
"Màu và hậu kỳ": [
 ("ACES", "chuẩn màu phim", "Bộ quy ước tính và hiển thị màu, giúp vùng sáng nhạt dần thay vì cháy bệt.", "L2.4"),
 ("Color Space", "không gian màu", "Quy ước con số nào là màu nào. Ảnh để ngắm là sRGB, ảnh để đo là Raw.", "L2.4"),
 ("Raw", "dữ liệu thô, non-color", "Đọc ảnh đúng từng con số, không đổi màu. Dùng cho roughness, normal.", "L2.4"),
 ("View Transform", "bước hiển thị", "Nén dải sáng rộng cho vừa màn hình. Luôn đặt ở cuối.", "L2.4"),
 ("AOV", "lớp render, render pass", "Từng phần của ảnh được lưu riêng để sửa ở hậu kỳ.", "L3.7"),
 ("Beauty", "ảnh đầy đủ", "Ảnh cuối cùng, tổng của mọi lớp ánh sáng.", "L3.7"),
 ("Cryptomatte", "mặt nạ tự động", "Lớp cho phép chọn từng vật hoặc từng vật liệu bằng một cú bấm ở hậu kỳ.", "L3.7"),
 ("EXR", "OpenEXR", "File ảnh lưu được giá trị sáng quá 1. Dùng cho hậu kỳ.", "L4.6"),
 ("Alpha", "kênh trong suốt", "Cho biết chỗ nào có vật, chỗ nào trống, để đặt ảnh lên nền khác.", "L4.4"),
],
"Mô phỏng": [
 ("Pyro", "mô phỏng lửa khói", "Hệ mô phỏng khí, lửa, khói của Cinema 4D.", "L4.5"),
 ("Voxel", "ô khối ba chiều", "Ô nhỏ của lưới không gian. Nhỏ đi một nửa thì tốn gấp tám.", "L4.5"),
 ("VDB", "OpenVDB", "Định dạng file lưu khói, lửa, mây theo voxel.", "L3.6"),
 ("Volume", "khối đặc loãng", "Vật không có bề mặt như khói, sương. Ánh sáng đi xuyên qua.", "L3.6"),
 ("Cache", "lưu sẵn kết quả", "Ghi kết quả từng khung để xem khung nào cũng đúng và không phải tính lại.", "L4.5"),
 ("Particle", "hạt", "Điểm rời có vị trí, vận tốc, tuổi. Gắn vật vào để thành tia lửa, tuyết, lá.", "L4.5"),
],
}
import re, unicodedata
def slug(s): return re.sub(r"[^a-z0-9]+", "-", unicodedata.normalize("NFD", s.lower().replace("đ", "d")).encode("ascii", "ignore").decode()).strip("-")
terms = []
for g, rows in T.items():
    for t, vi, d, l in rows: link(l); terms.append(dict(id=slug(t), term=t, vi=vi, def_=d, group=g, link=l))
assert len({t["id"] for t in terms}) == len(terms)
for t in terms: t["def"] = t.pop("def_")

# việc cần làm, Redshift (tên, mục), Octane (tên, mục), mức giống, khác ở đâu
P = [
("Ánh sáng", "Chiếu sáng bằng ảnh HDRI", ("Dome Light", "rs-dome-light"), ("HDR/Texture Environment", "oc-hdr-texture-environment"), 1, "Redshift là một loại đèn. Octane là đối tượng môi trường, cái nằm trên trong Object Manager thắng."),
("Ánh sáng", "Nắng và trời", ("Sun & Sky", "rs-sun-sky"), ("Octane Daylight", "oc-octane-daylight-environment"), 1, "Redshift sáng theo thực tế nên phải hạ phơi sáng máy ảnh."),
("Ánh sáng", "Đèn mặt", ("Physical Light, kiểu Area", "rs-physical-light"), ("Octane Area Light", "oc-octane-area-targeted-area-light"), 1, "Redshift chỉnh bằng Exposure (EV). Octane chỉnh bằng Power, tính theo watt: gấp đôi là thêm 1 EV."),
("Ánh sáng", "Phóng to đèn mà không sáng thêm", ("Units: Lumens, hoặc Normalize Intensity", "rs-physical-light"), ("Tắt Surface Brightness", "oc-octane-area-targeted-area-light"), 2, ""),
("Ánh sáng", "Giấu đèn khỏi máy ảnh", ("Contribution › Camera về 0", "rs-physical-light"), ("Visibility › tắt Camera Visibility", "oc-octane-area-targeted-area-light"), 2, ""),
("Ánh sáng", "Portal ở cửa sổ", ("Portal Light", "rs-portal-light"), ("Portal Material", "oc-portal-material"), 1, "Redshift là đèn, trục Z chỉ vào phòng. Octane là vật liệu gán lên tấm phẳng, normal hướng vào phòng."),
("Máy ảnh", "Máy ảnh", ("Redshift Camera", "rs-redshift-camera"), ("Octane Camera Tag, kiểu Thinlens", "oc-thinlens"), 1, "Redshift có máy ảnh riêng. Octane gắn tag lên máy ảnh của Cinema 4D."),
("Máy ảnh", "Phơi sáng và tông màu", ("Exposure trong Redshift Camera", "rs-redshift-camera"), ("Camera Imager", "oc-camera-imager"), 1, "Camera Imager gộp cả phơi sáng, ACES và lọc đốm sáng."),
("Vật liệu", "Vật liệu chính", ("OpenPBR Material", "rs-openpbr-material"), ("Universal Material", "oc-universal-material"), 1, "Video cũ dùng Standard Material, OpenPBR thay từ bản 2026.2. Universal mới tạo có Metallic bằng 1. Nhớ hạ về 0."),
("Vật liệu", "Màu thân", ("Base Color", ""), ("Albedo", ""), 2, ""),
("Vật liệu", "Kính, nước", ("Transmission trong Standard Material", "rs-standard-material"), ("Specular Material", "oc-specular-material"), 1, "Octane tách thành vật liệu riêng. Universal Material cũng làm được kính."),
("Vật liệu", "Da, sáp, sữa", ("Subsurface trong Standard Material", "rs-standard-material"), ("Random Walk Medium", "oc-random-walk-medium"), 1, "Octane gắn dưới dạng medium vào vật liệu."),
("Vật liệu", "Node đọc ảnh", ("Texture Sampler", "rs-texture-sampler"), ("Image Texture", "oc-image-texture"), 2, ""),
("Vật liệu", "Đọc ảnh như số đo", ("Color Space: Raw", ""), ("Color Space: Non-Color Data, Type: Float", ""), 2, "Type Float còn giúp bớt bộ nhớ."),
("Vật liệu", "Ảnh normal", ("Bump Map, kiểu Tangent-Space Normal", "rs-bump-map"), ("Nối thẳng vào cổng Normal", ""), 1, "Redshift cần một node ở giữa."),
("Vật liệu", "Dán ảnh không cần UV", ("Tri Planar", "rs-tri-planar"), ("Triplanar", "oc-triplanar"), 2, ""),
("Vật liệu", "Phóng, xoay cả bộ ảnh", ("UV Context Projection", "rs-uv-context-projection"), ("Một node Transform nối vào mọi ảnh", ""), 1, "Redshift nối vào vật liệu, Octane nối vào từng ảnh."),
("Vật liệu", "Bo cạnh giả", ("Round Corners", "rs-round-corners"), ("Rounded Edges", ""), 2, "Cả hai chỉ hợp với bán kính nhỏ."),
("Khói, sương", "Vật liệu khói lửa", ("Standard Volume", "rs-standard-volume-shader"), ("Standard Volume Medium", "oc-standard-volume-medium"), 2, ""),
("Khói, sương", "Nạp file VDB", ("Redshift Volume Object", "rs-volume-object"), ("Octane VDB Volume", "oc-creating-loading-volumetrics"), 2, ""),
("Khói, sương", "Sương cả cảnh", ("Volumetric Scattering And Fog", "rs-volumetric-scattering-and-fog"), ("Analytic Fog hoặc Fog Volume", "oc-analytic-fog"), 1, "Analytic Fog là hậu kỳ: nhanh, nhưng không hiện khi nhìn qua kính."),
("Render", "Cửa sổ xem trước", ("Redshift RenderView", "L3.1"), ("Live Viewer", "L3.1"), 1, "Live Viewer có thiết lập riêng. Dùng Copy to Video Post trước khi render cuối."),
("Render", "Núm chất lượng chính", ("Threshold", "rs-basic-render-settings"), ("Max Samples", "oc-path-tracing"), 1, "Ngược chiều nhau: Threshold càng nhỏ càng sạch, Max Samples càng lớn càng sạch."),
("Render", "Sáng nảy chính xác", ("GI: Brute Force", ""), ("Kernel Path Tracing", "oc-path-tracing"), 1, "Redshift bật GI riêng. Octane chọn cả kernel."),
("Render", "Khử nhiễu", ("Denoising: OptiX, OIDN", "rs-basic-render-settings"), ("Denoiser", "oc-denoiser"), 2, ""),
("Render", "Vệt sáng qua ly nước", ("Bật Caustics", "rs-basic-render-settings"), ("Kernel Photon Tracing và Allow Caustics", "oc-photon-tracing"), 1, "Ở Octane còn phải tắt Fake Shadows của kính."),
("Render", "Thiết lập riêng cho từng vật", ("Redshift Object Tag", ""), ("Octane Object Tag", ""), 2, ""),
("Hậu kỳ", "Lớp ánh sáng", ("Integrated AOVs", "rs-integrated-aovs"), ("Render AOVs", "oc-render-aovs"), 1, "Tên lớp khác nhau: Specular Lighting gần với Reflection Direct, Reflections gần với Reflection Indirect."),
("Hậu kỳ", "Tách theo từng đèn", ("Light Group AOVs", "rs-light-group-aovs"), ("Light AOV và Light Pass ID", "oc-render-aovs"), 1, "Redshift đặt tên nhóm bằng chữ. Octane đánh số từ 1 đến 8."),
("Hậu kỳ", "Mặt nạ tự động", ("Cryptomatte", "rs-cryptomatte"), ("Cryptomatte", "oc-cryptomatte"), 2, "Redshift phải dùng Direct Output."),
]
for _, _, a, b, _, _ in P: link(a[1]); link(b[1])
pairs = [dict(group=g, what=w, rs=list(a), oc=list(b), same=s, note=n) for g, w, a, b, s, n in P]

S = [ # khái niệm, Cinema 4D, Blender, Houdini, Maya
("Cây đối tượng", "Object Manager", "Outliner", "Network View", "Outliner"), ("Bảng thuộc tính", "Attribute Manager", "Properties Editor", "Parameter Editor", "Attribute Editor"), ("Tìm lệnh theo tên", "Commander (Shift + C)", "Menu Search (F3)", "Tab menu", "Find Menu"),
("Đối tượng rỗng", "Null", "Empty", "Null", "Locator"), ("Bản sao dùng chung", "Instance", "Duplicate Linked (Alt + D)", "Copy to Points (Pack and Instance)", "Instance"), ("Chuyển sang lưới", "Make Editable (C)", "Convert to Mesh", "Convert SOP", "Delete History"),
("Đùn khối", "Extrude (D)", "Extrude (E)", "PolyExtrude", "Extrude"), ("Thụt mặt vào", "Inner Extrude (I)", "Inset (I)", "PolyExtrude (Inset)", "Extrude (Offset)"), ("Vát cạnh", "Bevel (M rồi S)", "Bevel (Ctrl + B)", "PolyBevel", "Bevel"),
("Cắt vòng cạnh", "Loop/Path Cut (K rồi L)", "Loop Cut (Ctrl + R)", "Edge Loop", "Insert Edge Loop"), ("Cắt tự do", "Line Cut (K rồi K)", "Knife (K)", "PolyKnife", "Multi-Cut"), ("Làm mịn lưới", "Subdivision Surface", "Subdivision Surface Modifier", "Subdivide", "Smooth Mesh Preview (3)"),
("Đối xứng", "Symmetry", "Mirror Modifier", "Mirror", "Mirror"), ("Cộng trừ khối", "Boolean Generator", "Boolean Modifier", "Boolean", "Booleans"), ("Làm dày mặt", "Thicken", "Solidify Modifier", "PolyExtrude (Output Back)", "Extrude (Thickness)"), ("Giảm số mặt", "Polygon Reduction", "Decimate Modifier", "PolyReduce", "Reduce"),
("Bóp bằng khung lưới", "FFD", "Lattice", "Lattice", "Lattice"), ("Nhân bản", "Cloner", "Instance on Points", "Copy to Points", "MASH"), ("Vùng tác động", "Field", "Vertex Group, Geometry Nodes", "Attribute, Mask", "MASH Falloff"), ("Dựng theo thủ tục", "Scene Nodes", "Geometry Nodes", "Mạng SOP", "Bifrost"),
("Đặt khóa", "Record (F9)", "Insert Keyframe (I)", "K hoặc Alt + chuột trái", "Set Key (S)"), ("Đường cong chuyển động", "Timeline, kiểu F-Curve", "Graph Editor", "Animation Editor", "Graph Editor"), ("Nối thông số bằng biểu thức", "XPresso", "Driver", "Expression", "Set Driven Key"), ("Khớp xương", "Joint", "Bone", "KineFX Joint", "Joint"),
("Lửa khói", "Pyro", "Fluid (Gas)", "Pyro", "Bifrost Aero"), ("Vải", "Cloth", "Cloth", "Vellum Cloth", "nCloth"), ("Vật liệu chính", "Standard hoặc Universal Material", "Principled BSDF", "MtlX Standard Surface", "Standard Surface"), ("Trời HDRI", "Dome Light, HDRI Environment", "World Environment Texture", "Environment Light", "Skydome Light"),
]
json.dump(dict(terms=terms, pairs=pairs, soft=[list(x) for x in S]), open("content/glossary.json", "w"), ensure_ascii=False, indent=1)
print(len(out), "triệu chứng,", sum(len(d["checks"]) for d in out), "nguyên nhân,", len(terms), "thuật ngữ,", len(pairs), "cặp quy đổi,", len(S), "dòng phần mềm khác")
