export const shellgame = {
  slug: "shellgame", title: "ShellGame", tech: "JavaScript · CSS",
  language: "javascript",
  summary: "공이 든 컵을 기억하고, 교환을 따라가며 레벨에 도전하는 게임",
  capture: { width: 528, height: 451 },
  topic: "비동기",
  technologies: [
    { name: "배열과 컵 ID", usage: "자리 배열만 교환하고 공이 든 컵 ID는 유지합니다. 같은 자리 쌍을 연속 선택하지 않아 첫 두 교환에서 세 컵이 모두 움직입니다." },
    { name: "React useEffect · 이동 완료", usage: "공개, 덮기, 교환, 선택을 단계로 관리합니다. 실제 이동 완료 뒤에 다음 교환을 시작하며, 중지·화면 변경·이탈 시 진행 중인 작업을 취소합니다." },
    { name: "requestAnimationFrame · transform", usage: "하나의 진행값으로 좌우·앞뒤 곡선 이동을 함께 계산합니다. 모션 줄이기에서는 위치만 갱신하고 교환 사이의 인지 시간을 둡니다." },
    { name: "localStorage", usage: "최근 기록과 정답 횟수를 브라우저에 저장하고 새로고침 후 복원합니다." },
  ],
  features: ["공이 든 컵을 먼저 공개한 뒤 세 컵을 차례로 교환", "정답이면 다음 레벨로 자동 진행, 오답이면 공 공개 후 재시작", "레벨별 교환 횟수·속도 조절과 최근 플레이 기록 저장"],
  architecture: "컵 ID와 DOM을 유지한 채 위치를 바꾸고, 실제 이동 완료를 기다려 다음 단계로 진행합니다. 공은 처음 들어간 컵에 그대로 남습니다.",
  troubleshooting: "마지막 교환이 끝나면 컵 선택을 활성화합니다. 판 중지·화면 크기 변경·이탈 시 이동과 대기 작업을 정리하며, 판을 중지해도 기존 플레이 기록은 유지합니다.",
  sourceExamples: [
    { title: "컵 순서와 정답 기록", file: "src/features/demos/frontend/shellgame/game.js", excerpt: null, usage: "위치 배열을 교환해도 공이 든 컵 ID는 유지합니다." },
    { title: "이동 완료와 취소", file: "src/features/demos/frontend/shellgame/animation.ts", excerpt: null, usage: "하나의 진행값으로 두 축을 이동하고 완료 또는 취소를 반환합니다." },
  ],
  checks: "시작 후 공이 들어간 컵을 따라가세요. 정답이면 다음 레벨로 넘어가고 오답이면 레벨 1부터 다시 시작할 수 있습니다.",
};
