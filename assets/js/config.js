/* ===================================================================
   쇼핑 DNA 테스트 — 사이트 설정
   배포할 때 이 파일만 고치면 됩니다. (외부 라이브러리 0개, 서버 0원)
   =================================================================== */
window.SITE_CONFIG = {
  // 브랜드/서비스 이름 (화면·결과 카드 하단에 표시)
  brand: '스피드구매대행',
  testTitle: '2026 내 쇼핑 DNA 테스트',
  // 배포 주소(GitHub Pages). 결과 카드·공유 문구에 그대로 쓰입니다.
  // 비워 두면 접속 중인 주소(location)를 자동으로 씁니다.
  siteUrl: 'https://injung2612-collab.github.io/shopping-dna-test/',

  /* --- 수익화 슬롯 ------------------------------------------------ */
  // 스피드구매대행 자체 사이트 (견적 / 공구)
  quoteUrl: 'https://yphv6b.futureinfra.app/?tab=photo&utm_source=shopping_dna',
  gonguUrl: 'https://yphv6b.futureinfra.app/?utm_source=shopping_dna',
  // 링크프라이스 등 제휴 링크 — 실제 승인 링크가 나오면 켜세요.
  affiliate: {
    enabled: false,
    title: '오늘의 제휴 추천',
    desc: '제휴 링크가 연결되면 이 자리에 상품 추천이 들어갑니다.',
    url: '#' // ← 링크프라이스 딥링크로 교체
  },
  // 광고 슬롯 표시 여부. AdSense 코드를 넣은 뒤 false로 바꾸면 빈 박스가 사라집니다.
  showAdPlaceholder: false,
  adSlotLabel: '광고 영역',
  adSlotNote: 'Google AdSense / 카카오 애드핏 코드를 이 자리에 넣으세요',

  // 결과 카드 이미지 크기 (1080×1350 = 인스타·스레드 4:5 최적)
  card: { width: 1080, height: 1350 }
};
