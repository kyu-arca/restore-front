export const ledgerMockByBusinessId = {
  "BIZ-001": {
    "ledgerEntries": [
      {
        "id": "LED-001",
        "date": "2026-06-12",
        "sales": 1845000,
        "expense": 786000,
        "memo": "금요일 프로모션 운영",
        "source": "POS 파일 업로드"
      },
      {
        "id": "LED-002",
        "date": "2026-06-11",
        "sales": 1620000,
        "expense": 690000,
        "memo": "평일 프로모션",
        "source": "직접 입력"
      },
      {
        "id": "LED-003",
        "date": "2026-06-10",
        "sales": 1380000,
        "expense": 744000,
        "memo": "원재료 입고",
        "source": "배달앱 파일"
      }
    ]
  },
  "BIZ-002": {
    "ledgerEntries": [
      {
        "id": "LED-BK-001",
        "date": "2026-06-12",
        "sales": 912000,
        "expense": 438000,
        "memo": "식빵·소금빵 판매",
        "source": "POS 파일 업로드"
      },
      {
        "id": "LED-BK-002",
        "date": "2026-06-11",
        "sales": 836000,
        "expense": 392000,
        "memo": "오전 빵류 판매",
        "source": "포장주문 정산"
      },
      {
        "id": "LED-BK-003",
        "date": "2026-06-10",
        "sales": 724000,
        "expense": 366000,
        "memo": "온라인주문 및 원재료 매입",
        "source": "온라인주문 파일"
      }
    ]
  },
  "BIZ-003": {
    "ledgerEntries": [
      {
        "id": "LED-FL-001",
        "date": "2026-06-12",
        "sales": 964000,
        "expense": 421000,
        "memo": "꽃다발·화분 판매",
        "source": "직접 입력"
      },
      {
        "id": "LED-FL-002",
        "date": "2026-06-11",
        "sales": 1180000,
        "expense": 610000,
        "memo": "행사 주문 납품",
        "source": "직접 입력"
      }
    ]
  },
  "BIZ-004": {
    "ledgerEntries": [
      {
        "id": "LED-SL-001",
        "date": "2026-06-12",
        "sales": 486000,
        "expense": 194000,
        "memo": "시술 예약 매출",
        "source": "예약 장부"
      },
      {
        "id": "LED-SL-002",
        "date": "2026-06-11",
        "sales": 552000,
        "expense": 238000,
        "memo": "염색 재료 입고",
        "source": "직접 입력"
      }
    ]
  }
};

export function formatKoreanCurrency(value) {
  const amount = Math.round(Number(value) || 0);
  if (amount >= 100000000) {
    const billions = Math.floor(amount / 100000000);
    const remainder = Math.round((amount % 100000000) / 10000);
    return remainder ? `${billions}억 ${remainder.toLocaleString()}만원` : `${billions}억원`;
  }
  if (amount >= 10000) return `${Math.round(amount / 10000).toLocaleString()}만원`;
  return `${amount.toLocaleString()}원`;
}

export function signedPercent(value) {
  const rounded = Math.round(value * 10) / 10;
  return `${rounded > 0 ? "+" : ""}${rounded}%`;
}

export function signedPoint(value) {
  const rounded = Math.round(value * 10) / 10;
  return `${rounded > 0 ? "+" : ""}${rounded}%p`;
}

export function comparisonStatus(value, neutralThreshold = 2) {
  if (Math.abs(value) < neutralThreshold) return "neutral";
  return value > 0 ? "good" : "warning";
}

