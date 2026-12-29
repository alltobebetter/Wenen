<p align="center">
  <img src="public/icons/icon.svg" alt="Wenen 로고" width="88">
</p>

<h1 align="center">紙上 Wenen</h1>

<p align="center">
  <em>물이 다한 곳에 앉아 구름이 일어나는 것을 바라네.</em><br>
  방해 없는 글쓰기 앱 ― 따뜻한 종이 한 장, 혼자 쓰는 글. 그 외엔 없습니다, 도구 모음도 없습니다.
</p>

<p align="center">
  <strong>다른 언어로 읽기:</strong>
  <a href="README.md">English</a> |
  <a href="README.zh-CN.md">简体中文</a> |
  <a href="README.zh-TW.md">繁體中文</a> |
  <a href="README.ja.md">日本語</a> |
  <a href="README.ko.md">한국어</a>
</p>

<p align="center">
  <strong>라이브 데모:</strong> <a href="https://wenen.onnx.click">wenen.onnx.click</a>
</p>

<p align="center">
  <img src="docs/screenshot-ko.png" alt="쓰기 페이지" width="720">
</p>

<p align="center">
  <img src="docs/screenshot-dark.png" alt="어두운 종이" width="720"><br>
  <em>야간 종이 ― 따뜻한 암갈색이라 밤에도 눈에 편합니다.</em>
</p>

<p align="center">
  <img src="docs/screenshot-settings.png" alt="모양 설정" width="720"><br>
  <em>설정은 오른쪽 아래 조용한 버튼 뒤에 숨어 있어 필요할 때만 열립니다.</em>
</p>

<p align="center">
  <img src="docs/screenshot-tools.png" alt="텍스트 도구" width="720"><br>
  <em>텍스트 도구 ― 찾기, 정규식 바꾸기, 글자만 건드리는 정리 기능.</em>
</p>

## 기능

- **조용한 종이 한 장뿐** ― 따뜻한 종이 위에 제목과 일반 텍스트 단락. 도구 모음 없음, 리치 텍스트 없음, 이미지 없음. 붙여넣기와 드롭도 일반 텍스트만 유지됩니다.
- **로컬 자동 저장** ― 입력이 멈추면 브라우저에 자동 저장(포커스를 잃을 때·백그라운드·닫을 때도 즉시 저장), 다중 탭 덮어쓰기는 버전으로 보호됩니다. 수동 스냅샷은 최대 5개까지 저장하고 복원·삭제할 수 있습니다.
- **쓰기 편하게** ― 전역 글꼴(Noto Serif SC / LXGW WenKai, 라틴 문자는 Newsreader), 글자 크기 16–26, 밝은/어두운/시스템 추종 종이, 집중 시 흐림(현재 단락만 선명하게), 타자기 스크롤, 선택적 글자 수 목표(오른쪽 아래에 표시, 선택 중에는 선택 범위 글자 수). 쓰기 페인에는 전체 화면 모드도 있어 브라우저 UI를 숨기고 이 페이지만 표시합니다.
- **움직이는 커스텀 캐럿** ― 제목과 본문이 하나의 커럿을 공유합니다(부드럽게/빠릿하게/계속 켜짐 3단계). VS Code처럼 "빠르게 도착해 부드럽게 안착"하고, 멈춘 뒤에야 깜빡이며, IME 조합 중에도 따라갑니다. 시스템의 모션 줄이기 설정 시에는 기본 커서로 돌아갑니다.
- **텍스트 도구** ― 찾기(겹쳐 표시 하이라이트, 닫아도 하단 찾기 바가 남음), 정규식 바꾸기(`$1`/`$2` 그룹 지원), 빈 줄 제거, 단락 앞 공백 제거.
- **파일** ― `.txt` / `.md` 내보내기, `.txt` / `.md` 가져오기(페이지에 파일을 드롭해도 됨), 인쇄는 항상 흰 바탕에 진한 글자.
- **다섯 개 언어 인터페이스** ― 简体中文 / English / 繁體中文 / 日本語 / 한국어, 기본값은 브라우저 언어를 따라갑니다.
- **커스텀 오버레이 스크롤바** ― 레이아웃 폭을 차지하지 않고 콘텐츠 위에 떠 있으며 드래그할 수 있고, 멈추면 사라집니다.
- **오프라인 동작** ― 설치 가능한 PWA 셸(네트워크 우선 캐시). 돌아오면 캐럿과 스크롤 위치가 복원됩니다.

## 요구 사항

- Node.js 18 이상(작은 로컬 정적 서버 전용)
- 최신 브라우저(Chrome, Edge, Firefox, Safari)

의존성 없음. 빌드 단계 없음.

## 빠른 시작

```bash
git clone git@github.com:alltobebetter/Wenen.git
cd Wenen
npm start
```

그런 다음 <http://localhost:5173>을 엽니다. 개발 중에는 `npm run dev`를 쓰면 변경에 따라 서버가 자동으로 재시작됩니다.

## 사용법

- 그냥 쓰기 시작하면 됩니다 ― 저장은 자동이라 저장 버튼을 찾을 필요가 없습니다.
- 하단의 조용한 바에는 글자 수(목표 진행률, 선택 중에는 선택 범위 글자 수), 저장 상태, 그리고 **설정**이 표시됩니다. 설정을 열면 모양/쓰기/도구/파일/정보의 두 칼럼 패널이 나타납니다.
- 제목을 쓰고 Enter를 누르면 커서가 본문 시작 부분으로 이동합니다.

### 단축키

| 키 | 동작 |
|---|---|
| `Ctrl/Cmd + S` | 지금 저장 |
| `Ctrl/Cmd + ]` | 전각 들여쓰기 삽입(Tab 자체는 포커스 이동용) |
| `Shift + Enter` | 단락 안 줄 바꿈 |
| 제목에서 `Enter` | 본문 시작 부분으로 이동 |
| `↑` / `↓` 또는 `Enter` / `Shift + Enter` | 찾기 이전/다음 일치 항목 |

## 설정

| 변수 | 기본값 | 설명 |
|---|---|---|
| `PORT` | `5173` | 로컬 서버 포트 |

그 외의 모든 것 ― 문서, 설정, 스냅샷, 스크롤 위치 ― 은 이 브라우저의 `localStorage`에 들어 있습니다. 사이트 데이터를 지우면 모두 사라집니다.

## 프로젝트 구조

```
server.js               의존성 없는 정적 파일 서버
public/
  index.html            페이지와 설정 패널
  app.js                편집기, 캐럿, 도구, 저장소, 스크롤바
  i18n.js               다섯 개 언어 사전과 로케일 보조
  style.css             종이 테마, 모션, 인쇄 스타일
  sw.js                 오프라인 셸 캐시(네트워크 우선)
  manifest.webmanifest  PWA 매니페스트
  icons/icon.svg        앱 아이콘(둥근 삼각형 윤곽)
  sponsor/              WeChat / Alipay QR 코드(정보 페인)
docs/screenshot*.png    스크린샷(en / zh-CN / zh-TW / ja / ko, 다크·설정·도구 포함)
docs/promo/             홍보용 스크린샷과 게시글 초안
```

## 개인정보

당신의 글은 이 기기를 떠나지 않습니다: 계정 없음, 동기화 없음, 분석 없음. 네트워크 요청은 페이지 자체와, 첫 사용 시 Google Fonts에서 유니코드 범위로 지연 로드되는 중국어 글꼴 일부뿐입니다(라틴 글꼴은 자체 호스팅).

## 기여

이슈와 풀 리퀘스트를 환영합니다. 프로젝트의 무의존성과 조용한 철학을 유지해 주세요 ― 도구 모음이 필요한 기능은 아마 다른 곳에 어울립니다.

<p align="center"><strong>LINUX DO:</strong> <a href="https://linux.do/">linux.do</a></p>
