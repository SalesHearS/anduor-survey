'use strict';
(function () {
  const groupsVI = [
    ['1. KHẢO SÁT CÔNG TRÌNH & TÒA NHÀ', ['Xác nhận địa chỉ và vị trí công trình', 'Xác định loại công trình và số tầng', 'Kiểm tra lối tiếp cận mái', 'Đo diện tích mái khả dụng (dài × rộng)', 'Kiểm tra hướng mái', 'Kiểm tra độ dốc và góc nghiêng mái', 'Xác định loại mái (bê tông / tôn / ngói)', 'Kiểm tra tình trạng và khả năng chịu lực của mái', 'Kiểm tra tình trạng chống thấm', 'Xác định các vật cản khi lắp đặt']],
    ['2. PHÂN TÍCH BÓNG CHE', ['Kiểm tra bóng che từ các tòa nhà lân cận', 'Kiểm tra cây xanh và công trình xung quanh', 'Kiểm tra bồn nước và bể nước trên mái', 'Kiểm tra ống khói và lỗ thông gió', 'Kiểm tra ảnh hưởng bóng che buổi sáng', 'Kiểm tra ảnh hưởng bóng che buổi chiều', 'Xác định khu vực phù hợp để lắp tấm pin']],
    ['3. KIỂM TRA HỆ THỐNG ĐIỆN', ['Kiểm tra đấu nối điện hiện hữu', 'Kiểm tra loại công tơ điện', 'Kiểm tra nguồn 1 pha / 3 pha', 'Ghi nhận công suất đăng ký', 'Kiểm tra tủ điện phân phối (DB) hiện hữu', 'Kiểm tra aptomat tổng (MCB/MCCB)', 'Kiểm tra hệ thống tiếp địa', 'Kiểm tra hệ thống chống sét', 'Xác định vị trí lắp inverter', 'Kiểm tra tuyến cáp từ tấm pin đến inverter', 'Kiểm tra tuyến cáp từ inverter đến tủ điện', 'Kiểm tra điểm đấu nối lưới', 'Kiểm tra Wi-Fi / internet để giám sát']],
    ['4. THIẾT KẾ HỆ THỐNG ĐIỆN MẶT TRỜI', ['Ghi nhận điện năng tiêu thụ hằng ngày', 'Xem điện năng tiêu thụ hằng tháng và hóa đơn điện', 'Kiểm tra diện tích mái khả dụng cho tấm pin', 'Xác định công suất tấm pin phù hợp', 'Chọn kết cấu khung giá đỡ', 'Chọn công suất inverter', 'Kiểm tra nhu cầu cáp DC', 'Kiểm tra nhu cầu cáp AC', 'Xác định yêu cầu tủ DC và tủ AC', 'Xác định yêu cầu chống sét lan truyền (SPD)', 'Kiểm tra nhu cầu pin lưu trữ (hybrid / độc lập)']],
    ['5. KHUNG GIÁ ĐỠ', ['Kiểm tra khả năng chịu tải bổ sung của mái', 'Xác định kết cấu khung giá đỡ phù hợp', 'Kiểm tra yêu cầu khung nhôm / thép mạ kẽm', 'Kiểm tra chiều cao và khoảng hở của khung', 'Xem xét tải trọng gió', 'Kiểm tra yêu cầu khoan và neo trên mái', 'Kiểm tra biện pháp chống ăn mòn', 'Bảo đảm lối đi bảo trì giữa các dãy pin']],
    ['6. AN TOÀN & THI CÔNG', ['Lối lên mái làm việc an toàn', 'Kiểm tra cầu thang và thang leo', 'Kiểm tra điểm neo dây an toàn', 'Kiểm tra chiều cao tường lan can', 'Kiểm tra yêu cầu chống rơi ngã', 'Kiểm tra lối tiếp cận phòng cháy chữa cháy', 'Xác định yêu cầu bảo vệ cáp', 'Xác định phương án nâng chuyển vật tư', 'Kiểm tra chỗ tập kết vật tư tại công trình']],
    ['7. HỒ SƠ & THỦ TỤC', ['Thu thập hóa đơn điện gần nhất', 'Ghi nhận mã khách hàng sử dụng điện', 'Thu thập thông tin công suất đăng ký', 'Chụp ảnh mái / công trình', 'Xác minh quyền sở hữu / ủy quyền công trình', 'Thu thập hồ sơ đấu nối điện', 'Kiểm tra khả năng bán điện dư / đo đếm hai chiều', 'Kiểm tra yêu cầu thủ tục với điện lực địa phương', 'Kiểm tra điều kiện hưởng chính sách hỗ trợ (nếu có)']],
    ['8. ĐÁNH GIÁ VẬT TƯ & THI CÔNG', ['Ước tính số lượng tấm pin', 'Ước tính số lượng và công suất inverter', 'Ước tính khối lượng khung giá đỡ', 'Ước tính chiều dài cáp DC', 'Ước tính chiều dài cáp AC', 'Ước tính cáp và cọc tiếp địa', 'Kiểm tra tủ DC và tủ AC', 'Kiểm tra kim thu sét (nếu cần)', 'Ước tính ống luồn dây và máng cáp', 'Kiểm tra đầu nối MC4 và phụ kiện', 'Lên kế hoạch vận chuyển và bốc dỡ']],
    ['9. XÁC NHẬN ẢNH HIỆN TRƯỜNG', ['Ảnh toàn cảnh mái', 'Ảnh bề mặt mái', 'Ảnh tủ điện', 'Ảnh công tơ điện', 'Ảnh hệ thống tiếp địa', 'Ảnh vị trí đặt inverter đề xuất', 'Ảnh tuyến đi cáp', 'Ảnh công trình xung quanh / bóng che']],
    ['10. ĐÁNH GIÁ CUỐI CÙNG', ['Đã xác nhận số đo hiện trường', 'Đã lập ước tính sản lượng điện', 'Đã chốt thông số thiết bị', 'Đã xác nhận yêu cầu kết cấu', 'Đã xác nhận yêu cầu điện', 'Đã đánh giá tính khả thi kỹ thuật']],
    ['11. SẴN SÀNG BÁO GIÁ', ['Đã tính chi phí vật tư', 'Đã tính chi phí lắp đặt và nhân công', 'Đã tính chi phí vận chuyển và chi phí khác', 'Báo giá đã được xem xét và phê duyệt']],
    ['12. TRAO ĐỔI & XÁC NHẬN VỚI KHÁCH HÀNG', ['Đã trao đổi yêu cầu của khách hàng', 'Đã giải thích các hạn chế và hạng mục không bao gồm', 'Đã thống nhất việc tiếp theo và người phụ trách', 'Đã thông báo cho khách hàng các thủ tục cần phê duyệt']]
  ];
  const groupsEN = [
    ['1. SITE & BUILDING INSPECTION', ['Verify site address and location', 'Identify building type and number of floors', 'Check roof accessibility', 'Measure available roof area (length × width)', 'Check roof direction', 'Check roof slope and inclination', 'Identify roof type (RCC / metal sheet / tile)', 'Inspect roof condition and strength', 'Check waterproofing condition', 'Identify installation obstacles']],
    ['2. SHADOW ANALYSIS', ['Check shadows from nearby buildings', 'Check trees and surrounding structures', 'Check water tanks and overhead tanks', 'Check chimneys and ventilation outlets', 'Check shadow impact during morning', 'Check shadow impact during afternoon', 'Identify suitable panel installation area']],
    ['3. ELECTRICAL INSPECTION', ['Check existing electricity connection', 'Check electricity meter type', 'Check single-phase / three-phase supply', 'Record sanctioned electrical load', 'Check existing distribution board (DB)', 'Check main circuit breaker (MCB/MCCB)', 'Check earthing arrangement', 'Check lightning protection system', 'Identify inverter installation location', 'Check panel-to-inverter cable route', 'Check inverter-to-DB cable route', 'Check grid connection point', 'Check Wi-Fi / internet for monitoring']],
    ['4. SOLAR SYSTEM DESIGN', ['Record daily electricity consumption', 'Review monthly electricity consumption and bills', 'Check available roof area for panels', 'Identify suitable panel capacity', 'Decide panel mounting structure', 'Select inverter capacity', 'Check DC cable requirements', 'Check AC cable requirements', 'Identify DCDB and ACDB requirements', 'Identify surge protection requirements', 'Check battery requirement (hybrid / off-grid)']],
    ['5. MOUNTING STRUCTURE', ['Check roof strength for additional load', 'Identify suitable mounting structure', 'Check aluminium / GI structure requirements', 'Check structure height and clearance', 'Check wind-load considerations', 'Check roof drilling and anchoring requirements', 'Check corrosion protection', 'Ensure maintenance access between panels']],
    ['6. SAFETY & INSTALLATION', ['Safe working access to roof', 'Check staircase and ladder availability', 'Check safety harness anchoring points', 'Check parapet wall height', 'Check fall protection requirements', 'Check fire safety access', 'Identify cable protection requirements', 'Identify material lifting arrangements', 'Check site storage availability']],
    ['7. DOCUMENTS & APPROVALS', ['Collect latest electricity bill', 'Record electricity consumer number', 'Collect sanctioned load details', 'Take roof / site photographs', 'Verify building ownership / authorization', 'Collect electricity connection documents', 'Check net-metering feasibility', 'Check local power utility approval requirements', 'Check subsidy eligibility (if applicable)']],
    ['8. MATERIAL & INSTALLATION ASSESSMENT', ['Estimate solar panel quantity', 'Estimate inverter quantity and capacity', 'Estimate mounting structure quantity', 'Estimate DC cable length', 'Estimate AC cable length', 'Estimate earthing cable and electrodes', 'Check DCDB and ACDB', 'Check lightning arrestor (if required)', 'Estimate conduits and cable trays', 'Check MC4 connectors and accessories', 'Plan transportation and unloading']],
    ['9. SITE PHOTO VERIFICATION', ['Full roof photographs', 'Roof surface photographs', 'Electrical panel photographs', 'Electricity meter photographs', 'Earthing photographs', 'Proposed inverter location photographs', 'Cable routing photographs', 'Surrounding building / shadow photographs']],
    ['10. FINAL SITE ASSESSMENT', ['Site measurements verified', 'Solar generation estimate prepared', 'Equipment specifications finalized', 'Structural requirements confirmed', 'Electrical requirements confirmed', 'Technical feasibility assessed']],
    ['11. QUOTATION READINESS', ['Material costing completed', 'Installation and labour costing completed', 'Transportation and other costs considered', 'Quotation reviewed and approved']],
    ['12. CUSTOMER DISCUSSION & SIGN-OFF', ['Customer requirements discussed', 'Site constraints and exclusions explained', 'Next actions and responsible person agreed', 'Customer informed of approval dependencies']]
  ];

  if (groupsVI.length !== groupsEN.length) throw new Error('checklist groups');
  groupsVI.forEach((group, index) => {
    if (group[1].length !== groupsEN[index][1].length) throw new Error('checklist items ' + index);
  });
  const ctoCount = groupsVI.reduce((sum, group) => sum + group[1].length, 0);
  if (ctoCount !== 100) throw new Error('cto checklist ' + ctoCount);

  function saleItem(vi, en, required) {
    return { vi: vi, en: en, required: required };
  }
  const salesGroups = [
    {
      vi: '1. TRƯỚC KHI ĐI',
      en: '1. BEFORE THE VISIT',
      items: [
        saleItem('Xác nhận lịch, địa chỉ, người liên hệ và số điện thoại', 'Confirm the appointment, address, contact person and phone number', true),
        saleItem('Nhờ khách chuẩn bị hóa đơn điện 12 tháng và đồng ý cung cấp số liệu', 'Ask the customer to prepare 12 months of electricity bills and agree to share the figures', true),
        saleItem('Xác nhận được vào mái và có người nhà / người có thẩm quyền có mặt', 'Confirm roof access and that a household member or an authorized person will be present', true),
        saleItem('Điện thoại đã cài anduor.cloud, đã lưu mã đội, còn pin hoặc sạc dự phòng', 'The phone has anduor.cloud installed, the team code saved, and battery or a power bank', true),
        saleItem('Mang thước dây hoặc thước laser, la bàn (Bắc thực), dụng cụ hoặc app đo độ dốc', 'Bring a tape or laser measure, a compass (true north), and a slope tool or app', true),
        saleItem('Mang PPE: giày chống trượt, mũ, găng, kính; dây an toàn nếu lên mái cao', 'Bring PPE: non-slip shoes, helmet, gloves, glasses; a harness if the roof is high', true),
        saleItem('Kiểm tra thời tiết; không lên mái khi mưa, giông hoặc mái ướt', 'Check the weather; do not go on the roof in rain, storms, or on a wet roof', true),
        saleItem('Mang ampe kìm hoặc máy đo điện nếu có', 'Bring a clamp meter or electrical tester if available', false),
        saleItem('Nhắc khách giấy tờ sở hữu hoặc ủy quyền nếu người đón không phải chủ nhà', 'Remind the customer about ownership or authorization papers if the person on site is not the owner', false)
      ]
    },
    {
      vi: '2. TẠI HIỆN TRƯỜNG',
      en: '2. ON SITE',
      items: [
        saleItem('Đánh giá lối lên mái an toàn trước khi lên; mặc PPE', 'Judge safe roof access before climbing; wear PPE', true),
        saleItem('Không lên mái cao một mình nếu không có điểm neo hoặc người hỗ trợ', 'Do not climb a high roof alone without an anchor point or a second person', true),
        saleItem('Ghi tên, số điện thoại, địa chỉ vào phiếu', 'Record the name, phone number and address on the form', true),
        saleItem('Ghi loại khách / loại công trình và mục đích lắp đặt', 'Record the customer type, building type and installation purpose', true),
        saleItem('Hỏi nhu cầu pin lưu trữ', 'Ask about battery storage. ANDUOR does not supply batteries; record the wish and any battery already on site', true),
        saleItem('Hỏi phụ tải chính (điều hòa, bếp, bơm, sản xuất...)', 'Ask about the main loads (air conditioning, cooking, pumps, production)', false),
        saleItem('Đo dài × rộng từng mặt mái khả dụng', 'Measure length × width of each usable roof face', true),
        saleItem('Ghi loại mái, tình trạng, chống thấm', 'Record roof type, condition and waterproofing', true),
        saleItem('Đo hướng bằng la bàn Bắc thực và đo độ dốc', 'Measure direction with a true-north compass and measure the slope', true),
        saleItem('Ghi vật cản trên mái (bồn, cục nóng, ống, quạt, anten, lỗ xuyên)', 'Record roof obstacles (tanks, outdoor units, pipes, fans, antennas, penetrations)', true),
        saleItem('Đánh giá bóng che: nhà lân cận, cây, bồn; buổi sáng và chiều', 'Assess shading from nearby buildings, trees and tanks, morning and afternoon', true),
        saleItem('Ghi lối tiếp cận, lan can, điểm neo an toàn', 'Record access, parapet and safety anchor points', false),
        saleItem('Nếu nghi ngờ chịu lực mái: ghi nhận, không tự kết luận kết cấu, chuyển kỹ sư', 'If roof strength is in doubt: record it, do not conclude the structure, refer to an engineer', true),
        saleItem('Chụp và ghi công tơ EVN (1 pha / 3 pha, loại)', 'Photograph and record the utility meter (single-phase / three-phase, type)', true),
        saleItem('Ghi aptomat tổng: loại, số cực, dòng định mức (A)', 'Record the main breaker: type, poles and rated current (A)', true),
        saleItem('Kiểm tra tủ điện (chỗ trống, tình trạng) và điểm đấu nối lưới', 'Check the distribution board (space, condition) and the grid connection point', true),
        saleItem('Kiểm tra tiếp địa và chống sét (có / không, tình trạng)', 'Check earthing and lightning protection (present or not, condition)', false),
        saleItem('Chốt vị trí đặt inverter (thoáng, khô, gần tủ, có mạng)', 'Agree the inverter location (ventilated, dry, near the board, with a network)', true),
        saleItem('Ước tuyến và chiều dài cáp DC (mái → inverter) và AC (inverter → tủ)', 'Estimate the DC route and length (roof to inverter) and AC (inverter to board)', true),
        saleItem('Kiểm tra Wi-Fi / internet tại vị trí inverter', 'Check Wi-Fi / internet at the inverter location', true),
        saleItem('Ghi hệ thống điện mặt trời hiện hữu nếu đã có', 'Record an existing solar system if the site already has one', true),
        saleItem('Ảnh toàn cảnh mái', 'Full roof photograph', true),
        saleItem('Ảnh bề mặt mái', 'Roof surface photograph', true),
        saleItem('Ảnh tủ điện', 'Electrical panel photograph', true),
        saleItem('Ảnh công tơ điện', 'Electricity meter photograph', true),
        saleItem('Ảnh vị trí inverter đề xuất', 'Proposed inverter location photograph', true),
        saleItem('Ảnh tuyến đi cáp', 'Cable route photograph', true),
        saleItem('Ảnh xung quanh / bóng che', 'Surroundings / shading photograph', true),
        saleItem('Ảnh tiếp địa (nếu có)', 'Earthing photograph, if present', false),
        saleItem('Ảnh hóa đơn điện, hoặc hẹn nhận đủ 12 tháng sau', 'Photograph an electricity bill, or agree to receive the full 12 months later', true),
        saleItem('Ảnh la bàn / hướng mái', 'Compass / roof direction photograph', false)
      ]
    },
    {
      vi: '3. KẾT THÚC BUỔI KHẢO SÁT',
      en: '3. END OF THE VISIT',
      items: [
        saleItem('Điền đủ phiếu và đánh dấu checklist trên điện thoại', 'Complete the form and tick the checklist on the phone', true),
        saleItem('Chữ ký người khảo sát', 'Inspector signature', true),
        saleItem('Chữ ký khách; giải thích việc tiếp theo', 'Customer signature; explain the next step', true),
        saleItem('Thống nhất bước tiếp: hóa đơn còn thiếu, ngày gửi phác thảo hoặc báo giá', 'Agree the next step: missing bills, and the date for a draft or quotation', true),
        saleItem('Bấm Lưu, rồi Gửi về ANDUOR khi có mạng', 'Tap Save, then Submit to ANDUOR when online', true),
        saleItem('Kiểm tra không để lại dụng cụ; cảm ơn khách', 'Check that no tools are left behind; thank the customer', false)
      ]
    }
  ];
  const salesCount = salesGroups.reduce((sum, group) => sum + group.items.length, 0);
  if (salesCount !== 46) throw new Error('sales checklist ' + salesCount);

  const MESSAGES = {
    unauthorized: 'Sai mã đội. Kiểm tra lại mã rồi bấm Thử gửi lại.\nWrong team code. Check the code, then tap Retry queued.',
    invalid: 'Phiếu không hợp lệ. Sửa phiếu rồi gửi lại.\nThis inspection was rejected. Fix it and submit again.',
    too_large: 'Phiếu quá lớn. Hãy xóa bớt ảnh rồi gửi lại.\nThe inspection is too large. Remove some photos and submit again.',
    rate_limited: 'Đang gửi quá nhanh. Phiếu nằm trong hàng đợi và sẽ thử lại sau.\nToo many submissions. It stays queued and will be retried.',
    quota: 'Hộp thư ANDUOR đã hết hạn mức gửi trong hôm nay. Phiếu được giữ trên máy để gửi sau.\nThe ANDUOR mailbox hit today\'s send limit. The inspection stays on this phone for a later retry.',
    not_configured: 'Máy chủ chưa đặt mã đội. Phiếu được giữ trên máy.\nThe server access code is not set yet. The inspection stays on this phone.',
    server_error: 'Máy chủ gặp lỗi. Phiếu được giữ trên máy để gửi lại.\nThe server had an error. The inspection stays queued.',
    bad_response: 'Không đọc được phản hồi. Phiếu được giữ để gửi lại (bản trùng sẽ bị bỏ qua).\nThe response could not be read. It stays queued; duplicates are ignored.',
    network: 'Không gửi được (mất mạng hoặc lỗi kết nối). Phiếu nằm trong hàng đợi.\nCould not send (offline or connection error). The inspection is queued.',
    placeholder: 'Chưa cấu hình địa chỉ Apps Script trong config.js. Phiếu vẫn lưu trên máy.\nThe Apps Script URL in config.js is still a placeholder. Inspections still save on this phone.',
    blocked: 'Địa chỉ máy chủ không hợp lệ. Chỉ chấp nhận URL Apps Script trên script.google.com.\nThe server URL is not allowed. Only an Apps Script /exec URL on script.google.com is accepted.',
    missing: 'Nhập mã đội (ít nhất 10 ký tự) rồi gửi lại.\nEnter the team code (at least 10 characters), then submit again.',
    short: 'Mã đội cần ít nhất 10 ký tự.\nThe team code must be at least 10 characters.',
    savedCode: 'Đã lưu mã đội trên điện thoại này.\nTeam code saved on this phone.',
    hasCode: 'Đã có mã đội trên máy này.\nA team code is saved on this phone.',
    file: 'Hãy mở https://anduor.cloud thay vì tệp HTML trên máy.\nOpen https://anduor.cloud instead of a local HTML file.',
    other: 'Khi chọn Khác / Other, hãy nhập nội dung. Ô trống không được gửi.\nWhen you choose Other, type the value. An empty Other field cannot be submitted.'
  };

  const DB_NAME = 'anduor-survey';
  const CODE_KEY = 'anduor_access_code';
  const DEVICE_KEY = 'anduor_device_id';
  const LEGACY_KEY = 'anduor_inspections';
  const $ = (id) => document.getElementById(id);
  const sigApi = {};
  let photos = [];
  let currentId = null;
  let menuVersion = 'cto';
  const checkMemory = { cto: {}, sales: {} };
  let submitting = false;
  let flushChain = Promise.resolve();

  function enSpan(text) {
    const span = document.createElement('span');
    span.className = 'en';
    span.textContent = text;
    return span;
  }

  function versionMeta(version) {
    if (version === 'sales') return { id: 'sales', vi: 'Khảo sát Sales (bản mới)', en: 'Sales survey, new version' };
    return { id: 'cto', vi: 'Kỹ thuật (bản CTO)', en: 'Technical, CTO version' };
  }

  function groupsFor(version) {
    if (version === 'sales') return salesGroups;
    return groupsVI.map((group, index) => ({
      vi: group[0],
      en: groupsEN[index][0],
      items: group[1].map((label, itemIndex) => ({
        vi: label,
        en: groupsEN[index][1][itemIndex],
        required: null
      }))
    }));
  }

  function buildChecklist() {
    const checklist = $('checklist');
    checklist.replaceChildren();
    const saved = checkMemory[menuVersion] || {};
    groupsFor(menuVersion).forEach((group, groupIndex) => {
      const details = document.createElement('details');
      details.open = groupIndex < 2;
      const summary = document.createElement('summary');
      summary.append(document.createTextNode(group.vi), enSpan(group.en.replace(/^\d+\.\s*/, '')));
      details.appendChild(summary);
      const box = document.createElement('div');
      box.className = 'items';
      group.items.forEach((item, itemIndex) => {
        const row = document.createElement('label');
        row.className = 'check';
        const input = document.createElement('input');
        input.type = 'checkbox';
        input.dataset.check = groupIndex + '-' + itemIndex;
        input.checked = !!saved[input.dataset.check];
        input.addEventListener('change', () => {
          checkMemory[menuVersion] = readChecks();
          progress();
        });
        const text = document.createElement('span');
        text.append(document.createTextNode(item.vi), enSpan(item.en));
        if (item.required === true || item.required === false) {
          const badge = document.createElement('span');
          badge.className = 'badge ' + (item.required ? 'req' : 'opt');
          badge.append(document.createTextNode(item.required ? 'Bắt buộc' : 'Nên có'), enSpan(item.required ? 'Required' : 'Recommended'));
          text.appendChild(badge);
        }
        row.append(input, text);
        box.appendChild(row);
      });
      details.appendChild(box);
      checklist.appendChild(details);
    });
    const title = $('checklistTitle');
    if (title) {
      const meta = versionMeta(menuVersion);
      title.replaceChildren(document.createTextNode(menuVersion === 'sales' ? 'Checklist khảo sát sales' : 'Checklist kỹ thuật'), enSpan(menuVersion === 'sales' ? 'Sales survey checklist' : 'Technical checklist'));
      const printVersion = $('printVersion');
      if (printVersion) printVersion.textContent = meta.vi + ' / ' + meta.en;
    }
    document.querySelectorAll('.menu-tab').forEach((button) => {
      button.setAttribute('aria-selected', button.dataset.menu === menuVersion ? 'true' : 'false');
    });
  }

  function showMenu(version) {
    if (version !== 'cto' && version !== 'sales') version = 'cto';
    checkMemory[menuVersion] = readChecks();
    menuVersion = version;
    buildChecklist();
    progress();
  }

  function progress() {
    const all = Array.from(document.querySelectorAll('[data-check]'));
    const n = all.filter((item) => item.checked).length;
    const percent = all.length ? Math.round(n / all.length * 100) : 0;
    $('progressText').textContent = 'Hoàn thành ' + percent + '% · ' + percent + '% complete';
    $('tickText').textContent = n + ' / ' + all.length + ' hạng mục · checks';
    $('progressBar').style.setProperty('--p', String(percent / 100));
  }

  function cfg() {
    return window.ANDUOR_CONFIG || {};
  }

  function maxPhotos() {
    return cfg().maxPhotos || 12;
  }

  function maxPayloadBytes() {
    return cfg().maxPayloadBytes || 7.5 * 1024 * 1024;
  }

  function loadImage(src) {
    return new Promise((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error('image'));
      image.src = src;
    });
  }

  function drawToJpeg(source, maxEdge, quality) {
    const scale = Math.min(1, maxEdge / Math.max(source.width, source.height));
    const width = Math.max(1, Math.round(source.width * scale));
    const height = Math.max(1, Math.round(source.height * scale));
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, width, height);
    ctx.drawImage(source, 0, 0, width, height);
    return canvas.toDataURL('image/jpeg', quality);
  }

  function squeeze(source, maxEdge, quality, maxChars) {
    let edge = maxEdge;
    let q = quality;
    let data = drawToJpeg(source, edge, q);
    let guard = 0;
    while (data.length > maxChars && guard < 8 && edge >= 640) {
      guard += 1;
      if (q > 0.5) q = Math.round((q - 0.1) * 100) / 100;
      else edge = Math.round(edge * 0.8);
      data = drawToJpeg(source, edge, q);
    }
    return data;
  }

  async function compressFile(file) {
    const settings = cfg();
    let bitmap = null;
    let blobUrl = '';
    try {
      if (typeof createImageBitmap === 'function') {
        try {
          bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
        } catch (error) {
          bitmap = null;
        }
      }
      let source = bitmap;
      if (!source) {
        blobUrl = URL.createObjectURL(file);
        source = await loadImage(blobUrl);
      }
      return squeeze(source, settings.photoMaxEdge || 1600, settings.photoJpegQuality || 0.72, settings.maxPhotoDataUrlChars || 520000);
    } finally {
      if (bitmap && bitmap.close) bitmap.close();
      if (blobUrl) URL.revokeObjectURL(blobUrl);
    }
  }

  async function recompressDataUrl(dataUrl, maxChars) {
    const image = await loadImage(dataUrl);
    return squeeze(image, 1280, 0.62, maxChars);
  }

  function renderPhotos() {
    const list = $('photos');
    list.replaceChildren();
    photos.forEach((photo, index) => {
      const card = document.createElement('div');
      card.className = 'photo';
      const img = document.createElement('img');
      img.alt = '';
      img.src = photo.data;
      const caption = document.createElement('div');
      caption.textContent = photo.category || '';
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'btn light no-print';
      button.textContent = 'Xóa ảnh · Remove';
      button.addEventListener('click', () => {
        photos.splice(index, 1);
        renderPhotos();
      });
      card.append(img, caption, button);
      list.appendChild(card);
    });
  }

  function canvasHasInk(canvas) {
    const ctx = canvas.getContext('2d');
    const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    for (let i = 0; i < data.length; i += 4) {
      if (data[i + 3] > 16 && (data[i] < 245 || data[i + 1] < 245 || data[i + 2] < 245)) return true;
    }
    return false;
  }

  function exportSignature(canvas) {
    if (!canvas.width || !canvas.height || !canvasHasInk(canvas)) return null;
    const out = document.createElement('canvas');
    out.width = canvas.width;
    out.height = canvas.height;
    const ctx = out.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, out.width, out.height);
    ctx.drawImage(canvas, 0, 0);
    let quality = 0.85;
    let data = out.toDataURL('image/jpeg', quality);
    while (data.length > 400000 && quality > 0.5) {
      quality = Math.round((quality - 0.1) * 100) / 100;
      data = out.toDataURL('image/jpeg', quality);
    }
    return data;
  }

  function setupSig(id) {
    const canvas = $(id);
    const ctx = canvas.getContext('2d');
    let drawing = false;
    let last = '';

    function applyStyle() {
      ctx.lineWidth = 2.2;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = '#172438';
    }

    function resize() {
      const rect = canvas.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      const cssW = Math.max(1, Math.round(rect.width || canvas.clientWidth || 300));
      const snapshot = last;
      canvas.width = Math.round(cssW * dpr);
      canvas.height = Math.round(140 * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      applyStyle();
      if (snapshot) {
        const image = new Image();
        image.onload = () => ctx.drawImage(image, 0, 0, cssW, 140);
        image.src = snapshot;
      }
    }

    function clear() {
      last = '';
      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.restore();
      applyStyle();
    }

    function set(dataUrl) {
      return new Promise((resolve) => {
        clear();
        if (!dataUrl) {
          resolve();
          return;
        }
        last = dataUrl;
        const image = new Image();
        image.onload = () => {
          const rect = canvas.getBoundingClientRect();
          ctx.drawImage(image, 0, 0, Math.max(1, rect.width), 140);
          resolve();
        };
        image.onerror = () => resolve();
        image.src = dataUrl;
      });
    }

    resize();
    window.addEventListener('resize', resize);
    canvas.addEventListener('pointerdown', (event) => {
      drawing = true;
      if (canvas.setPointerCapture) canvas.setPointerCapture(event.pointerId);
      ctx.beginPath();
      ctx.moveTo(event.offsetX, event.offsetY);
    });
    canvas.addEventListener('pointermove', (event) => {
      if (!drawing) return;
      ctx.lineTo(event.offsetX, event.offsetY);
      ctx.stroke();
    });
    function end() {
      if (!drawing) return;
      drawing = false;
      last = canvasHasInk(canvas) ? canvas.toDataURL('image/png') : '';
    }
    canvas.addEventListener('pointerup', end);
    canvas.addEventListener('pointercancel', end);
    sigApi[id] = { clear: clear, set: set, export: () => exportSignature(canvas) };
  }

  function openDb() {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, 1);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains('inspections')) db.createObjectStore('inspections', { keyPath: 'id' });
        if (!db.objectStoreNames.contains('outbox')) db.createObjectStore('outbox', { keyPath: 'submissionId' });
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  async function withStore(name, mode, fn) {
    const db = await openDb();
    try {
      const tx = db.transaction(name, mode);
      const done = new Promise((resolve, reject) => {
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
        tx.onabort = () => reject(tx.error || new Error('aborted'));
      });
      const result = await fn(tx.objectStore(name));
      await done;
      return result;
    } finally {
      db.close();
    }
  }

  function requestToPromise(request) {
    return new Promise((resolve, reject) => {
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  function putInspection(record) {
    return withStore('inspections', 'readwrite', (store) => requestToPromise(store.put(record)));
  }

  function getInspection(id) {
    return withStore('inspections', 'readonly', (store) => requestToPromise(store.get(id)));
  }

  async function allInspections() {
    const rows = await withStore('inspections', 'readonly', (store) => requestToPromise(store.getAll()));
    return (rows || []).sort((a, b) => String(b.updated || '').localeCompare(String(a.updated || '')));
  }

  function putOutbox(item) {
    return withStore('outbox', 'readwrite', (store) => requestToPromise(store.put(item)));
  }

  function deleteOutbox(submissionId) {
    return withStore('outbox', 'readwrite', (store) => requestToPromise(store.delete(submissionId)));
  }

  async function allOutbox() {
    const rows = await withStore('outbox', 'readonly', (store) => requestToPromise(store.getAll()));
    return (rows || []).sort((a, b) => String(a.created || '').localeCompare(String(b.created || '')));
  }

  function deleteInspectionRecord(id) {
    return withStore('inspections', 'readwrite', (store) => requestToPromise(store.delete(id)));
  }

  function normalizeLegacy(item) {
    if (!item || typeof item !== 'object' || !item.id) return null;
    if (item.fields && item.signatures) return item;
    const fields = {};
    Object.keys(item).forEach((key) => {
      if (['id', 'updated', 'checks', 'photos', 'sigInspector', 'sigCustomer', 'fields', 'signatures', 'lastSubmit'].indexOf(key) !== -1) return;
      if (typeof item[key] === 'string') fields[key] = item[key];
    });
    return {
      id: item.id,
      updated: item.updated || new Date().toISOString(),
      fields: item.fields || fields,
      checks: item.checks || {},
      photos: Array.isArray(item.photos) ? item.photos : [],
      signatures: item.signatures || {
        inspector: typeof item.sigInspector === 'string' ? item.sigInspector : null,
        customer: typeof item.sigCustomer === 'string' ? item.sigCustomer : null
      }
    };
  }

  async function migrateLocalStorage() {
    const raw = localStorage.getItem(LEGACY_KEY);
    if (!raw) return;
    let rows = [];
    try {
      rows = JSON.parse(raw);
    } catch (error) {
      rows = [];
    }
    if (Array.isArray(rows)) {
      for (const item of rows) {
        const record = normalizeLegacy(item);
        if (record) await putInspection(record);
      }
    }
    localStorage.removeItem(LEGACY_KEY);
  }

  function readFields() {
    const fields = {};
    document.querySelectorAll('[data-field]').forEach((el) => {
      if (el.tagName === 'SELECT' && el.value === '__other__') {
        const other = el.closest('.field').querySelector('.other-input');
        fields[el.dataset.field] = other ? other.value.trim() : '';
      } else {
        fields[el.dataset.field] = el.value;
      }
    });
    return fields;
  }

  function otherMissing() {
    return Array.from(document.querySelectorAll('select[data-field]')).filter((el) => {
      if (el.value !== '__other__') return false;
      const other = el.closest('.field').querySelector('.other-input');
      return !other || !other.value.trim();
    });
  }

  function setSelectValue(select, value) {
    const known = Array.from(select.options).some((option) => option.value === value);
    const wrap = select.closest('.field');
    const other = wrap ? wrap.querySelector('.other-input') : null;
    if (value && !known) {
      select.value = '__other__';
      if (other) other.value = value;
      if (wrap) wrap.classList.add('is-other');
    } else {
      select.value = value || '';
      if (other) other.value = '';
      if (wrap) wrap.classList.remove('is-other');
    }
  }

  function applyFields(fields) {
    document.querySelectorAll('[data-field]').forEach((el) => {
      const value = (fields && fields[el.dataset.field]) || '';
      if (el.tagName === 'SELECT') setSelectValue(el, value);
      else el.value = value;
    });
  }

  function resetFields() {
    document.querySelectorAll('[data-field]').forEach((el) => { el.value = ''; });
    document.querySelectorAll('.other-input').forEach((el) => { el.value = ''; });
    document.querySelectorAll('.field.is-other').forEach((el) => el.classList.remove('is-other'));
  }

  function wireOtherSelects() {
    document.querySelectorAll('select').forEach((select) => {
      const wrap = select.closest('.field');
      if (!wrap || !wrap.querySelector('.other-input')) return;
      select.addEventListener('change', () => {
        const on = select.value === '__other__';
        wrap.classList.toggle('is-other', on);
        if (on) {
          const input = wrap.querySelector('.other-input');
          if (input) input.focus();
        }
      });
    });
  }

  function readChecks() {
    const checks = {};
    document.querySelectorAll('[data-check]').forEach((el) => {
      checks[el.dataset.check] = !!el.checked;
    });
    return checks;
  }

  function checkedItemsFrom(checks, version) {
    const items = [];
    groupsFor(version).forEach((group, groupIndex) => {
      group.items.forEach((item, itemIndex) => {
        if (!checks[groupIndex + '-' + itemIndex]) return;
        const row = {
          groupVi: group.vi,
          groupEn: group.en,
          itemVi: item.vi,
          itemEn: item.en
        };
        if (item.required === true) row.level = 'Bắt buộc / Required';
        if (item.required === false) row.level = 'Nên có / Recommended';
        items.push(row);
      });
    });
    return items;
  }

  function currentRecord() {
    const fields = readFields();
    const checks = readChecks();
    const total = document.querySelectorAll('[data-check]').length;
    const checked = Object.keys(checks).filter((key) => checks[key]).length;
    const meta = versionMeta(menuVersion);
    return {
      id: currentId || ('AND-' + Date.now()),
      updated: new Date().toISOString(),
      version: meta.id,
      versionLabel: meta.vi + ' / ' + meta.en,
      fields: fields,
      checks: checks,
      checkedItems: checkedItemsFrom(checks, menuVersion),
      photos: photos.map((photo) => ({ category: photo.category, data: photo.data })),
      signatures: {
        inspector: sigApi.sigInspector.export(),
        customer: sigApi.sigCustomer.export()
      },
      progress: {
        checked: checked,
        total: total,
        percent: total ? Math.round(checked / total * 100) : 0
      }
    };
  }

  function snapshotRecord(record) {
    return {
      id: record.id,
      updated: record.updated,
      version: record.version === 'sales' ? 'sales' : 'cto',
      versionLabel: record.versionLabel || versionMeta(record.version === 'sales' ? 'sales' : 'cto').vi + ' / ' + versionMeta(record.version === 'sales' ? 'sales' : 'cto').en,
      fields: record.fields || {},
      checks: record.checks || {},
      checkedItems: Array.isArray(record.checkedItems) ? record.checkedItems : checkedItemsFrom(record.checks || {}, record.version === 'sales' ? 'sales' : 'cto'),
      photos: (record.photos || []).map((photo) => ({ category: photo.category, data: photo.data })),
      signatures: {
        inspector: record.signatures && record.signatures.inspector || null,
        customer: record.signatures && record.signatures.customer || null
      },
      progress: record.progress || null
    };
  }

  async function renderSaved() {
    const list = $('savedList');
    let rows = [];
    try {
      rows = await allInspections();
    } catch (error) {
      list.textContent = 'Không đọc được phiếu đã lưu. · Could not read saved inspections.';
      return;
    }
    if (!rows.length) {
      list.textContent = 'Chưa có phiếu nào được lưu. · No saved inspections yet.';
      return;
    }
    list.replaceChildren();
    rows.forEach((record) => {
      const item = document.createElement('div');
      item.className = 'saved-item';
      const title = document.createElement('b');
      title.textContent = (record.fields && record.fields['Customer name']) || 'Chưa có tên · Unnamed customer';
      const meta = document.createElement('div');
      meta.className = 'small';
      const when = record.updated ? new Date(record.updated).toLocaleString('vi-VN') : '';
      const sent = record.lastSubmit && record.lastSubmit.ok ? ' · Đã gửi / Sent' : '';
      const versionName = record.version === 'sales' ? 'Sales' : 'CTO';
      meta.textContent = versionName + ' · ' + ((record.fields && record.fields['Visit date']) || 'Chưa có ngày · No date') + ' · ' + when + sent;
      const open = document.createElement('button');
      open.type = 'button';
      open.className = 'btn light';
      open.textContent = 'Mở · Open';
      open.addEventListener('click', () => loadInspection(record.id));
      const del = document.createElement('button');
      del.type = 'button';
      del.className = 'btn light';
      del.textContent = 'Xóa · Delete';
      del.addEventListener('click', () => deleteInspection(record.id));
      item.append(title, meta, open, del);
      list.appendChild(item);
    });
  }

  async function saveInspection(opts) {
    const record = currentRecord();
    currentId = record.id;
    try {
      await putInspection(record);
    } catch (error) {
      alert('Bộ nhớ đã đầy. Hãy xóa bớt ảnh hoặc xuất PDF rồi thử lại.\nStorage is full. Remove some photos or export the PDF, then try again.');
      throw error;
    }
    await renderSaved();
    if (!opts || !opts.quiet) alert('Đã lưu phiếu khảo sát trên điện thoại này.\nInspection saved on this phone.');
    return record;
  }

  async function loadInspection(id) {
    const record = await getInspection(id);
    if (!record) return;
    currentId = id;
    menuVersion = record.version === 'sales' ? 'sales' : 'cto';
    checkMemory[menuVersion] = record.checks || {};
    buildChecklist();
    applyFields(record.fields);
    photos.splice(0, photos.length);
    (record.photos || []).forEach((photo) => photos.push({ category: photo.category, data: photo.data }));
    renderPhotos();
    await sigApi.sigInspector.set(record.signatures && record.signatures.inspector);
    await sigApi.sigCustomer.set(record.signatures && record.signatures.customer);
    progress();
    window.scrollTo(0, 0);
  }

  async function deleteInspection(id) {
    if (!confirm('Xóa phiếu khảo sát này khỏi điện thoại?\nDelete this saved inspection from this phone?')) return;
    await deleteInspectionRecord(id);
    const queued = await allOutbox();
    for (const item of queued) {
      if (item.recordId === id) await deleteOutbox(item.submissionId);
    }
    if (currentId === id) currentId = null;
    await renderSaved();
    renderQueue(await allOutbox());
  }

  function setToday() {
    document.querySelectorAll('[data-field="Visit date"]').forEach((el) => {
      if (el.value) return;
      const now = new Date();
      el.value = new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
    });
  }

  async function newInspection() {
    if (!confirm('Tạo phiếu khảo sát mới? Hãy lưu phiếu hiện tại trước nếu cần.\nStart a new inspection? Save the current one first if needed.')) return;
    currentId = null;
    checkMemory.cto = {};
    checkMemory.sales = {};
    resetFields();
    buildChecklist();
    photos.splice(0, photos.length);
    renderPhotos();
    sigApi.sigInspector.clear();
    sigApi.sigCustomer.clear();
    setToday();
    progress();
    window.scrollTo(0, 0);
  }

  async function makePDF() {
    try {
      await saveInspection({ quiet: true });
    } catch (error) {
      /* Keep the print dialog available even if local storage is full. */
    }
    document.querySelectorAll('details').forEach((details) => { details.open = true; });
    window.print();
  }

  function uuid() {
    if (window.crypto && typeof crypto.randomUUID === 'function') return crypto.randomUUID();
    const bytes = new Uint8Array(16);
    crypto.getRandomValues(bytes);
    bytes[6] = (bytes[6] & 0x0f) | 0x40;
    bytes[8] = (bytes[8] & 0x3f) | 0x80;
    const hex = Array.from(bytes).map((b) => b.toString(16).padStart(2, '0')).join('');
    return hex.slice(0, 8) + '-' + hex.slice(8, 12) + '-' + hex.slice(12, 16) + '-' + hex.slice(16, 20) + '-' + hex.slice(20);
  }

  function getDeviceId() {
    let id = localStorage.getItem(DEVICE_KEY) || '';
    if (!/^[A-Za-z0-9-]{8,80}$/.test(id)) {
      id = uuid();
      localStorage.setItem(DEVICE_KEY, id);
    }
    return id;
  }

  function getAccessCode() {
    return (localStorage.getItem(CODE_KEY) || '').trim();
  }

  function setCodeHint() {
    $('codeHint').textContent = getAccessCode() ? MESSAGES.hasCode.replace('\n', ' ') : '';
  }

  function resolveCode() {
    const typed = $('accessCode').value.trim();
    if (typed && typed.length < 10) return { error: 'short' };
    if (typed) {
      localStorage.setItem(CODE_KEY, typed);
      setCodeHint();
      return { code: typed };
    }
    const stored = getAccessCode();
    if (!stored) return { error: 'missing' };
    if (stored.length < 10) return { error: 'short' };
    return { code: stored };
  }

  function setStatus(kind, text) {
    const el = $('submitStatus');
    el.className = 'status' + (kind ? ' ' + kind : '');
    el.textContent = text || '';
  }

  function renderQueue(items) {
    const count = items.length;
    $('queueText').textContent = count
      ? ('Đang chờ gửi: ' + count + ' phiếu · Queued: ' + count)
      : '';
  }

  function canonicalAppsScriptUrl(value) {
    let url;
    try {
      url = new URL(value);
    } catch (error) {
      return '';
    }
    if (url.protocol !== 'https:') return '';
    if (url.hostname !== 'script.google.com') return '';
    if (url.search || url.hash) return '';
    const match = url.pathname.match(/^\/macros\/s\/([A-Za-z0-9_-]{20,})\/exec\/?$/);
    if (!match || match[1].indexOf('REPLACE') !== -1) return '';
    return 'https://script.google.com/macros/s/' + match[1] + '/exec';
  }

  function localMockUrl() {
    const host = location.hostname;
    if (host !== '127.0.0.1' && host !== 'localhost') return '';
    if (new URLSearchParams(location.search).get('mock') !== '1') return '';
    return location.origin + '/__anduor_mock';
  }

  function currentEndpoint() {
    const mock = localMockUrl();
    if (mock) return { url: mock, ready: true, reason: 'local-mock' };
    const url = canonicalAppsScriptUrl(cfg().appsScriptUrl || '');
    if (url) return { url: url, ready: true, reason: 'ready' };
    const raw = String(cfg().appsScriptUrl || '');
    if (!raw || raw.indexOf('REPLACE_ME') !== -1) return { url: '', ready: false, reason: 'placeholder' };
    return { url: '', ready: false, reason: 'blocked' };
  }

  function byteSize(obj) {
    return new Blob([JSON.stringify(obj)]).size;
  }

  function buildPayload(record, submissionId, accessCode) {
    const checks = record.checks || {};
    const total = record.progress && record.progress.total
      ? record.progress.total
      : document.querySelectorAll('[data-check]').length;
    const checked = Object.keys(checks).filter((key) => checks[key]).length;
    const version = record.version === 'sales' ? 'sales' : 'cto';
    const checkedItems = Array.isArray(record.checkedItems) ? record.checkedItems : checkedItemsFrom(checks, version);
    return {
      accessCode: accessCode,
      submissionId: submissionId,
      deviceId: getDeviceId(),
      sentAt: new Date().toISOString(),
      record: {
        id: record.id,
        updated: record.updated || new Date().toISOString(),
        version: version,
        versionLabel: record.versionLabel || (versionMeta(version).vi + ' / ' + versionMeta(version).en),
        fields: record.fields || {},
        checks: checks,
        checkedItems: checkedItems,
        progress: {
          checked: checked,
          total: total,
          percent: total ? Math.round(checked / total * 100) : 0
        },
        photos: (record.photos || []).map((photo) => ({
          category: String(photo.category || ''),
          data: photo.data
        })),
        signatures: {
          inspector: record.signatures ? record.signatures.inspector : null,
          customer: record.signatures ? record.signatures.customer : null
        }
      }
    };
  }

  async function prepareSnapshot(record) {
    let snapshot = snapshotRecord(record);
    const probe = () => buildPayload(snapshot, 'size-check-size-check', 'size-check-code');
    if (byteSize(probe()) <= maxPayloadBytes()) return snapshot;
    const smaller = [];
    for (const photo of snapshot.photos) {
      smaller.push({ category: photo.category, data: await recompressDataUrl(photo.data, 360000) });
    }
    snapshot.photos = smaller;
    if (byteSize(probe()) <= maxPayloadBytes()) return snapshot;
    return null;
  }

  function backoffMs(attempts, error) {
    if (error === 'unauthorized' || error === 'quota' || error === 'not_configured') return 60 * 60 * 1000;
    return Math.min(15 * 60 * 1000, 15000 * Math.pow(2, Math.min(attempts, 6)));
  }

  async function postPayload(url, payload) {
    let response;
    try {
      response = await fetch(url, {
        method: 'POST',
        redirect: 'follow',
        credentials: 'omit',
        cache: 'no-store',
        referrerPolicy: 'no-referrer',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(payload)
      });
    } catch (error) {
      const err = new Error('network');
      err.code = 'network';
      throw err;
    }
    const text = await response.text();
    const cleaned = String(text || '').replace(/^\)\]\}'\n?/, '').trim();
    if (!cleaned || cleaned.charAt(0) === '<') {
      const err = new Error('bad_response');
      err.code = 'bad_response';
      throw err;
    }
    let data;
    try {
      data = JSON.parse(cleaned);
    } catch (error) {
      const err = new Error('bad_response');
      err.code = 'bad_response';
      throw err;
    }
    if (!data || typeof data !== 'object') {
      const err = new Error('bad_response');
      err.code = 'bad_response';
      throw err;
    }
    return data;
  }

  async function upsertOutbox(record) {
    const items = await allOutbox();
    const existing = items.find((item) => item.recordId === record.id);
    const item = {
      submissionId: existing ? existing.submissionId : uuid(),
      recordId: record.id,
      created: existing ? existing.created : new Date().toISOString(),
      attempts: existing ? existing.attempts || 0 : 0,
      lastError: '',
      nextAttemptAt: 0,
      record: snapshotRecord(record)
    };
    await putOutbox(item);
    return item;
  }

  async function markRecordSubmitted(recordId, submissionId) {
    const record = await getInspection(recordId);
    if (!record) return;
    record.lastSubmit = { at: new Date().toISOString(), submissionId: submissionId, ok: true };
    await putInspection(record);
  }

  function flushOutbox(opts) {
    const run = flushChain.then(() => flushOutboxNow(opts));
    flushChain = run.then(() => {}, () => {});
    return run;
  }

  async function flushOutboxNow(opts) {
    const manual = !!(opts && opts.manual);
    try {
      const items = await allOutbox();
      renderQueue(items);
      if (!items.length) {
        if (manual) setStatus('ok', 'Không còn phiếu nào trong hàng đợi. / The queue is empty.');
        return;
      }
      const endpoint = currentEndpoint();
      if (!endpoint.ready) {
        setStatus(endpoint.reason === 'blocked' ? 'bad' : 'wait', MESSAGES[endpoint.reason]);
        return;
      }
      if (!navigator.onLine && !manual) {
        setStatus('wait', MESSAGES.network);
        return;
      }
      const resolved = resolveCode();
      if (resolved.error) {
        setStatus('bad', MESSAGES[resolved.error]);
        $('accessCode').focus();
        return;
      }
      let sent = 0;
      let duplicates = 0;
      let lastBad = '';
      for (const item of items) {
        if (!manual && item.attempts >= 8) continue;
        if (!manual && item.nextAttemptAt && Date.now() < item.nextAttemptAt) continue;
        if (byteSize(buildPayload(item.record, item.submissionId, resolved.code)) > maxPayloadBytes()) {
          await deleteOutbox(item.submissionId);
          lastBad = 'too_large';
          continue;
        }
        try {
          const result = await postPayload(endpoint.url, buildPayload(item.record, item.submissionId, resolved.code));
          if (result && result.ok) {
            await deleteOutbox(item.submissionId);
            await markRecordSubmitted(item.recordId, item.submissionId);
            sent += 1;
            if (result.duplicate) duplicates += 1;
          } else {
            const error = (result && result.error) || 'server_error';
            if (error === 'invalid' || error === 'too_large') {
              await deleteOutbox(item.submissionId);
            } else {
              item.attempts = (item.attempts || 0) + 1;
              item.lastError = error;
              item.nextAttemptAt = Date.now() + backoffMs(item.attempts, error);
              await putOutbox(item);
              if (error === 'unauthorized') {
                lastBad = error;
                break;
              }
            }
            lastBad = error;
          }
        } catch (error) {
          const code = error && error.code ? error.code : 'network';
          item.attempts = (item.attempts || 0) + 1;
          item.lastError = code;
          item.nextAttemptAt = Date.now() + backoffMs(item.attempts, code);
          await putOutbox(item);
          lastBad = code;
        }
      }
      await renderSaved();
      const left = await allOutbox();
      renderQueue(left);
      if (sent && !left.length && duplicates === sent) {
        setStatus('ok', 'Phiếu này đã được gửi trước đó. / This inspection was already sent.');
      } else if (sent && !left.length) {
        setStatus('ok', 'Đã gửi phiếu về ANDUOR. / Sent to ANDUOR.');
      } else if (sent && left.length) {
        setStatus('wait', 'Đã gửi ' + sent + ' phiếu. Còn ' + left.length + ' phiếu trong hàng đợi. / Sent ' + sent + '. ' + left.length + ' still queued.');
      } else if (lastBad) {
        const severe = lastBad === 'unauthorized' || lastBad === 'invalid' || lastBad === 'too_large';
        setStatus(severe ? 'bad' : 'wait', MESSAGES[lastBad] || MESSAGES.server_error);
      }
    } catch (error) {
      setStatus('wait', MESSAGES.network);
    }
  }

  async function submitCurrent() {
    if (submitting) return;
    submitting = true;
    $('btnSubmit').disabled = true;
    try {
      const missing = otherMissing();
      if (missing.length) {
        setStatus('bad', MESSAGES.other);
        const input = missing[0].closest('.field').querySelector('.other-input');
        if (input) input.focus();
        return;
      }
      const record = await saveInspection({ quiet: true });
      const resolved = resolveCode();
      if (resolved.error) {
        setStatus('bad', MESSAGES[resolved.error]);
        $('accessCode').focus();
        return;
      }
      const prepared = await prepareSnapshot(record);
      if (!prepared) {
        setStatus('bad', MESSAGES.too_large);
        return;
      }
      photos.splice(0, photos.length, ...prepared.photos);
      renderPhotos();
      prepared.signatures = record.signatures;
      await putInspection(Object.assign({}, record, { photos: prepared.photos }));
      await upsertOutbox(prepared);
      await flushOutbox({ manual: true });
    } catch (error) {
      if (!error || error.name !== 'QuotaExceededError') setStatus('wait', MESSAGES.network);
    } finally {
      submitting = false;
      $('btnSubmit').disabled = false;
    }
  }

  function saveCode() {
    const value = $('accessCode').value.trim();
    if (value.length < 10) {
      setStatus('bad', MESSAGES.short);
      return;
    }
    localStorage.setItem(CODE_KEY, value);
    setCodeHint();
    setStatus('ok', MESSAGES.savedCode);
  }

  function toggleCode() {
    const input = $('accessCode');
    const show = input.type === 'password';
    input.type = show ? 'text' : 'password';
    $('btnToggleCode').childNodes[0].nodeValue = show ? 'Ẩn mã' : 'Hiện mã';
    $('btnToggleCode').querySelector('.en').textContent = show ? 'Hide code' : 'Show code';
  }

  function bind() {
    $('photoInput').addEventListener('change', async (event) => {
      const files = Array.from(event.target.files || []);
      event.target.value = '';
      const max = maxPhotos();
      let skipped = false;
      for (const file of files) {
        if (photos.length >= max) {
          skipped = true;
          break;
        }
        try {
          const data = await compressFile(file);
          if (!data || data.indexOf('data:image/jpeg') !== 0) throw new Error('image');
          let category = $('photoCategory').value;
          if (category === '__other__') {
            category = ($('photoOther').value || '').trim();
            if (!category) {
              alert('Khi chọn Khác / Other cho loại ảnh, hãy nhập tên loại.\nWhen the photo category is Other, type the category name.');
              break;
            }
          }
          photos.push({ category: category, data: data });
        } catch (error) {
          alert('Không đọc được ảnh này. Hãy chọn ảnh JPEG hoặc PNG.\nThis image could not be read. Choose a JPEG or PNG photo.');
        }
      }
      if (skipped) alert('Tối đa ' + max + ' ảnh mỗi phiếu.\nMaximum ' + max + ' photos per inspection.');
      renderPhotos();
    });
    $('btnSave').addEventListener('click', () => saveInspection());
    $('btnPdf').addEventListener('click', () => makePDF());
    $('btnNew').addEventListener('click', () => newInspection());
    $('btnSubmit').addEventListener('click', () => submitCurrent());
    $('btnRetry').addEventListener('click', () => flushOutbox({ manual: true }));
    $('btnSaveCode').addEventListener('click', saveCode);
    $('btnToggleCode').addEventListener('click', toggleCode);
    $('tabCto').addEventListener('click', () => showMenu('cto'));
    $('tabSales').addEventListener('click', () => showMenu('sales'));
    wireOtherSelects();
    $('btnClearInspector').addEventListener('click', () => sigApi.sigInspector.clear());
    $('btnClearCustomer').addEventListener('click', () => sigApi.sigCustomer.clear());
    window.addEventListener('online', () => flushOutbox({ manual: false }));
    setInterval(() => {
      if (navigator.onLine) flushOutbox({ manual: false });
    }, 30000);
  }

  function registerWorker() {
    const hostOk = location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1';
    if (!hostOk || !('serviceWorker' in navigator)) return;
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }

  async function main() {
    buildChecklist();
    setupSig('sigInspector');
    setupSig('sigCustomer');
    bind();
    progress();
    try {
      await migrateLocalStorage();
    } catch (error) {
      /* Legacy localStorage migration is best-effort. */
    }
    await renderSaved();
    setToday();
    const stored = getAccessCode();
    if (stored) $('accessCode').value = stored;
    setCodeHint();
    registerWorker();
    if (location.protocol === 'file:') {
      setStatus('wait', MESSAGES.file);
      return;
    }
    const endpoint = currentEndpoint();
    if (!endpoint.ready) setStatus(endpoint.reason === 'blocked' ? 'bad' : 'wait', MESSAGES[endpoint.reason]);
    await flushOutbox({ manual: false });
  }

  main().catch(() => {
    setStatus('bad', 'Không mở được bộ nhớ trên máy này.\nCould not open storage on this phone.');
  });
})();
