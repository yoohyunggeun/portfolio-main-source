"use client";
export default function GlobalError() {
  return <html lang="ko"><body style={{ fontFamily: "system-ui", margin: 0, background: "#111821", color: "#ecf0f7" }}>
    <main style={{ maxWidth: 760, margin: "48px auto", padding: 24, lineHeight: 1.7, wordBreak: "keep-all" }}>
      <h1 tabIndex={-1} ref={node => { node?.focus(); }}>화면을 불러오지 못했습니다</h1>
      <p>잠시 후 읽기 화면을 다시 불러오거나 홈으로 이동해 주세요. 제출한 작업의 완료 여부는 먼저 확인해 주세요.</p>
      <button type="button" style={{ minHeight: 44, padding: "8px 16px", marginRight: 16 }} onClick={() => window.location.reload()}>읽기 화면 다시 불러오기</button>
      <a href="/" style={{ color: "#8ce8d0", display: "inline-flex", minHeight: 44, alignItems: "center" }}>홈으로 이동</a>
    </main>
  </body></html>;
}
