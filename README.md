# Geunyfolio

개발 경험과 개인 프로젝트를 소개하는 포트폴리오 프런트엔드입니다. 프로젝트 탐색, 데이터 구조 설명, 제작 기록과 합성 자료를 사용하는 실습 화면을 포함합니다.

## 개발

Node.js 24 계열을 사용합니다. 의존성은 잠금 파일을 기준으로 설치합니다.

```sh
npm ci
npm run dev
```

```sh
npm run typecheck
npm run build
```

권한이 필요한 화면은 별도의 인증·콘텐츠 서비스와 함께 동작합니다. 보호 자료, 인증 값과 개인 설정은 이 공개 소스에 포함하지 않습니다. 실습에는 실제 회사 자료나 개인정보를 입력하지 마세요.

## 구성

- `src/app`: 페이지와 요청 처리
- `src/components`: 화면 구성 요소
- `src/features/demos`: 개인 실습 기능
- `src/content`: 공개 표시 자료
- `public`: 공개 이미지

외부 라이브러리의 라이선스와 고지는 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)를 참고하세요.

배포용 고지는 [public/third-party-notices.txt](public/third-party-notices.txt)에 보존하며, 사이트에서는 `/third-party-notices.txt` 경로로 제공합니다.
