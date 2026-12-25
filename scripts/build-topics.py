"""Sinh content/topics.json cho trang Kiến thức. Chạy: python3 scripts/build-topics.py
Mỗi chủ đề là bản đồ của một mảng: ý chính, chọn công cụ nào khi nào, điều cần nhớ, rồi dẫn sang bài học, danh mục, gỡ rối.
Trong "pick", tham số thứ tư (tùy chọn) là "redshift" hoặc "octane": chỉ hiện khi người học chọn renderer đó."""
import json, os
def load(f): return json.load(open(f"content/{f}.json"))
L = [l["id"] for l in load("lessons")]; EXP = [e["id"] for e in load("explained")]; SYM = [s["id"] for s in load("diagnose")]; TERM = [t["id"] for t in load("glossary")["terms"]]
MAN = {k: {x[2]: x[0] for x in json.load(open(f"public/data/manual-{k}.json"))} for k in ("c4d", "rs", "oc")}
R, O = "redshift", "octane"
c = lambda p: f"doc:c4d:html/{p}.html"; r = lambda p: f"doc:rs:html/{p}.html"; o = lambda p: f"doc:oc:{p}.html"
GROUPS = [["dung-hinh", "Dựng hình", "Shapes"], ["chuyen-dong", "Chuyển động", "Play"], ["render", "Ánh sáng và vật liệu", "Aperture"], ["xuat", "Chất lượng và hậu kỳ", "Layers"]]
T = []
def topic(id, group, icon, name, sub, idea, pick, keep, lessons, tools="", fix="", terms="", docs=()):
    sp = str.split; T.append(dict(id=id, group=group, icon=icon, name=name, sub=sub, idea=idea, pick=[dict(when=p[0], use=p[1], to=p[2], **({"only": p[3]} if len(p) > 3 else {})) for p in pick], keep=keep, lessons=sp(lessons), tools=sp(tools), fix=sp(fix), terms=sp(terms), docs=[x[4:] for x in docs]))

topic("canh", "dung-hinh", "Network", "Cảnh và cây đối tượng", "Vì sao đặt sai chỗ trong cây thì công cụ không chạy",
 ["Cinema 4D đọc cảnh theo cây đối tượng. Generator tác động lên vật nằm **bên trong** nó. Deformer thì ngược lại, nó nằm **trong** vật cần uốn, hoặc nằm cạnh vật đó trong cùng một nhóm.", "Nắm được hai chiều này thì phần lớn câu hỏi “sao không có gì xảy ra” tự có lời giải."],
 [("Gom nhiều vật để di chuyển chung", "Null", "c4d-null"), ("Nhiều bản sao, sửa bản gốc thì tất cả đổi theo", "Instance", "c4d-instance-object"), ("Hàn nhiều mảnh rời thành một lưới liền", "Connect Object", "c4d-connect-object")],
 ["Vật không đổi như ý? Nhìn vị trí trong cây trước khi nhìn thông số.", "Đặt tên cho vật ngay khi tạo. Cảnh 50 vật tên “Cube” rất khó sửa.", "Giữ vật ở dạng tham số càng lâu càng tốt, chỉ Make Editable khi cần sửa từng điểm."],
 "L1.1 L1.2", "c4d-null c4d-instance-object c4d-connect-object", "cong-cu-khong-chay", "object-manager attribute-manager null generator deformer primitive make-editable tag", [c("5743"), c("ONULL")])
topic("spline", "dung-hinh", "PenTool", "Spline và generator", "Từ nét vẽ thành khối, sửa nét là khối đổi theo",
 ["Spline là đường vẽ, tự nó không render thành khối. Generator lấy đường đó để tạo bề mặt: đùn thẳng, xoay tròn, kéo theo đường, hoặc phủ da qua nhiều lát cắt.", "Lợi thế là sửa được mãi. Đổi một điểm trên spline, cả khối cập nhật."],
 [("Logo, chữ, khối có bề dày đều", "Extrude", "c4d-extrude-object"), ("Chai, ly, lọ, vật tròn xoay", "Lathe", "c4d-lathe-object"), ("Dây, ống, khung tranh", "Sweep", "c4d-sweep-object"), ("Thân thuyền, vật đổi tiết diện dọc thân", "Loft", "c4d-loft-object"), ("Chữ 3D gõ trực tiếp", "MoText", "c4d-text"), ("Dây leo hoặc nét chữ tự mọc", "MoSpline", "c4d-mospline"), ("Vệt đường từ vật đang chạy", "Tracer", "c4d-tracer")],
 ["Sweep cần hai spline: tiết diện nằm trên, đường dẫn nằm dưới.", "Khối gãy khúc? Tăng số điểm trung gian của spline trước khi tăng độ mịn của generator."],
 "L1.3 L4.1", "c4d-extrude-object c4d-lathe-object c4d-sweep-object c4d-loft-object c4d-text c4d-mospline c4d-tracer", "gay-khuc", "spline generator", [c("5420")])
topic("polygon", "dung-hinh", "Box", "Dựng hình polygon", "Vẽ mặt, bo cạnh, làm mịn và cắt gọt",
 ["Dựng polygon là làm việc trực tiếp với điểm, cạnh và mặt. Quy trình thường gặp: dựng khối thô ít mặt, giữ cạnh cứng bằng bevel, rồi làm mịn bằng Subdivision Surface.", "Khi hình quá phức tạp để nối tay, có hai đường tắt: cắt gọt bằng Boolean, hoặc trộn khối bằng Volume rồi tạo lưới mới."],
 [("Vẽ và nối mặt tự do", "Polygon Pen", "c4d-polygon-pen"), ("Bo cạnh trên lưới đã Make Editable", "Bevel Tool", "c4d-bevel-tool"), ("Bo cạnh mà vẫn sửa lại được", "Bevel Deformer", "c4d-bevel-deformer"), ("Làm mịn khối thô", "Subdivision Surface", "c4d-subdivision-surface"), ("Mặt đối xứng, chỉ dựng một nửa", "Symmetry", "c4d-symmetry-object"), ("Khoét lỗ, cộng trừ khối", "Boolean Generator", "c4d-boolean-generator"), ("Trộn khối mềm mại như đất sét", "Volume Builder, rồi Volume Mesher", "c4d-volume-builder"), ("Lưới rối sau khi cắt hoặc trộn", "Remesh", "c4d-remesh"), ("Tấm mỏng cần bề dày thật", "Thicken", "c4d-thicken")],
 ["Boole cũ chỉ cắt được hai vật một lần và được giữ lại cho cảnh cũ. Dự án mới dùng Boolean Generator.", "Volume chỉ đúng khi vật là khối kín.", "Không vật nào ngoài đời có cạnh sắc tuyệt đối. Bo nhẹ để cạnh bắt sáng."],
 "L1.4 L4.2", "c4d-polygon-pen c4d-bevel-tool c4d-subdivision-surface rs-round-corners c4d-symmetry-object c4d-boolean-generator c4d-volume-builder c4d-volume-mesher c4d-remesh c4d-thicken c4d-bevel-deformer", "gay-khuc", "polygon normal phong-tag subdivision-surface", [c("5664"), c("68782")])
topic("deformer", "dung-hinh", "Wrench", "Deformer", "Uốn, xoắn, bọc và ép mà không phá lưới gốc",
 ["Deformer đổi hình lúc hiển thị, lưới gốc còn nguyên. Tắt deformer là vật trở lại như cũ, nên thử thoải mái.", "Deformer chỉ dời được các điểm đang có. Ít điểm thì uốn ra góc gãy."],
 [("Uốn cong theo một hướng", "Bend", "c4d-bend-object"), ("Xoắn quanh trục", "Twist", "c4d-twist-object"), ("Chỉnh dáng tự do bằng khung lưới", "FFD", "c4d-ffd-object"), ("Cho vật chạy và uốn theo đường", "Spline Wrap", "c4d-spline-wrap"), ("Dán nhãn, ốp tấm lên bề mặt cong", "Shrinkwrap", "c4d-shrinkwrap-deformer"), ("Lún xuống khi có vật chạm vào", "Collision Deformer", "c4d-collision-deformer"), ("Lồi lõm theo ảnh, thấy ngay trong khung nhìn", "Displacer", "c4d-displacer-object"), ("Vuốt mượt bề mặt", "Smoothing", "c4d-smoothing-deformer")],
 ["Uốn ra góc gãy? Tăng số đoạn chia của vật trước.", "Thứ tự deformer trong cây đổi kết quả. Uốn rồi xoắn khác xoắn rồi uốn.", "Lún dấu chân trong tuyết không cần mô phỏng, Collision Deformer là đủ."],
 "L1.5", "c4d-bend-object c4d-twist-object c4d-ffd-object c4d-spline-wrap c4d-shrinkwrap-deformer c4d-collision-deformer c4d-displacer-object c4d-smoothing-deformer", "cong-cu-khong-chay gay-khuc", "deformer", [c("5460")])
topic("uv", "dung-hinh", "LayoutPanelLeft", "UV", "Trải bề mặt 3D ra phẳng để dán ảnh đúng chỗ",
 ["UV là bản trải phẳng của bề mặt, giống vỏ hộp giấy mở ra. Texture dán theo bản trải này.", "Không phải vật nào cũng cần trải tay. Vân đá, bê tông hay vết bẩn phủ khắp thường dùng triplanar, khỏi động tới UV."],
 [("Nhãn, hoa văn cần nằm đúng chỗ", "Chọn seam rồi UV Unwrap", "c4d-uv-unwrap-and-relax"), ("Vật đơn giản, cần nhanh", "Automatic UV", "c4d-automatic-uv"), ("Hộp, trụ, cầu, tấm phẳng", "UV Projection", c("TOOLUVPROJECTION")), ("Xếp các mảnh cho gọn", "UV Packing", "c4d-uv-packing"), ("Vân phủ đều, không cần khớp vị trí", "Tri Planar", "rs-tri-planar", R), ("Vân phủ đều, không cần khớp vị trí", "Triplanar", "oc-triplanar", O)],
 ["UV Projection không tính tới seam đã chọn. Muốn theo seam thì dùng UV Unwrap.", "Kiểm tra bằng ảnh ô vuông: ô đều và vuông là UV tốt.", "UV Editor đã làm lại toàn bộ từ bản 2026.3, giao diện khác nhiều video cũ."],
 "L1.10 L3.4", "rs-tri-planar oc-triplanar rs-uv-context-projection c4d-uv-unwrap-and-relax c4d-automatic-uv c4d-uv-packing", "mat-texture", "uv seam triplanar", [c("UV_Editor_Overview")])

topic("mograph", "chuyen-dong", "Boxes", "MoGraph", "Nhân bản, rải và làm vỡ, rồi điều khiển tất cả một lượt",
 ["MoGraph gồm ba phần. Một công cụ tạo nhiều bản sao. Effector nói bản sao **thay đổi thế nào**. Field nói thay đổi đó xảy ra **ở đâu**.", "Tách ba phần ra rồi nghĩ lần lượt thì cảnh nghìn vật cũng chỉ còn vài thông số."],
 [("Xếp lưới, vòng tròn, dọc theo đường", "Cloner", "c4d-cloner-object"), ("Rải cỏ, đá, cây lên địa hình", "Scatter Object", "c4d-scatter-object"), ("Chữ bay từng ký tự", "MoText", "c4d-text"), ("Điều khiển các mảnh có sẵn như clone", "Fracture", "c4d-fracture-object"), ("Vỡ một khối thành nhiều mảnh", "Voronoi Fracture", "c4d-voronoi-fracture"), ("Vệt bản sao bám theo vật đang chạy", "MoInstance", "c4d-moinstance")],
 ["Dùng Delay hay mô phỏng trên clone thì gắn MoGraph Cache và bake trước khi render.", "Số lượng lớn thì để Cloner ở dạng instance, nhẹ bộ nhớ hơn nhiều."],
 "L1.6 L1.7 L4.1 L4.4", "c4d-cloner-object c4d-fracture-object c4d-text c4d-mograph-cache c4d-scatter-object c4d-voronoi-fracture c4d-moinstance", "cong-cu-khong-chay nhap-nhay", "cloner fracture instance", [c("OMOGRAPH_CLONER"), c("OMOGRAPH_FXSCATTER")])
topic("effector-field", "chuyen-dong", "Target", "Effector và Field", "Ai bị tác động, mạnh bao nhiêu, ở vùng nào",
 ["Effector đổi vị trí, xoay, cỡ hay màu của clone. Field là vùng ảnh hưởng: trong vùng tác động đủ, ngoài vùng không có gì, mép vùng chuyển dần.", "Nhiều field chồng lên nhau như layer trong phần mềm ảnh. Field cũng dùng được cho deformer và vertex map, nên học một lần dùng nhiều chỗ."],
 [("Mọi clone đổi giống nhau", "Plain Effector", "c4d-plain"), ("Lộn xộn tự nhiên", "Random Effector", "c4d-randomize"), ("Tăng dần từ clone đầu tới cuối", "Step Effector", "c4d-step"), ("Dừng mềm, nảy như lò xo", "Delay Effector", "c4d-delay-effectors"), ("Clone chồng lên nhau", "Push Apart", "c4d-push-apart"), ("Biến cách xếp này thành cách xếp khác", "Inheritance", "c4d-inheritance"), ("Vùng tròn lan ra", "Spherical Field", "c4d-spherical-field"), ("Quét từ trái sang phải", "Linear Field", "c4d-linear-field"), ("Điều khiển bằng ảnh hoặc noise", "Shader Field", "c4d-shader-field"),  ("Gợn sóng, lộn xộn có kiểm soát", "Random Field", "c4d-random-field"), ("Vùng đã quét qua thì giữ luôn", "Lớp Freeze trong danh sách field", "c4d-freeze")],
 ["Có field nhưng không thấy gì đổi? Kiểm tra effector đã có giá trị khác 0 chưa.", "Effector chạy từ trên xuống. Delay gần như luôn nằm cuối."],
 "L1.6 L1.7 L4.4", "c4d-plain c4d-randomize c4d-step c4d-delay-effectors c4d-spherical-field c4d-linear-field c4d-mograph-weightmap c4d-push-apart c4d-inheritance c4d-shader-field c4d-random-field c4d-freeze", "cong-cu-khong-chay", "effector field falloff weightmap", [c("58455"), c("OEPLAIN")])
topic("hoat-hinh", "chuyen-dong", "Film", "Hoạt hình và Timeline", "Đặt key ít mà chuyển động vẫn có sức sống",
 ["Keyframe ghi giá trị tại một thời điểm, máy tự nội suy ở giữa. Đường F-Curve quyết định đoạn giữa đó nhanh chậm ra sao, và đó là chỗ tạo ra cảm giác nặng, nhẹ.", "Nhiều chuyển động không cần key: bám đường, rung, nhìn theo vật đều có tag làm sẵn."],
 [("Chuyển động có chủ ý", "Keyframe và F-Curve", c("10594")), ("Chạy dọc theo một đường", "Align to Spline", "c4d-align-to-spline-expression"), ("Luôn quay về phía một vật", "Target Tag", "c4d-target-expression"), ("Rung nhẹ, rung máy", "Vibrate", "c4d-vibrate-expression"), ("Buộc vật này theo vật kia", "Constraint", "c4d-constraint"), ("Biến dần từ hình này sang hình khác", "Pose Morph", "c4d-pose-morph")],
 ["Vật trôi quá điểm dừng? Xem F-Curve có vồng qua giá trị đích không.", "Loop mượt: khung đầu và khung sau cuối giống nhau, và xuất thiếu đúng một khung đó.", "Chuyển động nhanh nhờ bật Motion Blur, đừng thêm key."],
 "L1.8 L4.1 L4.4", "c4d-target-expression c4d-align-to-spline-expression c4d-vibrate-expression c4d-constraint c4d-pose-morph", "chuyen-dong-loi nhap-nhay", "keyframe f-curve motion-blur", [c("10594"), c("10616")])
topic("may-anh", "chuyen-dong", "Aperture", "Máy ảnh", "Khung hình, độ mờ và đường đi của máy",
 ["Tiêu cự quyết định cảm giác không gian: số nhỏ thì rộng và phóng đại phối cảnh, số lớn thì nén phẳng. Khẩu độ quyết định hậu cảnh mờ bao nhiêu.", "Chuyển máy đẹp thường chỉ cần hai vị trí tốt và một đường cong êm giữa chúng."],
 [("Quay bằng Redshift", "Redshift Camera", "rs-redshift-camera", R), ("Chỉnh độ mờ hậu cảnh trong Octane", "Thinlens", "oc-thinlens", O), ("Phơi sáng, tông màu, khử nhiễu", "Camera Imager", "oc-camera-imager", O), ("Bay mượt qua vài góc máy đặt sẵn", "Camera Morph", "c4d-camera-morph"), ("Luôn nhìn vào một vật", "Target Tag", "c4d-target-expression"), ("Máy chạy theo đường ray", "Align to Spline", "c4d-align-to-spline-expression"), ("Máy cầm tay", "Vibrate, tắt Regular Pulse", "c4d-vibrate-expression")],
 ["Ảnh sản phẩm nên bắt đầu ở 70 đến 100 mm để vật không méo.", "Độ mờ phụ thuộc kích thước thật. Dựng sai tỉ lệ thì vật to trông như mô hình.", "Khóa máy khi đã chốt khung, để khỏi lỡ tay xoay mất."],
 "L1.9 L4.2", "rs-redshift-camera oc-thinlens oc-camera-imager c4d-camera-morph c4d-target-expression c4d-align-to-spline-expression c4d-vibrate-expression", "chay-trang", "focal-length depth-of-field bokeh exposure", [c("ORSCAMERA"), o("Thinlens1")])
topic("mo-phong", "chuyen-dong", "Atom", "Mô phỏng", "Rơi, vải, hạt, lửa và nước trong một hệ chung",
 ["Cinema 4D có một hệ mô phỏng chung cho vật cứng, vải, dây, hạt, khói lửa và chất lỏng. Chúng va chạm được với nhau. Bạn thường chỉ cần gắn đúng tag rồi bấm chạy.", "Mô phỏng tính lần lượt từng khung. Muốn xem lại hay render, hãy lưu cache trước."],
 [("Vật cứng rơi, va, đổ", "Rigid Body", "c4d-rigid-body"), ("Vải, bóng bay, vật mềm", "Cloth, Balloon, Soft Body", "c4d-cloth-tag"), ("Dây thừng, dây điện", "Rope", "c4d-rope"), ("Vật đứng yên để thứ khác va vào", "Collider Tag", "c4d-collider-tag"), ("Tia lửa, bụi, đàn hạt", "Particle Emitter", "c4d-particle-emitter"), ("Khói, lửa, nổ", "Pyro", "c4d-pyro-simulation-introduction"), ("Khói đẩy hạt đi theo", "Pyro Advect", "c4d-pyro-advect"), ("Nước đầy sẵn trong ly, bể", "Liquid Fill Emitter", "c4d-liquid-fill-emitter"), ("Bọt và tia nước", "Liquid FX", c("Spray_Foam_Bubbles_Introduction"))],
 ["Tua giữa chừng sẽ ra kết quả sai. Luôn chạy từ khung đầu, hoặc dùng cache.", "Menu Bullet là hệ cũ. Video dạy Dynamics trong Bullet thì chuyển sang tag mới.", "Cảnh sai tỉ lệ thì vật rơi như phim quay chậm. Dựng đúng kích thước thật."],
 "L4.5 L3.6", "c4d-particle-emitter c4d-particle-groups c4d-pyro-simulation-introduction c4d-pyro-output c4d-pyro-advect c4d-rigid-body c4d-collider-tag c4d-cloth-tag c4d-rope c4d-liquid-fill-emitter", "mo-phong-sai", "particle pyro voxel vdb cache", [c("Simulation"), c("Particles_Introduction")])

topic("anh-sang", "render", "Lightbulb", "Ánh sáng", "Chọn loại đèn, đặt ở đâu, sáng bao nhiêu",
 ["Hai câu hỏi quyết định gần hết: nguồn sáng **to hay nhỏ** so với vật, và **ở phía nào**. Nguồn to cho bóng mềm. Nguồn nhỏ cho bóng gắt.", "Bắt đầu bằng một đèn chính. Thấy đủ rồi mới thêm đèn viền hay HDRI."],
 [("Nền sáng và phản chiếu có sẵn", "Dome Light", "rs-dome-light", R), ("Đèn studio, softbox", "Area Light", "rs-physical-light", R), ("Nắng và trời", "Sun & Sky", "rs-sun-sky", R), ("Bảng neon, đèn hình lạ", "Mesh Light", "rs-mesh-lights", R), ("Đèn trần, đèn tường có mẫu sáng thật", "IES Light", "rs-ies-light", R), ("Phòng kín, sáng từ cửa sổ", "Portal Light", "rs-portal-light", R),
  ("Nền sáng và phản chiếu có sẵn", "HDR/Texture Environment", "oc-hdr-texture-environment", O), ("Đèn studio, softbox", "Octane Area Light", "oc-octane-area-targeted-area-light", O), ("Nắng và trời", "Octane Daylight", "oc-octane-daylight-environment", O), ("Đèn rọi, có thể thấy luồng sáng", "Octane Spot Light", "oc-spot-lights-in-octane", O), ("Phòng kín, sáng từ cửa sổ", "Portal Material", "oc-portal-material", O)],
 ["Ảnh phẳng thường do sáng từ phía máy ảnh. Dời đèn chính sang bên 45 độ.", "Tối hoặc cháy thì xem phơi sáng của máy ảnh trước, rồi mới chỉnh đèn.", "Kim loại và kính cần thứ để phản chiếu. Nền đen thì chúng cũng đen."],
 "L2.1 L3.2 L4.2 L4.3", "rs-dome-light rs-physical-light rs-sun-sky rs-portal-light rs-environment oc-hdr-texture-environment oc-octane-area-targeted-area-light oc-octane-daylight-environment oc-portal-material rs-mesh-lights rs-ies-light oc-spot-lights-in-octane", "anh-den chay-trang", "area-light hdri exposure global-illumination portal rim-light", [r("Physical+Light"), o("OctaneLightTagIntroduction")])
topic("vat-lieu", "render", "Palette", "Vật liệu", "Vài thông số tả được gần hết đồ vật quanh bạn",
 ["Hỏi theo thứ tự: có phải kim loại không, nhẵn hay ráp, rồi mới tới màu. Ba câu đó đã xong phần lớn vật liệu.", "Hai renderer gọi tên khác nhau nhưng cùng nguyên lý. Trang Thuật ngữ có bảng đổi từng thông số."],
 [("Hầu hết mọi thứ", "OpenPBR Material", "rs-openpbr-material", R), ("Theo video cũ hoặc sửa cảnh cũ", "Standard Material", "rs-standard-material", R), ("Chồng nhiều vật liệu, như lớp bẩn", "Material Blender", "rs-material-blender", R), ("Kiểu vẽ tay, hoạt hình", "Toon Material", "rs-toon-material", R),
  ("Hầu hết mọi thứ", "Universal Material", "oc-universal-material", O), ("Nhựa, sơn, gỗ, cần nhanh", "Glossy Material", "oc-glossy-material", O), ("Nhận vật liệu từ Redshift", "Standard Surface", "oc-standard-surface-material", O), ("Trộn nhiều vật liệu", "Composite Material", "oc-composite-material", O), ("Kiểu vẽ tay, hoạt hình", "Toon Material", "oc-toon-material", O)],
 ["Metalness gần như luôn là 0 hoặc 1.", "Đừng để roughness bằng 0 tuyệt đối. Vật thật luôn có chút nhám.", "Mix Material của Octane đã lỗi thời. Video cũ dùng nó thì thay bằng Composite."],
 "L2.2 L3.3 L4.2", "rs-openpbr-material rs-standard-material rs-round-corners oc-universal-material oc-glossy-material oc-standard-surface-material rs-material-blender rs-toon-material oc-composite-material oc-toon-material", "sai-be-mat", "pbr roughness metalness ior fresnel", [r("Material+OpenPBR"), o("MaterialTypeOverview")])
topic("texture", "render", "Brush", "Texture và node", "Dán ảnh, tạo vân và nối dây cho đúng cổng",
 ["Texture thay một con số bằng một tấm ảnh: chỗ này nhám hơn, chỗ kia đậm hơn. Ảnh màu để sRGB. Ảnh mang số đo như roughness, normal, height để Raw.", "Lỗi texture hay gặp nhất là sai không gian màu, không phải sai dây."],
 [("Đưa ảnh vào vật liệu", "Texture Sampler", "rs-texture-sampler", R), ("Chỉnh cỡ cả bộ ảnh một lần", "UV Context Projection", "rs-uv-context-projection", R), ("Chi tiết nhỏ, chỉ cần đổ bóng giả", "Bump Map", "rs-bump-map", R), ("Lồi lõm thật, đổi cả viền và bóng đổ", "Displacement", "rs-displacement", R), ("Vật không có UV", "Tri Planar", "rs-tri-planar", R),
  ("Đưa ảnh vào vật liệu", "Image Texture", "oc-image-texture", O), ("Lồi lõm thật, nhanh", "Texture Displacement", "oc-texture-displacement", O), ("Bụi trong khe, mòn ở cạnh", "Dirt", "oc-dirt", O), ("Vật không có UV", "Triplanar", "oc-triplanar", O)],
 ["Vật quá bóng lạ thường? Ảnh roughness đang để sRGB thay vì Raw.", "Nhìn viền vật để phân biệt: bump không đổi viền, displacement thì có.", "Texture 8K tốn bộ nhớ gấp 16 lần 2K. Chỉ dùng cho vật sát máy ảnh."],
 "L3.4 L1.10", "rs-texture-sampler rs-bump-map rs-tri-planar rs-uv-context-projection oc-image-texture oc-triplanar rs-displacement oc-texture-displacement oc-dirt", "mat-texture sai-be-mat", "node bump-map normal-map displacement triplanar raw", [r("Texture+Sampler"), o("DefiningDisplacementTypes")])
topic("kinh-sss", "render", "Sparkles", "Kính, nước và da", "Khi ánh sáng đi xuyên qua vật thay vì dội lại",
 ["Có hai kiểu xuyên. Kính và nước cho tia đi thẳng rồi bẻ cong. Da, sáp và sữa cho tia vào, tán loạn bên trong rồi thoát ra chỗ khác.", "Cả hai đều cần vật có bề dày thật và cần ánh sáng từ phía sau mới đẹp."],
 [("Kính, nước, đá", "Transmission của vật liệu chính", "rs-openpbr-material", R), ("Kính cửa mỏng, bong bóng", "Bật Thin Walled", "rs-openpbr-material", R), ("Da, sáp, sữa", "Subsurface của vật liệu chính", "rs-openpbr-material", R),
  ("Kính, nước, đá", "Specular Material", "oc-specular-material", O), ("Nước trà, thủy tinh màu", "Absorption Medium", "oc-absorption-medium", O), ("Sữa, khói trong ly", "Scattering Medium", "oc-scattering-medium", O), ("Da, sáp", "Random Walk Medium", "oc-random-walk-medium", O), ("Vệt sáng qua ly nước", "Kernel Photon Tracing", "oc-photon-tracing", O)],
 ["Kính đen thường do số lần tia được đi xuyên quá thấp, hoặc quanh nó không có gì để nhìn.", "Màu nước đậm theo bề dày, đừng tô màu bề mặt.", "Caustics phải tự bật và render lâu hơn. Chỉ bật khi vệt sáng là một phần của hình."],
 "L3.5", "rs-openpbr-material oc-specular-material oc-absorption-medium oc-scattering-medium oc-random-walk-medium oc-photon-tracing", "kinh-den", "ior fresnel caustics subsurface-scattering trace-depth", [r("Caustics+-+Advanced"), o("WhatareMediums")])
topic("volume", "render", "Layers", "Khói, sương và volume", "Render thứ không có bề mặt",
 ["Volume là khối ô nhỏ, mỗi ô ghi độ đặc hoặc nhiệt độ. Renderer cho tia đi qua từng ô để tính sáng, nên volume tốn thời gian hơn bề mặt nhiều.", "Phân biệt hai việc: **tạo** khói là mô phỏng Pyro, **tô** khói là vật liệu volume."],
 [("Khói lửa từ Pyro", "Standard Volume", "rs-standard-volume-shader", R), ("File VDB có sẵn", "Volume Object", "rs-volume-object", R), ("Sương cả cảnh, tia nắng", "Volumetric Scattering and Fog", "rs-volumetric-scattering-and-fog", R),
  ("Khói lửa từ Pyro", "Standard Volume Medium", "oc-standard-volume-medium", O), ("File VDB có sẵn", "Volume Object", "oc-creating-loading-volumetrics", O), ("Sương cả cảnh", "Analytic Fog", "oc-analytic-fog", O)],
 ["Khói không hiện? Xem tên kênh trong vật liệu có khớp kênh đã xuất không.", "Khói cần một đèn chiếu từ phía sau hoặc bên cạnh mới có khối.", "Thử ở kích thước ô lớn trước. Giảm một nửa cỡ ô thì số ô tăng 8 lần."],
 "L3.6 L4.5", "rs-standard-volume-shader rs-volume-object rs-volumetric-scattering-and-fog oc-standard-volume-medium oc-creating-loading-volumetrics oc-analytic-fog c4d-pyro-output", "mo-phong-sai render-lau", "volume vdb voxel pyro", [r("Material+Standard+Volume"), o("VolumeObjects")])

topic("nhieu", "xuat", "SlidersHorizontal", "Nhiễu, sampling và GI", "Vì sao ảnh có hạt và chỉnh núm nào trước",
 ["Renderer bắn tia ngẫu nhiên rồi lấy trung bình. Ít tia thì hạt, nhiều tia thì sạch và lâu. GI là phần ánh sáng nảy từ vật này sang vật khác, và là nguồn hạt lớn nhất trong nhà.", "Trước khi tăng mẫu, hãy tìm nguồn gây hạt. Dời một chiếc đèn có khi nhanh hơn render gấp bốn."],
 [("Chọn mức chất lượng chung", "Basic Render Settings", "rs-basic-render-settings", R), ("Ánh sáng nảy, mức khởi đầu nên dùng", "Brute Force lần đầu, Irradiance Point Cloud lần sau", "rs-gi-engines", R), ("Phim bị nhấp nháy vì GI", "Brute Force cho cả hai lần", "rs-gi-engines", R),
  ("Xem nháp, clip phong cách", "Direct Lighting", "oc-direct-lighting", O), ("Hầu hết cảnh thật", "Path Tracing", "oc-path-tracing", O), ("Có caustics", "Photon Tracing", "oc-photon-tracing", O), ("Chính xác nhất, chậm nhất", "PMC", "oc-pmc", O), ("Dọn phần hạt mịn cuối cùng", "Denoiser", "oc-denoiser", O)],
 ["Hạt giảm một nửa cần khoảng 4 lần số mẫu.", "Đốm sáng lẻ không hết khi tăng mẫu. Tìm vật nhỏ quá sáng hoặc hạ giới hạn cường độ.", "Denoiser dọn được hạt mịn, không cứu được ảnh thiếu sáng."],
 "L2.3 L3.1 L3.8", "rs-basic-render-settings oc-path-tracing oc-direct-lighting oc-photon-tracing oc-denoiser rs-gi-engines oc-pmc", "nhieu-hat dom-sang nhap-nhay khac-xem-truoc", "sample noise denoiser firefly global-illumination kernel bucket", [r("GI+Engines"), r("Sampling+-+Advanced"), o("PathTracing")])
topic("mau", "xuat", "Eye", "Quản lý màu", "Để ảnh lưu ra giống ảnh lúc xem",
 ["Máy tính ánh sáng bằng số thực, sáng gấp nghìn lần màn hình hiện được. View transform nén dải đó lại cho mắt xem. ACES là một bộ quy ước phổ biến cho việc này.", "Cần nhớ ba chỗ: ảnh vào khai đúng loại, tính ở giữa, ảnh ra chọn có áp view hay không."],
 [("Đăng mạng, gửi khách xem", "PNG hoặc JPG, có áp view", "L2.4"), ("Đưa sang phần mềm hậu kỳ", "EXR, không áp view", "L4.6"), ("Ảnh màu tải về", "Để sRGB", "L3.4"), ("Roughness, normal, height", "Để Raw", "L3.4")],
 ["Màu bệt hoặc quá gắt khi mở file? Ảnh đang bị áp view hai lần, hoặc chưa lần nào.", "Từ bản 2027.0, mặc định là ACES 2.0, dịu tương phản hơn. So với ảnh cũ thì khác là đúng."],
 "L2.4 L4.6", "oc-camera-imager", "lech-mau chay-trang", "aces color-space raw view-transform exr", [r("Color+Management+-+OCIO+ACES"), o("ColorManagementTab")])
topic("aov", "xuat", "BookOpenText", "AOV và hậu kỳ", "Tách ảnh thành lớp để sửa mà không render lại",
 ["Một ảnh render là tổng của nhiều phần: khuếch tán, phản chiếu, tự phát sáng. AOV lưu riêng từng phần. Cộng lại thì ra đúng ảnh gốc, nên chỉnh từng phần rất an toàn.", "Lớp ánh sáng thì cộng. Lớp dữ liệu như depth hay mặt nạ thì dùng để chọn vùng, không cộng."],
 [("Chỉnh phản chiếu, khuếch tán riêng", "Integrated AOVs", "rs-integrated-aovs", R), ("Đổi độ sáng từng đèn sau khi render", "Light Group AOVs", "rs-light-group-aovs", R), ("Chọn riêng một vật hoặc vật liệu", "Cryptomatte", "rs-cryptomatte", R),
  ("Chỉnh phản chiếu, khuếch tán riêng", "Render AOVs", "oc-render-aovs", O), ("Quản lý mọi lớp ở một chỗ", "Render AOV Manager", "oc-render-aov-manager", O), ("Ghép lớp ngay trong Octane", "Output AOVs", "oc-output-aovs", O), ("Chọn riêng một vật hoặc vật liệu", "Cryptomatte", "oc-cryptomatte", O)],
 ["Lưu EXR. PNG làm mất phần sáng hơn trắng, cộng lại sẽ không khớp.", "Chỉ bật lớp sẽ dùng. Mỗi lớp thêm dung lượng và bộ nhớ.", "Luôn giữ ảnh Beauty để đối chiếu kết quả ghép."],
 "L3.7 L4.6", "rs-integrated-aovs rs-light-group-aovs rs-cryptomatte oc-render-aovs oc-render-aov-manager oc-output-aovs oc-cryptomatte", "lech-mau", "aov beauty cryptomatte exr alpha", [r("Intro+to+AOVs"), o("AOVsandComposites")])
topic("toi-uu", "xuat", "Rocket", "Tối ưu và bộ nhớ", "Render nhanh hơn và không hết VRAM",
 ["Có hai nút thắt khác nhau: **thời gian** do số tia, và **bộ nhớ** do lưới và texture. Xác định đang kẹt cái nào rồi mới chỉnh.", "Mẹo rẻ nhất luôn là bớt thứ khán giả không thấy: vật ngoài khung, texture quá lớn, chi tiết ở xa."],
 [("Nhiều vật giống nhau", "Instance", "c4d-instance-object"), ("Model rất nặng, đặt nhiều chỗ", "Redshift Proxy", "rs-redshift-proxy", R), ("Mịn khi render mà cảnh vẫn nhẹ", "Subdivision lúc render", r("Tessellation+And+Displacement"), R), ("Hết bộ nhớ card", "Trang xử lý Out-of-VRAM", r("Dealing+with+Out-Of-VRAM+situations"), R), ("Cảnh có rất nhiều đèn", "AI Light", o("AILight"), O), ("Hết bộ nhớ card", "Trang tối ưu cảnh của Octane", o("OctaneSceneOptimization"), O)],
 ["Giảm nửa cạnh texture thì bộ nhớ còn một phần tư.", "Đổi từng thứ một và ghi thời gian. Đổi năm thứ cùng lúc thì không biết cái nào có tác dụng.", "Render vài khung rải đều trước khi chạy cả phim."],
 "L3.8 L2.3", "rs-basic-render-settings oc-direct-lighting oc-denoiser c4d-mograph-cache rs-redshift-proxy c4d-instance-object", "het-vram render-lau", "vram out-of-core instance trace-depth", [r("Dealing+with+Out-Of-VRAM+situations"), o("OctaneSceneOptimization")])

# Mục giải thích thêm sau, xếp vào chủ đề có sẵn
MORE = dict(
 canh="c4d-cube-object c4d-sphere-object c4d-cylinder-object c4d-plane-object c4d-torus-object c4d-landscape-object c4d-platonic-object c4d-xpresso-tag c4d-atom-array c4d-array-object",
 spline="c4d-circle-object c4d-rectangle-object c4d-helix-object c4d-text-spline-object c4d-spline-pen c4d-create-outline c4d-chamfer",
 polygon="c4d-extrude c4d-inset c4d-line-cut c4d-bridge c4d-weld c4d-stich-and-sew c4d-dissolve c4d-optimize c4d-close-polygon-hole c4d-plane-cut c4d-path-loop-cut c4d-slide-tool c4d-iron c4d-brush c4d-magnet c4d-disconnect c4d-split c4d-align-normals c4d-phong-tag c4d-sds-weighting",
 deformer="c4d-bulge-object c4d-taper-object c4d-shear-object c4d-jiggle c4d-squash-and-stretch c4d-spherify-deformer c4d-delta-mush c4d-surface-deformer c4d-mesh-deformer c4d-explosion-fx-object c4d-vertex-map-tag",
 mograph="c4d-matrix-object c4d-mograph-selection c4d-spline-effectors",
 **{"effector-field": "c4d-target c4d-time c4d-sound c4d-shader c4d-reeffector c4d-radial-field c4d-box-field c4d-sound-field c4d-group-field c4d-point-object-field-layer c4d-spline-field-layer c4d-time-field-layer c4d-decay c4d-curve",
    "hoat-hinh": "c4d-ik c4d-weight", "may-anh": "c4d-look-at-camera-expression c4d-motion-camera",
    "mo-phong": "c4d-wind-object-forces c4d-turbulence-object c4d-attractor-object c4d-field-force-object c4d-simulation-scene c4d-connector c4d-mesh-emitter c4d-spline-emitter c4d-belt-tag c4d-rope-belt-tag c4d-pyro-emitter-tag c4d-liquid-mesh c4d-follow-spline",
    "toi-uu": "c4d-polygon-reduction-generator c4d-lod", "vat-lieu": "c4d-redshift-object-tag"},
 volume="c4d-volume-loader")
MORE_RENDER = {
 "anh-sang": "rs-the-brute-force-gi-engine rs-light-shadow-linking rs-incandescent rs-photon-mapping-for-caustics oc-ies-light oc-octane-light-tag-introduction",
 "vat-lieu": "rs-car-paint rs-principled-hair oc-metallic-material oc-layered-material oc-hair-material",
 "texture": "rs-ambient-occlusion rs-curvature rs-maxon-noise rs-ramp rs-bump-blender rs-jitter rs-color-user-data rs-color-correct rs-color-layer rs-sprite-node oc-octane-noise oc-curvature oc-falloff oc-random-color oc-octane-gradient-map oc-color-correction oc-composite-texture oc-chaos-texture oc-decal-texture oc-baking-texture oc-image-tiles-udims",
 "volume": "oc-vdb-loader", "nhieu": "rs-the-brute-force-gi-engine", "kinh-sss": "rs-photon-mapping-for-caustics",
 "may-anh": "rs-photographic-exposure oc-motion-blur oc-post-processing",
 "mau": "rs-color-management-ocio-aces rs-photographic-exposure oc-post-processing",
 "aov": "rs-custom-aovs oc-shadow-catcher-material", "toi-uu": "rs-redshift-live rs-sprite-node"}
# Bài của chặng 5, mỗi bài gắn vào chủ đề gần nhất.
LESSONS5 = {"mo-phong": "L5.1 L5.2 L5.3 L5.5", "mograph": "L5.3 L5.4 L5.7", "spline": "L5.4", "polygon": "L5.6 L5.8", "canh": "L5.9 L5.10", "hoat-hinh": "L5.11 L5.12", "vat-lieu": "L5.13 L5.14", "may-anh": "L5.14"}
for k, v in LESSONS5.items(): next(t for t in T if t["id"] == k)["lessons"] += v.split()
for k, v in [*MORE.items(), *MORE_RENDER.items()]: t = next(t for t in T if t["id"] == k); t["tools"] += [x for x in v.split() if x not in t["tools"]]
for t in T:
    for l in t["lessons"]: assert l in L, (t["id"], l)
    for e in t["tools"]: assert e in EXP, (t["id"], e)
    for s in t["fix"]: assert s in SYM, (t["id"], s)
    for s in t["terms"]: assert s in TERM, (t["id"], s)
    for d in t["docs"] + [p["to"][4:] for p in t["pick"] if p["to"][:4] == "doc:"]: k, p = d.split(":", 1); assert p in MAN[k], (t["id"], d)
    for p in t["pick"]: assert p["to"][:4] == "doc:" or p["to"] in L or p["to"] in EXP, p["to"]
    t["docs"] = [[d, MAN[d.split(":", 1)[0]][d.split(":", 1)[1]]] for d in t["docs"]]
for name, all_, key in (("bài học", [x for x in L if os.path.exists(f"content/lessons/{x}.vi.mdx")], "lessons"), ("mục giải thích", EXP, "tools"), ("triệu chứng", SYM, "fix")):
    miss = set(all_) - {x for t in T for x in t[key]}; assert not miss, (name, miss)
json.dump(dict(groups=[dict(id=a, name=b, icon=i) for a, b, i in GROUPS], topics=T), open("content/topics.json", "w"), ensure_ascii=False, indent=1)
print(len(T), "chủ đề,", sum(len(t["pick"]) for t in T), "gợi ý chọn công cụ; thuật ngữ chưa dùng:", sorted(set(TERM) - {x for t in T for x in t["terms"]}))
