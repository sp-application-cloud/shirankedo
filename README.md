# 知らんけど

「何をするゲームなのか分からないゲーム」。
お金を稼いでも、図鑑を埋めても、何もしなくてもいい。たまに何か起きる。知らんけど。

1つのリポジトリ・1つのコードから、**PWA（ブラウザ版）・Android アプリ・iPhone アプリ** の3つを GitHub Actions で作ります。

- 開発の基本指示書：[`docs/MASTER_PROMPT.md`](docs/MASTER_PROMPT.md)
- 仕様との差異・仮決め（要確認）：[`SPEC_NOTES.md`](SPEC_NOTES.md)

## 出力されるもの

| 出力先 | ワークフロー | いつ動く | できるもの |
|---|---|---|---|
| PWA（ブラウザ版） | `deploy-pwa.yml` | main に push | GitHub Pages で公開：`https://<ユーザー名>.github.io/<リポジトリ名>/` |
| Android | `build-android.yml` | main に push／タグ | AAB（Google Play 用）と APK（実機確認用） |
| iPhone | `build-ios.yml` | 手動実行／タグ | シミュレーター用アプリ（いつも）、IPA（署名の登録後）、TestFlight へのアップロード（API キーの登録後） |

できたファイルは、Actions の実行結果ページの下にある **Artifacts** からダウンロードできます（30日間）。`v1.0.0` のようなタグを push すると、Releases ページにも AAB・APK・IPA が添付されます。

## GitHub での初回設定

1. GitHub で新しいリポジトリを作り（例：`shirankedo`）、このフォルダの中身をアップロードします。
   - GitHub の画面から上げる場合は `.git` フォルダは上げられません（上げなくても動きます）。`.github` フォルダは必ず入れてください（Windows で見えないときは「表示 → 隠しファイル」）。
   - 履歴ごと上げる場合は、GitHub Desktop の **File → Add local repository** → **Publish repository**。
2. **Settings → Pages → Source** を「**GitHub Actions**」にします（PWA の公開に必要）。
   - 無料プランでは、リポジトリが **公開（Public）** のときだけ GitHub Pages を使えます。Source の欄が出ないときは、Settings → General の一番下の「Change repository visibility」で公開にするか、GitHub Pro にしてください。
   - 最初の「Deploy PWA」は Pages の設定前に動いて失敗することがあります。その場合は Actions 画面から **Re-run all jobs** を押してください。
3. **Actions** タブで「Deploy PWA」と「Build Android (AAB / APK)」が動いていることを確認します。iPhone 版は **Actions → Build iOS → Run workflow** で動かします。

## v1.0 でできること

| 画面 | 内容 |
|---|---|
| タイトル | はじめから／つづきから（セーブがあるときだけ）／設定。データがあるときの「はじめから」は上書き確認 |
| プレイヤー作成 | 名前（12文字まで・空欄不可・見えない文字は除去） |
| ホーム | 名前・所持金・レベル・経験値・今日の知らんけど（1日1回変わる）。人生・探索・ショップは「準備中」 |
| 遊ぶ → 運試し | 100円で1回。結果は先に決まり、演出のあとに表示。確率表あり。広告で無料チケット（開発中のみ仮の広告） |
| 遊ぶ → ぶらぶらする | ランダムイベント（選択肢あり／なし、条件付き、1日10回まで） |
| 持ち物 | アイコン・名前・所持数・説明。使う／売る |
| 図鑑 | イベント図鑑・アイテム図鑑。未発見は「？？？？？」、初発見は NEW! |
| 設定 | BGM・SE・バイブレーション・通知の ON/OFF（保存される）。開発中はデバッグ機能も表示 |

セーブは自動（一時データ＋バックアップ＋破損チェック付き）。くわしくは `SPEC_NOTES.md` の「実装メモ」。

## 開発環境

| 項目 | 内容 |
|---|---|
| 作り方 | Expo SDK 58（React Native 0.88）／TypeScript |
| 必要なもの（パソコン） | Node.js 22 以上 |
| GitHub Actions | PWA・Android は Ubuntu（Node.js 22／JDK 17）、iPhone は macOS（最新の Xcode） |
| Android | minSdk 24／targetSdk 36（Expo SDK 58 の標準） |
| iPhone | 対応 iOS は Expo SDK 58 の標準。iPhone 用の画面のみ（iPad は拡大表示） |

## パソコンで動かしてみる

```bash
npm install            # 初回だけ
npx expo start         # 起動
```

- **スマホで試す**：スマホに「Expo Go」アプリを入れ、表示された QR コードを読み取ります（パソコンとスマホは同じ Wi-Fi に）。
- **ブラウザで試す**：起動後に `w` キーを押します。
- **テスト**：`npm test`（ゲームの計算・セーブなど 52 件）、`npm run typecheck`（型チェック）

## PWA（ブラウザ版）

`main` に push するたびに、型チェック → テスト → ビルド → GitHub Pages への公開 が自動で行われます（約3〜5分、`deploy-pwa.yml`）。

- 公開先：`https://<ユーザー名>.github.io/<リポジトリ名>/`
- 公開先のパスはワークフローが自動で設定します（`app.config.js` の `EXPO_BASE_URL`）。

**スマホのホーム画面に追加する**
- Android（Chrome）：メニュー（︙）→「ホーム画面に追加」または「アプリをインストール」
- iPhone（Safari）：共有ボタン →「ホーム画面に追加」

一度開けば、電波がなくても起動できます（Service Worker：`public/sw.js`）。

**手元で PWA をビルドして確認する**
```bash
npm run build:pwa                  # dist/ に書き出し
npx serve dist                     # http://localhost:3000 で確認（serve は初回に自動で入ります）
```

**データの保存について**
- セーブデータはそのブラウザの中に保存されます。ブラウザの「サイトデータを削除」をすると消えます。
- iPhone の Safari では、ホーム画面に追加せずに7日以上開かないと、データが消されることがあります。
- スマホアプリ版（Android・iPhone）とはデータを共有しません。

## Android 版（AAB / APK）

`main` ブランチに push すると、GitHub が自動で AAB と APK を作ります（約15〜25分）。
手動で動かすときは **Actions → Build Android (AAB / APK) → Run workflow**。

1. 終わったら、実行結果のページ下部 **Artifacts** からダウンロードします（zip に入っています。保存期間30日）。
   - `shirankedo-aab-…`：**Google Play Console にアップロードする AAB**
   - `shirankedo-apk-…`：**スマホに直接入れて試す APK**
2. APK はスマホに送って（Google ドライブ・メール添付など）タップするとインストールできます。初回は「この提供元のアプリを許可」を求められます。
3. `v1.0.0` のようなタグを push すると、Releases ページにも AAB と APK が添付されます（iPhone 版も同じ Release に IPA を添付します）。
   ```bash
   git tag v1.0.0 && git push origin v1.0.0
   ```

ファイル名の最後が `-debug` のものはテスト用の鍵で署名されています（APK は試せますが、AAB は Google Play に出せません）。
次の「署名鍵の登録」をすると `-upload` になり、Google Play に出せる AAB になります。

- アプリID（パッケージ名）：`app.shirankedo`（Google Play に一度出すと変更できません）
- 通し番号（versionCode）：Actions の実行番号が自動で入ります。番号を飛ばしたいときは、リポジトリの **Settings → Secrets and variables → Actions → Variables** に `VERSION_CODE_OFFSET`（例：`100`）を追加します。
- 表示バージョン（versionName）：`app.json` の `version`（今は `1.0.0`）

### Android の署名鍵の登録（Google Play に出す前に1回だけ）

Google Play には「アップロード鍵」で署名した AAB を出します。鍵はパソコンで作り、GitHub の Secrets に登録します。

**1. 鍵を作る**（Android Studio を入れていれば `keytool` が使えます）

```bash
keytool -genkeypair -v -keystore upload-keystore.jks -alias upload -keyalg RSA -keysize 2048 -validity 10000 -dname "CN=shirankedo"
```

- Windows で `keytool` が見つからないときは、`"C:\Program Files\Android\Android Studio\jbr\bin\keytool.exe"` を使います。
- パスワードを2回聞かれます。**鍵ファイルとパスワードは絶対に失くさないでください**（失くすとアプリを更新できなくなります。Google Play Console で鍵の再設定はできますが手間がかかります）。
- `-dname "CN=shirankedo"` は、署名に入る名前です。会社名や個人名を入れたくない場合はこのままにしてください。
- 鍵ファイル（`.jks`）は Git に入れないでください（`.gitignore` で除外済み）。

**2. 鍵を文字に変換してコピーする**

- Mac：`base64 -i upload-keystore.jks | pbcopy`
- Windows（PowerShell）：`[Convert]::ToBase64String([IO.File]::ReadAllBytes("upload-keystore.jks")) | Set-Clipboard`

**3. GitHub に登録する**：リポジトリの **Settings → Secrets and variables → Actions → New repository secret**

| 名前 | 中身 |
|---|---|
| `ANDROID_KEYSTORE_BASE64` | 2でコピーした文字 |
| `ANDROID_KEYSTORE_PASSWORD` | 1で決めたパスワード |
| `ANDROID_KEY_ALIAS` | `upload` |
| `ANDROID_KEY_PASSWORD` | 1で決めたパスワード（同じなら省略可） |

登録後に **Run workflow** すると、`-upload` の AAB ができます。

### Google Play への公開の流れ（概要）

1. Google Play Console でアプリを作成（アプリ名「知らんけど」）
2. 「Play アプリ署名」を有効のまま、`-upload` の AAB を「内部テスト」にアップロード
3. ストアの掲載情報・コンテンツのレーティング・データセーフティ・プライバシーポリシー（URL が必要）を入力
4. 内部テスト → クローズドテスト → 製品版の順に公開

※ 広告を入れる場合は、AdMob の登録と `src/ads/adManager.ts` の差し替え、データセーフティの「広告」申告が必要です。

## iPhone 版

**Actions → Build iOS → Run workflow** で実行します（`v1.0.0` のようなタグを push したときも動きます）。Mac がなくても、GitHub の macOS でビルドします。

- **署名なしでも**、シミュレーター用のアプリ（`shirankedo-ios-simulator-…`）が毎回できます。ビルドが通るかの確認用で、Mac の Xcode のシミュレーターで動かせます。
- **実機・TestFlight** で使うには、下の「iPhone 版の署名」を登録します。登録すると IPA（`shirankedo-ipa-…`）ができ、API キーも登録すると TestFlight へ自動でアップロードします。
- アプリ ID は `app.shirankedo`、ホーム画面の名前は「知らんけど」です。ビルド番号は Actions の実行番号が自動で入ります（番号を飛ばしたいときは Variables に `IOS_BUILD_NUMBER_OFFSET`）。
- 手早く試すだけなら、iPhone に Expo Go を入れて `npx expo start` の QR コードを読み取る方法もあります。

push のたびに動かさないのは、非公開リポジトリでは macOS の実行時間が Linux の10倍として数えられるためです（GitHub の無料枠を早く使い切らないように）。

### iPhone 版の署名（実機・TestFlight で使うとき）

実機で動かしたり App Store に出したりするには、**Apple Developer Program（有料）** への登録が必要です。Mac がなくても、次の手順で準備できます。

1. 秘密鍵と証明書署名要求（CSR）を作ります（Windows は Git Bash などで `openssl` を使います）。

   ```bash
   openssl genrsa -out ios-dist.key 2048
   openssl req -new -key ios-dist.key -out ios-dist.csr -subj "/CN=shirankedo"
   ```

   `/CN=shirankedo` は証明書に入る名前です。会社名や個人名を入れたくない場合はこのままにしてください。

2. [Apple Developer](https://developer.apple.com/account/) の **Certificates** で「Apple Distribution」証明書を作り、`ios-dist.csr` をアップロードして、できた `distribution.cer` をダウンロードします。
3. 証明書を `.p12` にまとめます（パスワードを決めて入力します）。

   ```bash
   openssl x509 -inform DER -in distribution.cer -out distribution.pem
   openssl pkcs12 -export -legacy -inkey ios-dist.key -in distribution.pem -out ios-dist.p12
   ```

4. **Identifiers** で App ID `app.shirankedo` を登録し、**Profiles** で「App Store Connect」用のプロビジョニングプロファイルを作ってダウンロードします（`.mobileprovision`）。
5. `.p12` と `.mobileprovision` を、Android の手順2と同じ方法で base64 の文字にし、Secrets に登録します。

   | 名前 | 中身 |
   |---|---|
   | `IOS_CERTIFICATE_P12_BASE64` | `.p12` を base64 にしたもの |
   | `IOS_CERTIFICATE_PASSWORD` | `.p12` のパスワード |
   | `IOS_PROVISIONING_PROFILE_BASE64` | `.mobileprovision` を base64 にしたもの |
   | `IOS_TEAM_ID` | チーム ID（Apple Developer の Membership に表示される10文字） |

6. （任意）TestFlight へ自動でアップロードするには、[App Store Connect](https://appstoreconnect.apple.com/) でアプリを登録し、**ユーザとアクセス → 統合 → App Store Connect API** でキーを作って、次も登録します。

   | 名前 | 中身 |
   |---|---|
   | `APPSTORE_API_KEY_ID` | キー ID |
   | `APPSTORE_API_ISSUER_ID` | 発行者 ID |
   | `APPSTORE_API_KEY_P8_BASE64` | ダウンロードした `.p8` を base64 にしたもの |

7. **Actions → Build iOS → Run workflow** で実行します。

登録した端末だけに配る（Ad Hoc）場合は、Ad Hoc 用のプロファイルを登録し、**Variables** に `IOS_EXPORT_METHOD` = `release-testing` を登録します。

鍵ファイル（`.key`・`.p12`・`.p8`・`.mobileprovision`）は Git に入れないでください（`.gitignore` で除外済み）。

## ディレクトリ構成

```
src/
  App.tsx                 画面の一覧とアプリの土台
  config/gameConfig.ts    バランス調整用の設定値（初期所持金・料金・必要経験値など）
  data/                   イベント・アイテム・運試しの確率・今日のメッセージ（データだけ）
  core/                   GameManager（状態・自動セーブ・連打防止）、SaveManager、乱数、ログ、報酬処理
  player/                 プレイヤーデータ・名前チェック・レベル
  currency/               お金の増減（必ずここを通す）
  events/                 ランダムイベント（選択・条件・結果・図鑑登録）
  items/                  アイテム・持ち物・使う／売る
  collection/             図鑑
  minigames/              ミニゲーム（運試し）と「遊ぶ」の一覧
  ads/                    広告（AdManager）
  settings/               設定・振動
  ui/                     画面（screens）と部品（components）、画面切り替え、色
public/                   PWA 用のファイル（manifest・Service Worker・アイコン・HTML のひな形）
plugins/                  Android のリリース署名の設定
scripts/                  PWA の書き出し（build-pwa.js）・iPhone の署名設定（ios-signing.js）
.github/workflows/        自動ビルド（deploy-pwa.yml・build-android.yml・build-ios.yml）
__tests__/                 自動テスト（Jest）
assets/                   アイコン・起動画面
docs/MASTER_PROMPT.md     開発の基本指示書
SPEC_NOTES.md             仕様との差異・仮決め
```

**よくある追加のしかた**
- イベントを増やす：`src/data/events.ts` に1件足す（条件・選択肢・結果もデータで書ける）
- アイテムを増やす：`src/data/items.ts` に1件足す
- 確率を変える：`src/data/luckTable.ts` の `weight` を変える（確率表の画面も自動で変わる）
- ミニゲームを増やす：画面を作り、`src/minigames/minigameRegistry.ts` に登録

## 開発ルール

- `docs/MASTER_PROMPT.md` に従います。仕様を変えるときは、理由と案を出して承認をもらってから（`SPEC_NOTES.md` に記録）。
- 小さな単位で作り、コミットを分けます（例：`feat: add shop`、`fix: prevent duplicate reward`）。
- お金は `currencyManager` を通す。ゲームの計算は画面から分けて、テストを書く。
- 作業の最後に `npm run typecheck` と `npm test` を通す。

## まだ確認できていないこと

- AAB / APK（Gradle）と iPhone（Xcode）の最後のビルド工程は、開発に使った環境では動かせないため、まだ一度も実行していません。Android・iPhone 用プロジェクトの自動生成（アプリ ID・通し番号・署名設定・権限）までは確認済みです。GitHub での初回実行でエラーが出たら、ログを共有してください。
- 署名付きの IPA と TestFlight へのアップロードは、Apple の証明書がないため試せていません。
- 実機（Android / iPhone）での動作確認はまだです。
