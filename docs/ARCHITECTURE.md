# アーキテクチャ

## 基盤

React・TypeScript strict・Vite・pnpm、React Router、TanStack Query、Zod、Firebase Auth、shadcn/ui・Radix UI・Tailwind、Recharts、Sonner、OpenAPI/Orval、Vitest・MSW・Playwright。正確な依存とバージョンは[`package.json`](../package.json)。ライブラリは実利用が必要になった時に追加する。

## コード構造

依存は`app → pages → features → shared`。

- `app`: provider・router・layout・global style。`pages`: route画面とfeatureの合成。
- `features`: 業務UI・状態・API利用・model。feature間で直接importせず、pageで値を受け渡す。外部公開は`index.ts`。
- `shared`: 特定featureの業務知識を持たないAPI基盤・汎用UI・設定・hook・utility。共通化は複数の実利用を確認してから。
- `test`: 複数テストで共有するsetup・MSW serverのみ。

ファイル責務とサイズは[コード規約](CODING_CONVENTIONS.md)。

## 状態の所有者

| 状態                   | 所有者                                    |
| ---------------------- | ----------------------------------------- |
| APIデータ              | TanStack Query                            |
| ユーザー・認証確定     | Firebase/AuthProvider                     |
| URLで再現する条件      | React Router Search Params                |
| コンポーネント内の表示 | React local state                         |
| デフォルト支払方法     | ユーザー単位のlocalStorage（API同期なし） |
| 入力先デフォルト       | ユーザー設定API                           |
| 検証済み環境設定       | `shared/config/environment`               |

APIを正本とし、永続キャッシュは成功レスポンスの初期表示・障害時フォールバックだけに使う。クエリの鮮度期間（`staleTime`）の既定値は1時間。永続データだけを復元した場合はmount時にAPIから取得する。

- 個人取引一覧はv1 APIから取得する。月・共有条件ごとの永続キャッシュを仮表示し、全ページ取得成功後に表示・クエリキャッシュ・永続キャッシュを更新する。取得失敗時は永続データを表示し続ける。家族取引・分析は永続化せず、household ID付きquery keyとAbortSignalを使い、退出後のqueryを除去する。
- ユーザー設定・家族一覧・家族設定参照（メンバー/支払方法/サブカテゴリ）は入力先の即時表示用に復元する。取得済みのクエリは共通の鮮度期間（1時間）を使い、有効なクエリキャッシュがある間は画面再訪問・ウィンドウへの復帰で再取得しない。家族操作成功時に永続キャッシュを破棄し、一覧から消えた家族の参照も削除する。再取得で入力中の登録先を変えない。
- 貯金メモは本人別のquery keyで専用画面を開くたびに取得し、永続化しない。変更後は本人の貯金一覧のみ再取得する。
- ホーム・個人分析・取引詳細・予算・定期取引は`usePersistedApiQuery`で復元。クエリキャッシュを優先し、ない場合は永続データを仮表示してAPIから取得する。成功した取得結果だけを保存し、取得失敗時は永続データを維持する。query用永続キャッシュは最大24件でアクセスの古い順に破棄する。
- カテゴリ・支払方法・支払種別・取引候補はフォーム・設定・絞り込み・CSVで同じ取得処理を使う。サブカテゴリ付きカテゴリ・支払方法・支払種別・取引候補は専用参照キャッシュ（24件制限とは別）を復元し、API取得成功後に上書きする。予算・定期取引・支払方法・カテゴリの変更時は対応する永続キャッシュを破棄して再取得する。
- ユーザーデータ・デフォルト支払方法は保存版/形式を検証し、ユーザー変更・ログアウト時に破棄する。支払方法が取得一覧から消えた場合も既定値を解除する。
- 外観はAPIが正本、localStorageはフォールバック。認証接続とユーザー単位のprovider再生成は`app/providers/appearance-provider`。
- カテゴリ分析の月/週/日タブはlocal state。日別レスポンスから月・月曜始まりの週を再集計し、タブ変更ではAPI追加取得・URL変更をしない。旧URLの`group`は初期選択だけに使う。

新しい状態管理手段は機能実装時に責務を決める。

## 認証

`onIdTokenChanged`を正本とし、保護routeは認証確定を待つ。Google popupを使い、Emulator時はモックpopupになる。tokenは手動永続化せず、API呼び出し時にSDKから取得する。ログアウト時はQuery cacheを破棄。未認証の戻り先は安全なアプリ内pathだけ許可する。

## API境界

- [`contracts/openapi.yaml`](../contracts/openapi.yaml)からOrvalで`shared/api/generated/`へ生成し、直接編集しない。
- `shared/api/http-client`がURL・Bearer token・body解析を担当し、HTTP失敗は`ApiError`へ正規化する。
- API呼び出し・DTO変換はpage/汎用UIへ書かず、ID・金額・日付など意味が変わる境界だけ明示的に変換する。
- Mutationの影響query keyは機能側で管理する。取引登録/編集/削除/CSV後は`features/transactions/api/invalidate-transaction-queries`で一覧・ホーム・分析の全期間と候補を無効化し、query用永続キャッシュを破棄する。編集詳細は再取得、削除詳細は除去。CSVはpageのcallbackで接続し、無関係な設定queryは無効化しない。
- 個人取引の新規登録では家族詳細・メンバー・家族支払方法・家族サブカテゴリを無効化しない。共有中の取引の変更を反映するため、編集・削除・CSV後は家族参照情報も無効化する。入力候補は登録後その場で再取得せず、次にフォームで使用する際に取得する。
- 取引変更・共有・共有解除ではユーザー設定と家族一覧を再取得しない。家族操作でこれらが変わる場合だけ`useHouseholdAction`の`householdList`・`userSettings`で明示する。家族の記録・参照情報は家族一覧と分けて無効化する。

サーバー・DB・認可・移行・運用はGo APIの責務。

## UIとカラー

semantic color tokenを使い、生のHEX/RGB/HSL/色名は`app/styles/tokens.css`だけに置く。page・feature・shared・SVG・inline styleへの直書きを避け、不足tokenはlight/dark両方に定義する。検出は`scripts/check-semantic-colors.mjs`。

UI部品は原則としてshadcn/uiを使う。`shared/components/ui/`と共通の組み合わせを置く`shared/components/`を先に確認し、未導入の部品は`components.json`に従って追加する。日付選択は日本語の`Calendar`を使い、入力欄から開く場合は`Popover`と`Button`を組み合わせる。`Input type="date"`もブラウザ標準のカレンダーになるため使わない。

実装前とレビュー時に、ラベル、入力欄、ボタン、選択・確認操作を含め、対応する部品を使っているか確認する。shadcn/uiで要件を満たせない場合は理由を明記する。

確認はshadcnの`AlertDialog`に統一し、ブラウザ標準の`alert`・`confirm`・`prompt`は使わない。非同期処理の途中で確認する場合は`useConfirmation`を使い、取り消し時は後続の保存・削除を実行しない。背景タップでの取り消しは`dismissOnOverlayClick`を有効にした場合に限る。[UI方針](PRODUCT.md#ui方針)も参照する。

## テスト

- 対象はドメインロジック・変換・入力検証・API・永続化・認証結合など、UIを介さない契約。
- UI表示・レイアウト・style・ユーザー操作のテストは追加しない。React Testing Libraryのコンポーネントテストや画面遷移目的のPlaywrightも含む。既存UIテスト・導入済みライブラリを追加の根拠にしない。
- Playwrightはブラウザ固有の認証/API結合だけに使う。
- テストは対象の近くに置き、日付計算などは固定入力と期待値で契約を確認する。レビューでは成功だけでなく検証対象も確認する。

実行範囲とコマンドは[開発ガイドの検証手順](DEVELOPMENT.md#検証)を参照する。
