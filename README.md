# yak-ssok-fe

복약 알림 Voice AI 에이전트 "약쏙"의 프론트엔드. React 19 + TypeScript + Vite 기반의 반응형 웹앱.

## Stack

- React 19, TypeScript 5
- Vite 6 (dev 서버는 `/api`를 BE로 proxy)
- React Router v7
- Zustand v5 (auth 세션 상태)
- Axios (JWT access/refresh 자동 갱신 인터셉터)
- CSS Modules + CSS 변수 디자인 토큰
- Docker(dev: Vite HMR, prod: nginx static)

## 폴더 구조

```text
src/
├── assets/                  # 정적 자산
├── components/              # 공통 컴포넌트
│   └── ui/                  # 원자 컴포넌트 (Button, Input, Field, Card, Spinner)
├── features/                # 기능 단위
│   ├── auth/                # 회원가입/로그인/리프레시
│   │   ├── api/             # /auth/* 호출
│   │   ├── components/      # LoginForm, SignupForm
│   │   ├── hooks/           # useAuth, useBootstrapAuth
│   │   └── types.ts
│   └── dashboard/           # 대시보드(복약 알림 placeholder)
│       ├── api/
│       └── components/      # ReminderHero, ProfileCard
├── hooks/                   # 전역 훅 (useMediaQuery)
├── lib/                     # axios 인스턴스, 토큰 저장소, 환경, 포맷 유틸
├── pages/                   # 라우트 진입점
├── stores/                  # zustand 스토어 (authStore)
├── styles/                  # global, reset, tokens
└── types/                   # 전역 타입
```

## 빠른 시작 (로컬 Node)

```bash
cp .env.example .env
npm install
npm run dev
```

기본적으로 `http://localhost:3000`에서 실행되며, `/api/*` 요청은
[vite.config.ts](vite.config.ts)의 proxy 설정에 따라
`VITE_API_TARGET`(기본 `http://localhost:8000`)로 전달됩니다.
BE를 `../be`에서 먼저 띄워두면 됩니다.

```bash
# ../be
cp .env.example .env
docker compose up --build
```

## 빠른 시작 (Docker, 전체 스택)

루트의 [../docker-compose.yml](../docker-compose.yml)로 FE/BE/Mongo/mongo-express를
한 번에 띄울 수 있습니다. 내부 기본 네트워크를 공유하므로 FE는 BE를
docker DNS 서비스명 `app`으로 호출합니다.

```bash
cd ..
cp be/.env.example be/.env
docker compose --env-file be/.env up --build
```

접속 주소:

- FE: `http://localhost:3000`
- BE Swagger: `http://localhost:8000/docs`
- mongo-express: `http://localhost:8981`

## 빠른 시작 (Docker, FE/BE 별도 스택)

FE/BE 각각의 docker compose를 독립 실행하고, **외부 네트워크 `yaksok`** 을
공유해서 docker DNS의 서비스명 `app`(BE)으로 통신합니다.

처음 한 번:

```bash
docker network create yaksok
cp ../be/.env.example ../be/.env   # BE가 요구하는 .env
cp .env.example .env
```

실행 (순서 무관):

```bash
# BE 스택
cd ../be && docker compose up --build
# BE Swagger    → http://localhost:8000/docs
# mongo-express → http://localhost:8981

# FE 스택 (다른 터미널)
cd ../yak-ssok-fe && docker compose up --build
# Vite (HMR)    → http://localhost:3000
```

동작:

- FE의 Vite dev 서버는 `VITE_API_TARGET=http://app:8000`을 받아
  `/api/*` 요청을 같은 `yaksok` 네트워크의 BE 컨테이너로 proxy 합니다.
- BE의 `app` 서비스는 `default`(mongo 통신) + `yaksok`(FE 노출)
  두 네트워크에 동시에 연결됩니다. mongo/mongo-express는 BE 내부 네트워크
  안에만 있어요.

### 프로덕션 빌드(필요할 때)

[Dockerfile](Dockerfile)은 `dev`와 `prod` 타겟을 모두 가진 단일
멀티스테이지 Dockerfile입니다. 정적 빌드 + nginx 런타임이 필요할 때는
`prod` 타겟으로 직접 빌드합니다:

```bash
docker build --target prod -t yak-ssok-web:prod .
docker run --rm -p 13080:80 --network yaksok yak-ssok-web:prod
# nginx가 /api/*를 http://app:8000으로 프록시 (yaksok 네트워크 필요)
```

## 인증 흐름

- 회원가입: `POST /api/v1/auth/signup` → 자동 로그인
- 로그인: `POST /api/v1/auth/login` → `TokenPair`(access + refresh) 발급
- access token: zustand 메모리(`accessTokenStorage`)에 저장 (새로고침 시 휘발)
- refresh token: `localStorage["yakssok.refreshToken"]`에 저장
- 401 응답 → [src/lib/api/axios.ts](src/lib/api/axios.ts)의 response 인터셉터가
  `POST /auth/refresh`로 새 토큰쌍을 받아 원 요청을 재시도. 동시 요청은
  단일 in-flight refresh promise를 공유합니다.
- refresh 실패 → 세션 종료 이벤트가 zustand 스토어로 전파되어
  `<ProtectedRoute>`가 `/login`으로 리다이렉트.
- 앱 부트스트랩 시 [useBootstrapAuth](src/features/auth/hooks/useBootstrapAuth.ts)가
  저장된 refresh 토큰으로 세션을 복구합니다.

### 보안 노트

- BE가 토큰을 JSON 바디로만 제공하기 때문에 refresh 토큰은 `localStorage`에
  보관합니다 (XSS 노출면 존재). 운영 단계에서는 BE에 httpOnly Secure
  쿠키 발급 옵션을 두는 것을 권장합니다.
- access 토큰은 메모리에만 두어 노출면을 최소화했습니다.

## 환경 변수

| 변수 | 설명 | 기본값 |
|---|---|---|
| `VITE_API_BASE_URL` | 클라이언트가 axios baseURL로 사용 (prefix) | `/api/v1` |
| `VITE_API_TARGET` | Vite dev proxy 대상 BE origin. docker-compose에서는 `http://app:8000`(docker DNS) | `http://localhost:8000` |

## 스크립트

- `npm run dev` — Vite dev 서버 (HMR)
- `npm run build` — 타입체크 + 프로덕션 빌드
- `npm run preview` — 빌드 결과 정적 서빙
- `npm run typecheck` — `tsc -b --noEmit`
