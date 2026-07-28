/**
 * 행정정보 통합관리법 조항 뷰어
 * script.js — 데이터 로드, 카드 렌더링, 검색 필터링, 결과 카운트
 */

const DATA_URL    = '조항데이터.json';
const grid        = document.getElementById('cards-grid');
const searchInput = document.getElementById('search-input');
const clearBtn    = document.getElementById('clear-btn');
const countText   = document.getElementById('count-text');
const resultCount = document.getElementById('result-count');
const emptyState  = document.getElementById('empty-state');

let allArticles = [];   // 전체 데이터 보관

/* ============================================================
   1. JSON 로드 & 초기 렌더링
   ============================================================ */
async function loadData() {
  try {
    const res  = await fetch(DATA_URL);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    allArticles = await res.json();
    renderCards(allArticles, '');
  } catch (err) {
    grid.innerHTML = `<p style="color:#e07;padding:20px">
      데이터를 불러오지 못했습니다: ${err.message}
    </p>`;
    console.error(err);
  }
}

/* ============================================================
   2. 카드 렌더링
   params:
     articles — 표시할 배열
     keyword  — 하이라이트할 검색어 (빈 문자열이면 하이라이트 없음)
   ============================================================ */
function renderCards(articles, keyword) {
  grid.innerHTML = '';

  const isFiltered = keyword.trim().length > 0;

  if (articles.length === 0) {
    emptyState.hidden = false;
    grid.hidden       = true;
  } else {
    emptyState.hidden = true;
    grid.hidden       = false;

    articles.forEach((item, idx) => {
      const card = document.createElement('article');
      card.className = 'law-card' + (isFiltered ? ' matched' : '');
      card.setAttribute('aria-label', `${item.조} ${item.제목}`);
      // stagger animation delay for re-renders
      card.style.animationDelay = `${idx * 0.03}s`;

      const highlightedBody = isFiltered
        ? highlightKeyword(item.본문, keyword)
        : escapeHtml(item.본문);

      card.innerHTML = `
        <div class="card-header">
          <span class="card-jo">${escapeHtml(item.조)}</span>
          <h2 class="card-title">${escapeHtml(item.제목)}</h2>
        </div>
        <div class="card-divider"></div>
        <p class="card-body">${highlightedBody}</p>
      `;

      grid.appendChild(card);
    });
  }

  // 결과 카운트 업데이트
  updateCount(articles.length, allArticles.length, isFiltered);
}

/* ============================================================
   3. 결과 카운트 업데이트
   ============================================================ */
function updateCount(shown, total, isFiltered) {
  if (isFiltered) {
    countText.innerHTML = `검색 결과 <strong>${shown}</strong>건 / 전체 ${total}건`;
    resultCount.classList.add('filtered');
  } else {
    countText.innerHTML = `전체 <strong>${shown}</strong>건`;
    resultCount.classList.remove('filtered');
  }
}

/* ============================================================
   4. 검색 필터링
   ============================================================ */
function filterArticles(keyword) {
  const kw = keyword.trim();
  if (!kw) return allArticles;

  const lower = kw.toLowerCase();
  return allArticles.filter(item =>
    item.본문.toLowerCase().includes(lower)
  );
}

/* ============================================================
   5. 키워드 하이라이트 (XSS 방지 포함)
   ============================================================ */
function highlightKeyword(text, keyword) {
  const escaped = escapeHtml(text);
  if (!keyword.trim()) return escaped;

  const escapedKw = escapeRegex(keyword.trim());
  const regex = new RegExp(`(${escapedKw})`, 'gi');
  return escaped.replace(regex, '<mark class="highlight">$1</mark>');
}

/* ============================================================
   유틸리티
   ============================================================ */
function escapeHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/* ============================================================
   이벤트 바인딩
   ============================================================ */

// 검색 입력
searchInput.addEventListener('input', () => {
  const kw = searchInput.value;

  // 지우기 버튼 표시/숨김
  clearBtn.classList.toggle('visible', kw.length > 0);

  const filtered = filterArticles(kw);
  renderCards(filtered, kw);
});

// 지우기 버튼
clearBtn.addEventListener('click', () => {
  searchInput.value = '';
  clearBtn.classList.remove('visible');
  searchInput.focus();
  renderCards(allArticles, '');
});

// ESC 키로 검색 초기화
searchInput.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    clearBtn.click();
  }
});

/* ============================================================
   초기 실행
   ============================================================ */
loadData();
