# Farshore

밤바다에서 편지가 든 유리병을 발견하고, 편지 속 풍경으로 도시를 맞히는 익명 편지 게임입니다. 혼자서도 여섯 도시의 우표를 모을 수 있습니다. 실제 편지는 최대 다섯 사람을 거치며 작성자는 답장과 이동 경로를 확인합니다.

## 해커톤 시연 순서

1. 첫 화면에서 바다를 눌러 배를 움직인 뒤 **Sail**을 선택합니다. 데스크톱에서는 방향키와 Enter로 병을 선택할 수도 있습니다.
2. 첫 방문이라면 금색 병에 시부야 편지가 들어 있습니다. 한 번 틀려서 힌트를 확인하고 Tokyo를 선택합니다. 여권에서 새 우표를 확인합니다. 여섯 개를 모으면 배 위에 별 세 개가 나타납니다.
3. **Write**에서 짧은 편지를 띄운 뒤 **My bottles**에서 출발지를 보여 줍니다. 이 단계부터 Amplify 로컬 백엔드가 필요합니다.
4. 시크릿 창 등 별도 브라우저 저장소에서 다른 도시를 선택합니다. 도착 시간이 지나면 왼쪽에 **Live mail** 표시가 나타납니다. 새로고침하거나 최대 20초 기다린 뒤 열어 답장합니다. 다른 편지가 대기 중이면 먼저 도착할 수 있습니다.
5. 원래 창의 **My bottles**에서 편지 경로와 도착한 답장을 확인합니다. **Globe**은 최근 24시간의 공개 도시 간 이동을 보여 줍니다.

연습 편지는 직접 작성한 가상 이야기입니다. 서버에 전송되지 않으며 수령 한도를 쓰지 않습니다. 도시와 우표, 익명 사용자 ID는 브라우저에 저장됩니다. 같은 브라우저의 일반 탭들은 한 사람으로 동작합니다.

## 로컬 실행

Node.js 24와 pnpm을 사용했습니다. 전체 기능은 Docker와 Amplify Gen 3 명령이 설치된 AWS CLI가 필요합니다.

```sh
pnpm install --frozen-lockfile
aws amplifygen3 local run
```

터미널에 표시되는 Next.js 주소를 엽니다. 백엔드 없이 화면과 연습 편지만 확인할 때는 `pnpm dev`를 사용할 수 있습니다. 이 경우 실제 편지와 지구본 데이터 API는 사용할 수 없습니다.

로컬 시연에서 기다리는 시간을 줄이려면 다음 값을 `.env.local`에 둡니다. 기본 이동 시간은 10분에서 3시간입니다.

```dotenv
WAVE_MIN_SEC=3
WAVE_MAX_SEC=6
HOLD_TIMEOUT_SEC=600
LIGHTHOUSE_AFTER_SEC=120
```

## 구조와 제출 전 검토

- `src/components/SeaApp.tsx`에서 화면 전환과 편지 도착 확인을 담당합니다. `voyage/`에는 배 이동, 소리, 우표와 픽셀 그래픽이 있습니다. `src/lib/voyage.ts`에서 연습 편지와 순서를 관리합니다.
- `src/components/tabs/`에서 실제 편지 읽기, 작성, 보관함과 지구본을 다룹니다. `src/app/api/`의 서버 핸들러만 Amplify PostgreSQL에 접근합니다. 기존 DB 마이그레이션을 그대로 사용합니다.
- `src/lib/ai.ts`에서 Bedrock 모델과 리전이 설정되면 편지 검토와 등대지기 답장을 요청합니다. 설정이 없거나 실패하면 정규식 검사와 고정 문구를 사용합니다. 공개 시연 전에 사용할 모델의 호출 권한과 검토 실패 시 동작을 확인하세요.
- 등대지기 답장은 보낸 사람의 `/api/me` 조회 시 생성됩니다. 대기 시간은 기본 48시간입니다. 읽고 있는 동안에는 보류하며 사람의 답장이 이미 있으면 생성하지 않습니다.
- 브라우저 저장소를 지우면 내 편지에 다시 접근할 수 없습니다. 익명 ID별 한도는 새 ID 발급을 막지 않습니다. 공개 배포 전에 요청량 제한과 운영용 `SAILOR_SALT`를 준비하세요. 운영 중 값을 바꾸면 기존 ID와 편지를 연결하지 못합니다.

## 검증

```sh
node --test tests/*.test.mjs
pnpm lint
pnpm exec tsc --noEmit
pnpm build
```

## 게임 그림

배와 병은 `public/sea/boat.svg`, `public/sea/bottle.svg`입니다. 배경 `public/sea/sunset.png`는 내장 ImageGen 도구로 생성했습니다.

<details>
<summary>배경 생성 프롬프트</summary>

Create an original high-end indie game background in evocative, very detailed, crisp handcrafted 16-bit PIXEL ART. Wide landscape 16:9 edge to edge. A tranquil open ocean at magical late sunset. Horizon only 41 percent down from top. LOWER 59% of the canvas is OPEN WATER, uninterrupted, with subtle pixel wavelets and sparse little lines of glint, blue-violet becoming deep midnight indigo towards bottom. Keep the open sea calm and legible for gameplay. On the right edge at x=85%, a very charming small but prominent striped red and ivory lighthouse with a radiant warm golden lantern and adjoining tiny lit cottage, pine trees on rugged dark cliffs, warm ribbons of light reflected down water on right. Smaller dreamy rugged distant islands framing the left horizon and a few delicate seabirds in silhouette. Distant layers recede in dusky lavender haze. Sky above the horizon glows soft pastel apricot fading through coral pink and lilac to deep saturated twilight indigo blue at top, with beautiful layered fluffy pixel cumulus clouds catching pink rimlight on the sides. A slim ivory crescent moon in upper left third, a scattering of tiny sparkling stars. Upper center of sky relatively clear and deep blue for overlaid game title. Charming, soulful, cozy, wistful mood like an exquisite retro pixel art wallpaper. Clearly visible square pixels, intentional clusters of flat colors. No text, no UI, no border, no boats, no people, no bottles, no foreground land.

</details>
