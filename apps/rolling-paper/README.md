# 롤링페이퍼

Next.js App Router 기반의 롤링페이퍼 앱입니다. 처음 실행할 때는 저장소 루트에서 `pnpm setup`(Windows는 `pnpm setup:windows`)으로 `local-core.depromeet.com`과 로컬 HTTPS 인증서를 설정합니다.

```sh
pnpm --filter rolling-paper... install --frozen-lockfile
pnpm dev:rp
```

[https://local-core.depromeet.com:3011](https://local-core.depromeet.com:3011)에서 확인합니다.

```sh
pnpm --filter rolling-paper lint
pnpm --filter rolling-paper format
pnpm --filter rolling-paper check-types
pnpm --filter rolling-paper build
```
