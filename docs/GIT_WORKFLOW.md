# Git Workflow

## 基本ルール

- 明示依頼がなければbranch作成・commit・push・PR・tag操作を行わない。
- `main`（リリース済み）と`develop`（次回統合先）へ直接commit/push・force pushしない。変更はPRで取り込む。
- 1 branch/PRは1目的、1 commitは1論理変更。秘密情報・`.env.local`・ログ・build成果物を含めない。

## Branch

通常は`develop`から作業branchを作り、`develop`向けPRにする。名前は`<type>/<english-kebab-case-summary>`。summaryは具体的な小文字英数字とhyphenだけで、曖昧な`update`・`bug`を避ける。

`develop`から新しい作業branchを作る前に、`git fetch origin develop`でリモートを取得し、ローカルの`develop`を`origin/develop`へfast-forwardで同期する。同期後に両者が同じコミットを指すことを確認してから分岐する。ローカル固有のコミットがあれば、その履歴を保って状況を確認する。

type例: `feature`、`fix`、`docs`、`refactor`、`chore`。releaseは`release/v1-2-0`、本番緊急修正は`main`から`hotfix/login-failure`の形式。

## Commit・PR

Conventional Commits形式でtype/scopeは英語、説明は具体的な日本語にする。PRタイトルも同形式。

```text
<type>(<optional-scope>): <具体的な変更内容>
feat(transactions): 取引登録フォームと入力検証を追加
```

typeは`feat`・`fix`・`docs`・`refactor`・`test`・`chore`・`build`・`ci`。scopeは対象領域の補足が必要な場合だけ。「更新」「修正」「作業」だけで終わらせない。

PR本文は日本語で「変更概要」「影響範囲」「実行した確認」「未実行または失敗した確認」（なければ「なし」）を含める。理由や制約も必要に応じて記載する。

[最小限のローカル検証](DEVELOPMENT.md#検証)を選び、結果を記録する。

## PRのマージ

未コミットの変更を対象にマージを依頼された場合は、取り込み先の同期、新しい作業branchの作成、対象差分のコミットとpush、PR作成、条件確認、マージまで進める。

有効なrequired checksをすべて通し、conflictと意図しない差分を解消する。作業branchのコミットを統合先の履歴に残すため、PRはマージコミットで取り込む。GitHubでは「Create a merge commit」を選び、CLIでは `gh pr merge <PR番号> --merge --match-head-commit <確認済みのhead SHA>` を使う。マージ後に作業branchを削除する。

### 開発ブランチへの複数PRのマージ

複数PRを `develop` にマージする依頼では、以下の手順を自動で適用する。依頼には、対象PRの作業ブランチのリベース、競合解消、`--force-with-lease` による更新を含む。

1. 対象PRと取り込み先を確定する。指定順を優先し、順序の指定がなければ前提となるPRを先に取り込み、独立したPRは作成順で進める。
2. 1件目から、毎回 `git fetch origin develop` で取り込み先を取得する。PRの元のhead SHAと差分を確認し、そのPRのコミットを最新の `origin/develop` にリベースする。競合は、取り込み済みの変更とPRの意図を両方保つように解消する。依存関係の競合では、既に取り込んだ更新を保ち、対象の更新を適用してロックファイルを再生成する。
3. リベース後のPR差分を確認して関連する検証を実行する。作業ブランチの更新が必要なら、リベース前に確認したSHAを指定して `git push --force-with-lease=refs/heads/<作業ブランチ>:<元のhead SHA> origin HEAD:refs/heads/<作業ブランチ>` を使う。リモートで別の変更が入っていたら、最新の差分を確認し直す。
4. GitHub上のhead SHA、必須チェック、レビュー条件を確認し、マージ直前に取り込み先を再取得する。リベース後に取り込み先が進んでいたら同じPRを更新し直す。条件を満たしたら上記の方法でマージし、マージコミットの第1親が確認済みの取り込み先、第2親が確認済みのPR headであることを確かめる。最新の `origin/develop` を取得してから次のPRへ進み、分岐と合流がPRごとに1つずつ並ぶ履歴にする。

競合を解消できない場合や、検証・権限などのマージ条件を満たせない場合は、そのPRで止め、残りのPRと理由を報告する。

## Release・Hotfix

versionはSemVer（MAJOR: 非互換、MINOR: 互換機能追加、PATCH: バグ修正）。

- Release: `develop`→release branch→version更新（pnpmがlockfileを変更した場合は含める）→`develop`向けPR→`develop`から`main`へPR→[マージ](#prのマージ)→release commitに`v1.2.0`形式のtag。
- Hotfix: `main`→hotfix branch→修正とPATCH更新→`main`向けPR→[マージ](#prのマージ)とtag→`main`から`develop`へPRで修正・versionを反映する。

通常開発を`main`起点にしない。
