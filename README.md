# ANDUOR – Khảo sát hiện trường điện mặt trời

Ứng dụng web song ngữ (Việt / Anh) để đội khảo sát điền phiếu tại công trình trên điện thoại Android. Trang tĩnh được phục vụ tại [https://anduor.cloud](https://anduor.cloud). Phiếu gửi thẳng vào hộp thư **ANDUOR.Energy@gmail.com** bằng Google Apps Script chạy trong chính tài khoản đó.

Không dùng Formspree, Getform, EmailJS, Netlify Forms hay bất kỳ dịch vụ biểu mẫu bên thứ ba nào. GitHub Pages chỉ phát các tệp HTML/CSS/JS. Nội dung phiếu không gửi về GitHub.

Hướng dẫn ngắn cho nhân viên khảo sát: [HUONG_DAN.txt](HUONG_DAN.txt).

Trang có hai phiếu, chuyển bằng thanh menu trên cùng. **Kỹ thuật (bản CTO)** giữ 100 hạng mục kỹ thuật. **Khảo sát Sales (bản mới)** có 46 hạng mục thực địa (trước khi đi, tại hiện trường, kết thúc; mục bắt buộc được đánh dấu). Hai phiếu dùng chung ô thông tin, ảnh (tối đa 12), chữ ký, PDF và cách gửi. Mỗi ô chọn kết thúc bằng Khác / Other; chọn Khác thì phải nhập chữ, và chữ đó được gửi đi thay cho chữ Other. Lắp mặt đất nằm ở Hình thức lắp, không còn trong Loại hệ thống. Phiếu gửi đi ghi rõ bản CTO hay bản Sales.

## Nguyên tắc bảo mật

- Kho mã này là **công khai** (GitHub Pages gói miễn phí). Không commit mật khẩu Gmail, mã đội, dữ liệu khách, hay bất kỳ bí mật nào.
- Mã đội chỉ nằm ở hai nơi: **Script properties** của Apps Script (tài khoản ANDUOR.Energy@gmail.com) và bộ nhớ điện thoại của nhân viên sau khi họ tự nhập.
- Trình duyệt chỉ được phép kết nối tới `script.google.com` và `script.googleusercontent.com` (thẻ Content-Security-Policy). `app.js` từ chối mọi URL không đúng dạng `https://script.google.com/macros/s/.../exec`.
- Ảnh được nén trên máy (cạnh dài tối đa khoảng 1600px, JPEG) trước khi gửi.
- Trang có `noindex` và `robots.txt` chặn lập chỉ mục. Vẫn phải biết đúng địa chỉ mới mở được; đây không phải là mật khẩu.
- Địa chỉ web app Apps Script sẽ thành công khai khi ghi vào `config.js` và đẩy lên GitHub. Ai có địa chỉ đó vẫn **không** gửi được phiếu nếu không có mã đội. Hãy dùng mã dài, ngẫu nhiên.

## Cấu trúc

| Tệp | Việc |
| --- | --- |
| `index.html`, `style.css`, `app.js`, `config.js` | Trang phiếu, lưu trên máy, nén ảnh, gửi và hàng đợi |
| `manifest.webmanifest`, `sw.js`, `icons/` | Cài lên màn hình chính, mở lại khi không có mạng |
| `CNAME`, `robots.txt` | Tên miền `anduor.cloud`, không cho máy tìm kiếm thu thập |
| `apps-script/Code.gs`, `apps-script/appsscript.json` | Nhận phiếu, kiểm tra mã, gửi email, tùy chọn lưu Drive |
| `.github/workflows/pages.yml` | Đăng trang tĩnh lên GitHub Pages khi đẩy vào nhánh `main` |

## Việc chủ tài khoản phải làm

Ba phần đều làm tay: triển khai Apps Script, bật GitHub Pages, trỏ DNS. Máy không làm hộ được vì cần đăng nhập Gmail của ANDUOR và quyền quản trị tên miền.

### 1. Triển khai Apps Script

1. Mở trình duyệt ẩn danh và đăng nhập **đúng** tài khoản `ANDUOR.Energy@gmail.com`. Nếu tạo script bằng tài khoản khác, thư sẽ gửi từ tài khoản đó và tệp Drive (nếu bật) cũng nằm ở tài khoản đó.
2. Vào [https://script.google.com](https://script.google.com) → **New project**. Đặt tên `ANDUOR Survey Mailer`.
3. Xóa nội dung `Code.gs` mặc định, dán toàn bộ tệp [`apps-script/Code.gs`](apps-script/Code.gs) trong kho này.
4. Bấm bánh răng **Project settings**. Chọn **Show "appsscript.json" manifest file in editor**. Mở tệp `appsscript.json`, thay bằng nội dung [`apps-script/appsscript.json`](apps-script/appsscript.json). Múi giờ là `Asia/Ho_Chi_Minh`, runtime là V8. Đừng chuyển về runtime cũ (Rhino).
5. Cùng trang Project settings, mục **Script properties** → **Add script property**:
   - Property: `ACCESS_CODE`
   - Value: một chuỗi ngẫu nhiên **ít nhất 10 ký tự**, nên từ 20 ký tự trở lên. Tạo trên máy của bạn, không ghi vào git:

     ```bash
     python3 -c "import secrets; print(secrets.token_urlsafe(24))"
     ```

   - Không thêm mã này vào `config.js`, README, issue, hay commit.
6. (Không bắt buộc) Lưu thêm một bản vào Drive của cùng tài khoản:
   - Tạo một thư mục trong Drive, mở thư mục, lấy id trên thanh địa chỉ (đoạn sau `/folders/`).
   - Thêm script property `DRIVE_FOLDER_ID` = id đó.
   - Hoặc đặt giá trị `AUTO` để lần gửi đầu tiên script tự tạo thư mục `ANDUOR Khảo sát hiện trường`.
   - Bỏ trống property này nếu chỉ cần email.
7. **Deploy** → **New deployment** → bánh răng → chọn **Web app**.
   - Description: `ANDUOR survey`
   - Execute as: **Me** (`ANDUOR.Energy@gmail.com`)
   - Who has access: **Anyone** (bất kỳ ai, kể cả không đăng nhập Google). Không chọn "Anyone with a Google account" — điện thoại khảo sát sẽ bị chặn ở màn hình đăng nhập và trình duyệt không gửi được phiếu.
8. **Deploy**. Khi Google hỏi quyền, chấp nhận gửi email (và Drive nếu có). Quyền này là của chính hộp thư ANDUOR, không phải của một dịch vụ bên ngoài.
9. Copy URL kết thúc bằng `/exec`. Mở URL đó trong cửa sổ ẩn danh (chưa đăng nhập). Phải thấy JSON dạng `{"ok":true,"service":"anduor-survey","version":1}`. Nếu ra trang đăng nhập Google, hãy sửa deployment thành **Anyone** rồi triển khai lại.
10. Dán URL vào `appsScriptUrl` trong [`config.js`](config.js), thay đúng chỗ `REPLACE_ME`. URL hợp lệ trông như `https://script.google.com/macros/s/AKfycb.../exec` và **không** có dấu `?`.
11. Kiểm tra `git diff` trước khi commit: diff chỉ được chứa URL `/exec`, không chứa mã đội, mật khẩu, hay phiếu khách. Commit và đẩy lên nhánh `main` (sau khi hợp nhất pull request).

Khi sửa `Code.gs` sau này: **Deploy** → **Manage deployments** → bút chì → **Version: New version** → **Deploy**. Giữ nguyên URL `/exec` cũ để khỏi phải sửa `config.js`. Đổi `ACCESS_CODE` trong Script properties thì **có hiệu lực ngay**, không cần deploy lại. Hãy báo mã mới cho đội khảo sát bằng kênh riêng. Mã cũ ngừng nhận phiếu ngay.

Mỗi phiếu đã nhận được ghi nhớ trong 6 giờ theo `submissionId`. Bấm gửi lại trong khoảng đó không tạo thêm một email trùng.

### 2. Bật GitHub Pages

Kho: `SalesHearS/anduor-survey`.

1. Hợp nhất pull request vào nhánh `main`. Workflow [`.github/workflows/pages.yml`](.github/workflows/pages.yml) chỉ chạy trên `main`.
2. Trên GitHub: **Settings** → **Pages** → **Build and deployment** → Source: **GitHub Actions**.
3. Mở tab **Actions**. Nếu workflow "Deploy GitHub Pages" chưa chạy, bấm **Run workflow**.
4. Khi xong, trang dự án có tại `https://saleshears.github.io/anduor-survey/` (chữ thường). Đây chỉ là địa chỉ tạm trước khi trỏ tên miền.
5. Vẫn ở **Settings** → **Pages**, ô **Custom domain** nhập `anduor.cloud` → **Save**.
6. Đánh dấu **Enforce HTTPS** khi GitHub báo chứng chỉ đã được cấp. Nếu bật quá sớm và trang lỗi, tắt Enforce HTTPS, đợi DNS đúng, rồi bật lại.
7. Sau mỗi lần deploy, nhìn lại ô Custom domain. Nếu bị trống, nhập lại `anduor.cloud`. Tệp `CNAME` trong artifact cũng ghi `anduor.cloud` để giữ tên miền.

Nên xác minh tên miền trong phần Pages (Verify) nếu GitHub hiện hướng dẫn. Giá trị bản ghi TXT do GitHub cấp riêng cho tài khoản — lấy đúng chuỗi trên màn hình đó, không tự đặt.

Cách dự phòng nếu không dùng Actions: **Settings** → **Pages** → Source: **Deploy from a branch** → nhánh `main`, thư mục `/ (root)`. Tệp `CNAME` ở thư mục gốc sẽ gắn `anduor.cloud`. Cách này cũng đăng luôn mã Apps Script lên trang web (vẫn không có mã đội). Chỉ chọn một cách, Actions hoặc nhánh, không bật cả hai.

### 3. DNS tại nhà đăng ký tên miền

Làm bước này **sau** khi đã ghi `anduor.cloud` trong Settings → Pages, để tránh người khác chiếm tên miền trên GitHub Pages.

Xóa bản ghi A/AAAA/CNAME cũ của `@` và `www` (trang đỗ, parking, hoặc bản ghi mặc định của nhà đăng ký). Không thêm bản ghi ký tự đại diện `*.anduor.cloud`.

Bản ghi đỉnh tên miền `anduor.cloud` (host thường là `@` hoặc để trống):

| Loại | Host | Giá trị |
| --- | --- | --- |
| A | `@` | `185.199.108.153` |
| A | `@` | `185.199.109.153` |
| A | `@` | `185.199.110.153` |
| A | `@` | `185.199.111.153` |
| AAAA | `@` | `2606:50c0:8000::153` |
| AAAA | `@` | `2606:50c0:8001::153` |
| AAAA | `@` | `2606:50c0:8002::153` |
| AAAA | `@` | `2606:50c0:8003::153` |

Bản ghi `www`:

| Loại | Host | Giá trị |
| --- | --- | --- |
| CNAME | `www` | `saleshears.github.io` |

`saleshears.github.io` viết thường, **không** kèm tên kho `anduor-survey`. Một số nhà đăng ký tự thêm dấu chấm cuối (`saleshears.github.io.`). Để họ thêm, không gõ `https://`.

GitHub sẽ chuyển `www.anduor.cloud` về `anduor.cloud` khi cả hai bản ghi trên đã đúng và tên miền đã được khai trong Pages. Chứng chỉ HTTPS có thể mất một lúc sau khi DNS lan truyền. Kiểm tra:

```bash
dig anduor.cloud +short A
dig anduor.cloud +short AAAA
dig www.anduor.cloud +short CNAME
```

Bốn địa chỉ A, bốn địa chỉ AAAA, và CNAME `www` trỏ tới `saleshears.github.io` là đủ. Bản ghi A hoặc AAAA thừa (không thuộc bảng trên) làm GitHub không cấp chứng chỉ.

### 4. Đưa điện thoại khảo sát vào sử dụng

Xem [HUONG_DAN.txt](HUONG_DAN.txt). Tóm tắt:

1. Chrome trên Android mở `https://anduor.cloud` khi có mạng.
2. Menu (ba chấm) → **Cài đặt ứng dụng** hoặc **Thêm vào màn hình chính**.
3. Mở biểu tượng ANDUOR. Nhập mã đội, bấm **Lưu mã trên máy**.
4. Điền phiếu, ảnh, chữ ký. **Lưu** giữ trên máy. **Gửi về ANDUOR** khi có mạng.
5. Mất mạng: phiếu vào hàng đợi, tự gửi khi có mạng lại, hoặc bấm **Thử gửi lại**.
6. **Báo cáo PDF** vẫn mở hộp thoại in của Android để lưu PDF.
7. Không xóa dữ liệu trang của Chrome khi còn phiếu chưa gửi. Gỡ biểu tượng màn hình chính không xóa dữ liệu; xóa dữ liệu trang thì mất phiếu chưa gửi và phải nhập lại mã đội.

Lần đầu phải có mạng để tải trang và service worker. Sau đó mở được phiếu khi không có mạng.

## Giới hạn

- **Gmail / MailApp (tài khoản @gmail.com):** tổng dung lượng tệp đính kèm khoảng **25 MB mỗi thư** (sau khi mã hóa MIME). Script từ chối nếu phần ảnh đã giải mã vượt **12 MB**, để còn chỗ cho phần mã hóa. Thân thư chữ (không tính ảnh) giới hạn khoảng **200 KB** với tài khoản Gmail thường; ảnh không nhét vào thân thư.
- **Hạn mức gửi:** tài khoản Gmail thường khoảng **100 người nhận mỗi ngày** qua MailApp. Mỗi phiếu là một thư tới một địa chỉ, nên khoảng 100 phiếu/ngày. Vượt mức, máy trả lỗi `quota` và điện thoại giữ phiếu để gửi sau.
- **Ảnh trên máy:** tối đa **12** ảnh, cạnh dài khoảng **1600 px**, JPEG. Chữ ký là JPEG nền trắng. JSON gửi đi được giữ dưới khoảng **7,5 MB**.
- **Apps Script:** một lần chạy tối đa khoảng 6 phút. Khóa `LockService` xếp các lần gửi nối tiếp nhau. `CacheService` giới hạn tốc độ: **30** yêu cầu / 10 phút cho cả script, **8** yêu cầu / 10 phút cho mỗi điện thoại. Đây là chặn sơ bộ, không thay cho mã đội dài.
- **Trùng phiếu:** cùng `submissionId` trong **6 giờ** thì script trả thành công mà không gửi thêm thư.
- **Drive:** chỉ khi đặt `DRIVE_FOLDER_ID`. Lỗi Drive không làm mất email đã gửi; phản hồi có `drive: "failed"`. Tệp `survey.json` không chứa mã đội và không nhúng lại base64 của ảnh (ảnh là tệp riêng) để khỏi đội dung lượng thư.
- **Hàng đợi trên máy:** nếu hết 8 lần thử tự động, phiếu vẫn nằm trên máy; nhân viên bấm **Thử gửi lại**. Sai mã đội thì không xóa phiếu khỏi hàng đợi.
- Script properties và URL triển khai **không** nằm trong git ở lần giao mã này (`config.js` còn `REPLACE_ME`).

## Xem trên máy và chạy kiểm tra

```bash
python3 -m http.server 8080
```

Mở `http://127.0.0.1:8080/`. Nút gửi sẽ báo chưa cấu hình URL cho đến khi `config.js` có địa chỉ `/exec` thật. Thêm `?mock=1` chỉ có tác dụng trên `localhost` / `127.0.0.1` và không được dùng trên anduor.cloud.

```bash
npm install
npm test
```

`npm test` cần Google Chrome. Bộ thử mở trang, lưu phiếu, nén ảnh, ký, gửi sai mã, xếp hàng khi mất mạng, rồi gửi đúng vào một bộ giả lập cùng hợp đồng JSON với Apps Script. Mã trong tệp kiểm tra không phải mã đội thật.

## Khi gặp lỗi

| Hiện tượng | Cách xử lý |
| --- | --- |
| Mở URL `/exec` ra trang đăng nhập Google | Deployment phải là Who has access: **Anyone**, Execute as: **Me**. Tạo version mới. |
| Điện thoại báo sai mã đội | Kiểm tra `ACCESS_CODE` (đủ dài, không thừa dấu cách). Nhân viên bấm Lưu mã rồi Thử gửi lại. |
| Điện thoại báo máy chủ chưa đặt mã | Property `ACCESS_CODE` thiếu hoặc ngắn hơn 10 ký tự. |
| Bấm gửi nhưng không có thư | Xem **Executions** trong Apps Script. Kiểm tra thư rác. Kiểm tra hạn mức 100 thư/ngày. |
| Sửa code mà điện thoại vẫn chạy bản cũ | Service worker lấy bản mạng trước, rồi mới dùng bản lưu. Kéo để tải lại, hoặc đợi vài phút (GitHub Pages có thể giữ tệp khoảng 10 phút). |
| HTTPS tên miền không lên | DNS chỉ được có đúng bốn A và bốn AAAA ở bảng trên, `www` là CNAME tới `saleshears.github.io`, và Custom domain trong Pages là `anduor.cloud`. |
