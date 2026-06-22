import { useMemo, useState } from "react";
import { useNavigate } from "react-router";
import {
  defaultBenefits,
  defaultInquiries,
  defaultNotices,
  ensureSharedContent,
  readStoredList,
  writeStoredList,
} from "./sharedContent";
import "./AdminPage.css";

const memberSeed = [
  { id: "MEM-001", name: "김사장", nickname:"리본사장", email: "kimsajang@restoreai.store", businesses: 2, status: "정상", joinedAt: "2025.01.12" },
  { id: "MEM-002", name: "이사장", nickname:"꽃길대표", email: "lee@restoreai.store", businesses: 1, status: "정상", joinedAt: "2025.02.03" },
  { id: "MEM-003", name: "박대표", nickname:"살롱봄", email: "park@restoreai.store", businesses: 1, status: "휴면", joinedAt: "2025.03.10" },
];

const businessSeed = [
  { id: "BIZ-001", name: "리본카페 연남점", owner: "김사장", category: "카페", status: "운영 중", snsUrl:"https://restoreai.store/" },
  { id: "BIZ-002", name: "리본베이커리 건대점", owner: "김사장", category: "베이커리", status: "운영 중", snsUrl:"https://restoreai.store/" },
  { id: "BIZ-003", name: "서울꽃집", owner: "이사장", category: "화훼업", status: "운영 중", snsUrl:"https://restoreai.store/" },
];


const defaultPromptTemplates = [
  {
    id: "PROMPT-COMMON-001",
    name: "1차 진단 공통",
    group: "공통 프롬프트",
    version: "v1.2",
    targetIndustry: "전체 업종",
    status: "사용 중",
    updatedAt: "2026.06.17",
    owner: "관리자",
    promptType: "1차 진단 공통 프롬프트",
    stage: "1차",
    summary: "사장님 고민을 우선 반영하고 입력된 데이터만 근거로 확인 가능/확인 필요/단정 불가를 구분합니다.",
    diagnosisRule: "사장님 고민 우선 반영, 데이터 근거 기반 진단, 원인 단정 금지, 없는 숫자 생성 금지, 가능성 있는 원인 후보 제시, 실행 후보 3개 제시, AI 추천 1순위 실행 선택",
    relayRule: "업종, 프롬프트 그룹, 사장님 고민, 실행 계획 유형, 가능성 있는 원인 후보, 실행 후보, 시스템 비교 항목, 금지 제안을 2차 전달용 저장 데이터로 남깁니다.",
    planRule: "2차 실행 계획 생성 전 필요한 1차 결과 요약을 안정적으로 전달합니다.",
    outputRule: "종합점수, 한줄평, 데이터로 확인된 현상, 가능성 있는 원인 후보, 실행 후보 3개, 추천 1순위, 비교 항목, 단정 금지 항목 순서로 출력합니다.",
    prohibitedRule: "근거 없는 가격 변경, 할인, 광고비 증액, 운영시간 변경, 인력 조정, 원인 단정, 없는 수치 생성 금지",
    retestRule: "이미 실행한 항목은 다음 재진단에서 반복하지 않도록 실행 이력을 함께 저장합니다.",
    dependencies: "업종 프로필 + 업종별 1차 프롬프트 + 출력 형식 + 금지 규칙",
  },
  {
    id: "PROMPT-COMMON-002",
    name: "2차 실행 계획 공통",
    group: "공통 프롬프트",
    version: "v1.2",
    targetIndustry: "전체 업종",
    status: "사용 중",
    updatedAt: "2026.06.17",
    owner: "관리자",
    promptType: "2차 실행 계획 공통 프롬프트",
    stage: "2차",
    summary: "1차 진단 결과를 기반으로 이번 달 실행 1개와 4주 프로젝트형 실행 계획을 생성합니다.",
    diagnosisRule: "1차 결과에서 추천된 실행 후보와 단정 금지 항목을 그대로 유지합니다.",
    relayRule: "1차→2차 전달 요약 데이터를 입력값으로 사용합니다.",
    planRule: "이번 달 핵심 실행 방향, AI가 고른 실행 가설, 이번 달 실행 1개, 4주 실행 계획, 사장님이 실제로 바꿀 것, 시스템 비교 항목, 재진단 때 반복하지 않을 기준, 아직 단정하면 안 되는 항목을 출력합니다.",
    outputRule: "주차별 목표, 핵심 실행, 결과물, 완료 기준을 한눈에 보이게 작성합니다.",
    prohibitedRule: "할인, 가격 인하, 광고비 증액, 운영시간 변경, 인력 조정 등 데이터 근거 없는 제안 금지",
    retestRule: "4주 실행 후 결과 분석에서 동일 실행을 반복하지 않도록 완료 항목을 저장합니다.",
    dependencies: "1차 결과 요약 + 업종별 2차 프롬프트 + 금지 규칙",
  },
  {
    id: "PROMPT-PROFILE-CAFE",
    name: "카페 업종 프로필",
    group: "업종 프로필",
    version: "v1.2",
    targetIndustry: "카페",
    status: "사용 중",
    updatedAt: "2026.06.17",
    owner: "관리자",
    promptType: "업종 프로필",
    stage: "프로필",
    summary: "카페 화면에서 사용하는 용어와 금지 용어, 주요 데이터, 금지 제안 기준을 정의합니다.",
    diagnosisRule: "사용 용어: 메뉴, 주문 건수, 판매수량, 폐기수량, 포장주문, 배달앱. 금지 용어: 시술, 예약 건수, 수업, 회원권.",
    relayRule: "주요 데이터는 메뉴별 판매수량, 시간대별 주문 건수, 채널별 매출입니다.",
    planRule: "주문 흐름 감소 고민이면 시간대+메뉴 조합 후보를 우선합니다.",
    outputRule: "카페 사장님이 이해하기 쉬운 운영 용어로만 출력합니다.",
    prohibitedRule: "근거 없는 가격 변경, 할인, 광고비 증액, 운영시간 변경 금지",
    retestRule: "이미 반영한 추천 메뉴 구성은 다음 재진단에서 반복 제안하지 않습니다.",
    dependencies: "공통 1차/2차 + 카페 1차 + 카페 2차",
  },
  {
    id: "PROMPT-PROFILE-BAKERY",
    name: "베이커리 업종 프로필",
    group: "업종 프로필",
    version: "v1.2",
    targetIndustry: "베이커리",
    status: "사용 중",
    updatedAt: "2026.06.17",
    owner: "관리자",
    promptType: "업종 프로필",
    stage: "프로필",
    summary: "식빵·소금빵·크루아상 등 메뉴 판매 분포와 주문 쏠림 확인 기준을 정의합니다.",
    diagnosisRule: "특정 메뉴 쏠림을 확인하되 판매 상위 메뉴를 더 밀지 않고 다른 메뉴가 함께 보이도록 후보를 제시합니다.",
    relayRule: "메뉴별 판매수량, 시간대별 주문 건수, 채널별 주문 건수와 매출을 전달합니다.",
    planRule: "식빵 기준 보조 메뉴 함께 보이기, 포장주문·매장 POS·온라인주문 구성 조정을 우선합니다.",
    outputRule: "메뉴 쏠림과 판매 분포를 구분하여 설명합니다.",
    prohibitedRule: "생산량 조정 단정, 할인, 쿠폰, 가격 변경 제안 금지",
    retestRule: "식빵 단독 집중 유도 구성 제안을 반복하지 않습니다.",
    dependencies: "공통 1차/2차 + 베이커리 1차 + 베이커리 2차",
  },
  {
    id: "PROMPT-PROFILE-FLOWER",
    name: "꽃집 업종 프로필",
    group: "업종 프로필",
    version: "v1.1",
    targetIndustry: "꽃집",
    status: "사용 중",
    updatedAt: "2026.06.16",
    owner: "관리자",
    promptType: "업종 프로필",
    stage: "프로필",
    summary: "판매 있음 + 손실 집중 상품, 폐기/손실 사유 기록, 처리 상태를 중심으로 진단합니다.",
    diagnosisRule: "화분A, 센터피스 등 손실 집중 상품을 확인하고 시듦, 파손, 보관 문제를 직접 원인으로 단정하지 않습니다.",
    relayRule: "판매수량, 입고수량, 폐기수량, 손실수량, 발생일, 처리 상태, 사유 기록 상태를 전달합니다.",
    planRule: "폐기/손실 사유와 처리 상태 입력 기준 통일을 우선합니다.",
    outputRule: "손실 사유가 미확인인 경우 단정하지 않고 기록 기준 정리부터 안내합니다.",
    prohibitedRule: "근거 없는 재고 처분, 발주량 조정 단정, 상품 사진 문제와 폐기 직접 연결 금지",
    retestRule: "사유 미확인 상태 방치 진단이 반복되지 않도록 기록 완료율을 저장합니다.",
    dependencies: "공통 1차/2차 + 꽃집 1차 + 꽃집 2차",
  },
  {
    id: "PROMPT-PROFILE-SALON",
    name: "미용실 업종 프로필",
    group: "업종 프로필",
    version: "v1.1",
    targetIndustry: "미용실",
    status: "사용 중",
    updatedAt: "2026.06.16",
    owner: "관리자",
    promptType: "업종 프로필",
    stage: "프로필",
    summary: "예약채널별 정산 흐름, 광고비, 수수료, 쿠폰, 정산금액을 같은 기준으로 비교합니다.",
    diagnosisRule: "광고 효율 저하나 채널 문제로 단정하지 않고 예약채널별 정산 기준 확인을 우선합니다.",
    relayRule: "광고비, 예약 건수, 매출, 수수료, 쿠폰, 정산금액 기준 데이터를 전달합니다.",
    planRule: "네이버예약, 카카오예약 정산 항목을 나란히 기록하도록 4주 계획을 생성합니다.",
    outputRule: "시술 품질이나 직원 숙련도 문제로 연결하지 않고 정산 흐름 중심으로 설명합니다.",
    prohibitedRule: "근거 없는 가격 변경, 이벤트, 광고비 증액/중단, 인력 조정, 시술 품질 주장 금지",
    retestRule: "광고비와 예약채널 정산을 분리 확인하던 기존 방식을 반복하지 않습니다.",
    dependencies: "공통 1차/2차 + 미용실 1차 + 미용실 2차",
  },
  {
    id: "PROMPT-CAFE-STEP1",
    name: "카페 1차 프롬프트",
    group: "음식/외식",
    version: "v1.2",
    targetIndustry: "카페",
    status: "사용 중",
    updatedAt: "2026.06.17",
    owner: "관리자",
    promptType: "업종별 1차 프롬프트",
    stage: "1차",
    summary: "시간대별 주문 건수, 메뉴별 판매수량, 포장/배달/매장 POS 채널 흐름을 비교합니다.",
    diagnosisRule: "주문 흐름 감소 고민이면 07:00-10:00 같은 낮은 시간대와 대표 메뉴 조합을 우선 후보로 봅니다.",
    relayRule: "우선 채널, 시간대, 메뉴, 실행 후보, 비교 항목을 저장합니다.",
    planRule: "2차에서는 추천 메뉴 구성 반영으로 연결합니다.",
    outputRule: "시간대·채널·메뉴를 분리해서 요약합니다.",
    prohibitedRule: "광고비 증액, 할인, 가격 변경, 운영시간 변경 금지",
    retestRule: "이미 적용한 시간대 추천 구성은 재진단에서 제외합니다.",
    dependencies: "1차 공통 + 카페 업종 프로필",
  },
  {
    id: "PROMPT-BAKERY-STEP1",
    name: "베이커리 1차 프롬프트",
    group: "음식/외식",
    version: "v1.2",
    targetIndustry: "베이커리",
    status: "사용 중",
    updatedAt: "2026.06.17",
    owner: "관리자",
    promptType: "업종별 1차 프롬프트",
    stage: "1차",
    summary: "특정 메뉴 쏠림을 확인하고 판매 상위 메뉴를 더 밀기보다 보조 메뉴 함께 보이기를 우선합니다.",
    diagnosisRule: "식빵 등 판매 상위 메뉴 쏠림을 확인하되 인기 없음, 판매 부진으로 단정하지 않습니다.",
    relayRule: "식빵, 소금빵, 크루아상 판매수량과 채널별 흐름을 전달합니다.",
    planRule: "식빵 기준 보조 메뉴 함께 보이기 실행으로 연결합니다.",
    outputRule: "쏠림 현상과 대체/보조 메뉴 노출 후보를 분리합니다.",
    prohibitedRule: "가격 변경, 할인, 생산량 조정 단정 금지",
    retestRule: "식빵 단독 집중 유도 제안을 반복하지 않습니다.",
    dependencies: "1차 공통 + 베이커리 업종 프로필",
  },
  {
    id: "PROMPT-FLOWER-STEP1",
    name: "꽃집 1차 프롬프트",
    group: "소매/상품판매",
    version: "v1.1",
    targetIndustry: "꽃집",
    status: "사용 중",
    updatedAt: "2026.06.16",
    owner: "관리자",
    promptType: "업종별 1차 프롬프트",
    stage: "1차",
    summary: "판매 있음 + 손실 집중 상품과 폐기/손실 사유 기록 상태를 확인합니다.",
    diagnosisRule: "폐기/손실 원인을 시듦, 파손, 보관 문제로 단정하지 않고 사유 기록 상태를 먼저 확인합니다.",
    relayRule: "손실 집중 상품, 처리 상태, 미확인 사유 비중을 전달합니다.",
    planRule: "기록 기준 통일과 처리 상태 일관 관리로 연결합니다.",
    outputRule: "손실 원인보다 기록 기준과 확인 필요 항목을 우선 출력합니다.",
    prohibitedRule: "발주량 조정 단정, 재고 처분, 할인 제안 금지",
    retestRule: "사유 미확인 항목이 줄었는지 재진단에서 확인합니다.",
    dependencies: "1차 공통 + 꽃집 업종 프로필",
  },
  {
    id: "PROMPT-SALON-STEP1",
    name: "미용실 1차 프롬프트",
    group: "미용/개인서비스",
    version: "v1.1",
    targetIndustry: "미용실",
    status: "사용 중",
    updatedAt: "2026.06.16",
    owner: "관리자",
    promptType: "업종별 1차 프롬프트",
    stage: "1차",
    summary: "예약채널별 정산 흐름과 광고비, 수수료, 쿠폰, 정산금액 비교 기준을 확인합니다.",
    diagnosisRule: "대표 시술 구성보다 정산 흐름 확인을 우선하고 광고 효율 문제로 단정하지 않습니다.",
    relayRule: "채널별 예약 건수, 매출, 수수료, 쿠폰, 정산금액, 광고비를 전달합니다.",
    planRule: "광고비와 예약채널 정산 항목 나란히 기록으로 연결합니다.",
    outputRule: "채널별 정산 흐름을 표준 용어로 설명합니다.",
    prohibitedRule: "광고비 중단/증액, 할인, 이벤트, 시술 품질 주장 금지",
    retestRule: "정산 항목을 나란히 기록했는지 재진단에서 확인합니다.",
    dependencies: "1차 공통 + 미용실 업종 프로필",
  },
  {
    id: "PROMPT-CAFE-STEP2",
    name: "카페 2차 프롬프트",
    group: "음식/외식",
    version: "v1.2",
    targetIndustry: "카페",
    status: "사용 중",
    updatedAt: "2026.06.17",
    owner: "관리자",
    promptType: "업종별 2차 프롬프트",
    stage: "2차",
    summary: "포장주문/배달앱 추천 메뉴 구성을 반영하고 4주 동안 변경 상태를 유지하게 합니다.",
    diagnosisRule: "1차에서 확인된 시간대와 메뉴 조합을 그대로 사용합니다.",
    relayRule: "아침 시간대, 대표 음료, 채널별 비교 항목을 입력값으로 사용합니다.",
    planRule: "1주차 포장주문 반영, 2주차 배달앱 확장, 3주차 유지, 4주차 실행 이력 확정",
    outputRule: "사장님이 실제로 바꿀 주문 페이지 구성과 시스템 비교 항목을 명시합니다.",
    prohibitedRule: "할인·쿠폰·광고비 증액 없이 화면 구성만 변경합니다.",
    retestRule: "시간대별 주문 건수와 메뉴별 판매수량 변화로 결과를 확인합니다.",
    dependencies: "2차 공통 + 카페 1차 저장 데이터",
  },
  {
    id: "PROMPT-BAKERY-STEP2",
    name: "베이커리 2차 프롬프트",
    group: "음식/외식",
    version: "v1.2",
    targetIndustry: "베이커리",
    status: "사용 중",
    updatedAt: "2026.06.17",
    owner: "관리자",
    promptType: "업종별 2차 프롬프트",
    stage: "2차",
    summary: "식빵 기준 보조 메뉴 함께 보이기와 메뉴별 판매수량 분포 비교 계획을 생성합니다.",
    diagnosisRule: "식빵 쏠림을 판매 부진 원인으로 단정하지 않습니다.",
    relayRule: "식빵, 소금빵, 크루아상과 채널별 주문 흐름을 사용합니다.",
    planRule: "포장주문, 매장 POS, 온라인주문 구성 조정과 4주 유지 계획을 만듭니다.",
    outputRule: "메뉴 배치 변경과 판매수량 분포 비교를 구분합니다.",
    prohibitedRule: "생산량 조정, 가격 변경, 할인 금지",
    retestRule: "메뉴별 판매수량 분포 변화와 주문 건수 흐름을 비교합니다.",
    dependencies: "2차 공통 + 베이커리 1차 저장 데이터",
  },
  {
    id: "PROMPT-FLOWER-STEP2",
    name: "꽃집 2차 프롬프트",
    group: "소매/상품판매",
    version: "v1.1",
    targetIndustry: "꽃집",
    status: "사용 중",
    updatedAt: "2026.06.16",
    owner: "관리자",
    promptType: "업종별 2차 프롬프트",
    stage: "2차",
    summary: "화분A와 센터피스 기록 기준을 통일하고 폐기/손실 사유와 처리 상태를 입력하게 합니다.",
    diagnosisRule: "폐기 원인을 단정하지 않고 기록 기준 개선을 실행합니다.",
    relayRule: "화분A, 센터피스의 판매·입고·폐기·손실수량과 처리 상태를 사용합니다.",
    planRule: "1주차 화분A, 2주차 센터피스, 3주차 유지, 4주차 실행 이력 확정",
    outputRule: "판매수량, 입고수량, 폐기수량, 손실수량 비교 항목을 명시합니다.",
    prohibitedRule: "재고 처분, 발주량 조정 단정 금지",
    retestRule: "사유 미확인 건수와 처리 상태 완료율을 비교합니다.",
    dependencies: "2차 공통 + 꽃집 1차 저장 데이터",
  },
  {
    id: "PROMPT-SALON-STEP2",
    name: "미용실 2차 프롬프트",
    group: "미용/개인서비스",
    version: "v1.1",
    targetIndustry: "미용실",
    status: "사용 중",
    updatedAt: "2026.06.16",
    owner: "관리자",
    promptType: "업종별 2차 프롬프트",
    stage: "2차",
    summary: "광고비와 네이버예약·카카오예약 정산 항목을 나란히 기록하는 4주 계획을 생성합니다.",
    diagnosisRule: "광고 효율 문제로 단정하지 않고 정산 기준 일치화를 실행합니다.",
    relayRule: "광고비, 예약 건수, 매출, 수수료, 쿠폰, 정산금액을 사용합니다.",
    planRule: "네이버예약 정산 기준 기록, 카카오예약 확장, 유지, 실행 이력 확정 순서로 구성합니다.",
    outputRule: "채널별 정산 항목과 시스템 비교 기준을 명확히 작성합니다.",
    prohibitedRule: "광고비 증액/중단, 할인, 이벤트 제안 금지",
    retestRule: "채널별 정산 흐름 일치 여부를 비교합니다.",
    dependencies: "2차 공통 + 미용실 1차 저장 데이터",
  },
  {
    id: "PROMPT-RELAY-001",
    name: "1차→2차 전달 요약 규칙",
    group: "전달 규칙",
    version: "v1.2",
    targetIndustry: "전체 업종",
    status: "사용 중",
    updatedAt: "2026.06.17",
    owner: "관리자",
    promptType: "1차→2차 전달 요약 규칙",
    stage: "전달",
    summary: "2차 실행 계획에 필요한 핵심 진단 결과만 저장하고 내부 데이터 전체 노출을 막습니다.",
    diagnosisRule: "1차 화면 표시용 결과와 2차 전달용 저장 데이터를 분리합니다.",
    relayRule: "업종, 사장님 고민, 실행 계획 유형, 추천 실행, 후보, 우선 채널/시간대/상품, 시스템 비교 항목, 금지 제안을 저장합니다.",
    planRule: "2차 계획은 이 저장 데이터를 기준으로만 생성합니다.",
    outputRule: "화면 표시용과 저장용 필드를 분리합니다.",
    prohibitedRule: "2차에서 없는 숫자를 새로 만들거나 1차에 없던 원인을 추가하지 않습니다.",
    retestRule: "재진단 때 반복하지 않을 항목도 함께 저장합니다.",
    dependencies: "1차 결과 + 2차 실행 계획 공통",
  },
  {
    id: "PROMPT-OUTPUT-001",
    name: "출력 형식 프롬프트",
    group: "출력/안전 규칙",
    version: "v1.2",
    targetIndustry: "전체 업종",
    status: "사용 중",
    updatedAt: "2026.06.17",
    owner: "관리자",
    promptType: "출력 형식 프롬프트",
    stage: "형식",
    summary: "1차 진단과 2차 실행 계획의 화면 섹션, 표기 순서, 문장 톤을 고정합니다.",
    diagnosisRule: "종합점수, 한줄평, 확인된 현상, 원인 후보, 실행 후보, 추천 1순위, 비교 항목, 단정 금지 순서",
    relayRule: "저장 데이터는 화면 표시용과 분리합니다.",
    planRule: "4주 실행 계획은 주차, 실행 목적, 사장님이 할 일, 결과물, 완료 기준으로 출력합니다.",
    outputRule: "한 화면에서 읽을 수 있게 짧은 문장과 표 구조를 우선합니다.",
    prohibitedRule: "과장된 컨설팅 표현, 원인 확정 표현, 직접 효과 단정 금지",
    retestRule: "성과 추적은 개선 확인/일부 개선/판단 보류 등 상태값으로 출력합니다.",
    dependencies: "전체 프롬프트 세트",
  },
  {
    id: "PROMPT-SAFETY-001",
    name: "금지 제안/금지 표현 규칙",
    group: "출력/안전 규칙",
    version: "v1.2",
    targetIndustry: "전체 업종",
    status: "사용 중",
    updatedAt: "2026.06.17",
    owner: "관리자",
    promptType: "금지 제안/금지 표현 규칙",
    stage: "안전",
    summary: "데이터 근거 없는 가격 변경, 할인, 광고비 증액, 운영시간 변경, 인력 조정, 원인 단정을 막습니다.",
    diagnosisRule: "가능성 있는 원인 후보는 제시하되 확정 원인처럼 쓰지 않습니다.",
    relayRule: "금지 제안을 2차 전달용 저장 데이터에도 포함합니다.",
    planRule: "실행 계획은 사장님이 낮은 비용으로 실제 바꿀 수 있는 행동만 제시합니다.",
    outputRule: "단정 대신 확인 필요, 가능성, 추가 확인 필요 표현을 사용합니다.",
    prohibitedRule: "없는 숫자 생성, 직접 효과 단정, 할인/광고비/운영시간/인력 조정 제안 금지",
    retestRule: "이전 실행의 효과도 실행 계획만의 영향으로 단정하지 않습니다.",
    dependencies: "전체 프롬프트 세트",
  },
  {
    id: "PROMPT-RETEST-001",
    name: "재진단 프롬프트",
    group: "재진단",
    version: "v1.1",
    targetIndustry: "전체 업종",
    status: "검토 중",
    updatedAt: "2026.06.17",
    owner: "관리자",
    promptType: "재진단 프롬프트",
    stage: "재진단",
    summary: "4주 실행이 끝난 뒤 실행 전후 데이터를 비교하고 반복 제안을 제외합니다.",
    diagnosisRule: "실행 전후 변화가 있더라도 실행 계획만의 영향으로 단정하지 않습니다.",
    relayRule: "완료된 실행 항목, 비교 지표, 개선/악화/판단 보류 상태를 저장합니다.",
    planRule: "다음 실행 계획은 완료된 실행과 다른 행동을 우선합니다.",
    outputRule: "실행 전/후 핵심 지표, 확인 항목별 변화, 효과 판단, 다음 확인 방향을 출력합니다.",
    prohibitedRule: "효과 확정, 원인 단정, 동일 계획 반복 제안 금지",
    retestRule: "성과 추적을 기반으로 다음 계획의 중복을 제거합니다.",
    dependencies: "성과 추적 + 기존 계획 이력",
  },
];

const promptFlowSteps = [
  "1차 진단 공통 프롬프트",
  "업종 프로필",
  "업종별 1차 프롬프트",
  "출력 형식 프롬프트",
  "1차→2차 전달 요약 규칙",
  "2차 실행 계획 공통 프롬프트",
  "업종별 2차 프롬프트",
  "금지 제안/금지 표현 규칙",
  "재진단 프롬프트",
];

const promptTypeSummary = [
  ["공통 진단", "사장님 고민 우선 반영, 데이터 근거 기반 진단, 원인 단정 금지, 없는 숫자 생성 금지"],
  ["1차 결과", "가능성 있는 원인 후보, 실행 후보 3개, AI 추천 1순위 실행, 2차 전달용 저장 데이터 생성"],
  ["2차 계획", "이번 달 핵심 실행 방향, 실행 가설, 실행 1개 확정, 4주 실행 계획, 시스템 비교 항목 생성"],
  ["재진단", "이미 실행한 항목 반복 제외, 아직 단정하면 안 되는 항목 유지"],
];

const industryPromptLinks = [
  { industry:"카페", group:"음식/외식", profile:"메뉴, 주문 건수, 판매수량, 폐기수량, 포장주문, 배달앱", first:"시간대별 주문 건수와 메뉴별 판매수량 확인", second:"포장주문/배달앱 추천 메뉴 구성 반영", status:"사용 중" },
  { industry:"베이커리", group:"음식/외식", profile:"식빵, 소금빵, 크루아상, 온라인주문, 포장주문", first:"특정 메뉴 쏠림 확인", second:"식빵 기준 보조 메뉴 함께 보이기", status:"사용 중" },
  { industry:"꽃집", group:"소매/상품판매", profile:"판매수량, 입고수량, 폐기수량, 손실수량, 처리 상태", first:"판매 있음 + 손실 집중 상품 확인", second:"폐기/손실 사유와 처리 상태 입력", status:"사용 중" },
  { industry:"미용실", group:"미용/개인서비스", profile:"예약 건수, 수수료, 쿠폰, 정산금액, 광고비", first:"예약채널별 정산 흐름 확인", second:"광고비와 예약채널 정산 항목 나란히 기록", status:"사용 중" },
];

const diagnosisSeed = [
  { id: "DIA-20250502-001", business: "BIZ-001", owner: "김사장", purpose: "매출 감소", score: 72, version: "v1.3", createdAt: "2025.05.02 14:32" },
  { id: "DIA-20250418-002", business: "BIZ-003", owner: "이사장", purpose: "원가 부담", score: 62, version: "v1.3", createdAt: "2025.04.18 10:21" },
  { id: "DIA-20250405-003", business: "BIZ-002", owner: "김사장", purpose: "메뉴 쏠림 확인", score: 75, version: "음식/외식 v1.2", createdAt: "2025.04.05 09:17" },
];

const pointSummary = { totalCharged: 48620000, usedForDiagnosis: 12450000, diagnosisCount: 2490, refundAmount: 1840000 };

const pointRows = [
  { at:"2026.06.18 10:20", member:"리본사장", type:"충전", point:"+30,000P", feature:"포인트 충전", reason:"카드 결제", balance:"42,000P" },
  { at:"2026.06.16 14:05", member:"드듬준", type:"사용", point:"-5,000P", feature:"AI 진단", reason:"6월 AI 진단 요청", balance:"12,000P" },
  { at:"2026.06.02 09:30", member:"꽃길대표", type:"관리자 조정", point:"+2,000P", feature:"운영 보정", reason:"테스트 보정", balance:"17,000P" },
  { at:"2026.05.29 18:20", member:"살롱봄", type:"환불", point:"-10,000P", feature:"포인트 환불", reason:"사용자 요청", balance:"15,000P" },
];

const monthlyPointUsage = [["1월", 184], ["2월", 238], ["3월", 259], ["4월", 276], ["5월", 301], ["6월", 318]];

const menuItems = [
  ["dashboard", "대시보드", "grid_view"],
  ["members", "회원 관리", "groups"],
    ["prompts", "프롬프트 관리", "edit_document"],
  ["points", "포인트 관리", "toll"],
  ["notices", "공지사항 관리", "campaign"],
  ["benefits", "정부 지원 혜택", "volunteer_activism"],
  ["inquiries", "고객 문의", "contact_support"],
  ["board", "게시판 관리", "forum"],
];

export default function AdminPage() {
  ensureSharedContent();
  const navigate = useNavigate();
  const [page, setPage] = useState("dashboard");
  const [query, setQuery] = useState("");
  const [selectedMember, setSelectedMember] = useState(null);
  const [selectedBusiness, setSelectedBusiness] = useState(null);
  const [notices, setNotices] = useState(() => readStoredList("restore-notices", defaultNotices));
  const [benefits, setBenefits] = useState(() => readStoredList("restore-benefits", defaultBenefits));
  const [inquiries, setInquiries] = useState(() => readStoredList("restore-inquiries", defaultInquiries));
  const [promptTemplates, setPromptTemplates] = useState(() => {
    const stored = readStoredList("restore-prompt-templates", defaultPromptTemplates);
    return Array.isArray(stored) && stored.length >= 9 ? stored : defaultPromptTemplates;
  });
  const [selectedPromptId, setSelectedPromptId] = useState(defaultPromptTemplates[1]?.id || defaultPromptTemplates[0]?.id || "");
  const [contentModal, setContentModal] = useState(null);
  const [selectedInquiry, setSelectedInquiry] = useState(null);
  const [boardItems, setBoardItems] = useState([
    { id: "POST-101", title: "광고성 게시글 신고", status: "검토 필요", reports: 3 },
    { id: "COMMENT-77", title: "욕설 포함 댓글", status: "처리 대기", reports: 2 },
    { id: "POST-98", title: "중복 게시글", status: "처리 완료", reports: 4 },
  ]);

  const filteredMembers = useMemo(() => memberSeed.filter((item) =>
    !query || item.name.includes(query) || item.nickname.includes(query) || item.email.includes(query)
  ), [query]);

  const filteredBusinesses = useMemo(() => businessSeed.filter((item) =>
    !query || item.name.includes(query) || item.owner.includes(query)
  ), [query]);

  const logout = () => {
    localStorage.removeItem("restore-demo-login");
    localStorage.removeItem("restore-demo-role");
    navigate("/login", { replace: true });
  };

  const saveNotice = (form) => {
    const next = form.id ? notices.map((item) => item.id === form.id ? form : item) : [{ ...form, id:`NOT-${Date.now()}` }, ...notices];
    setNotices(next);
    writeStoredList("restore-notices", next);
    setContentModal(null);
  };

  const deleteNotice = (id) => {
    if (!window.confirm("공지사항을 삭제하시겠습니까?")) return;
    const next = notices.filter((item) => item.id !== id);
    setNotices(next);
    writeStoredList("restore-notices", next);
  };

  const saveBenefit = (form) => {
    const next = form.id ? benefits.map((item) => item.id === form.id ? form : item) : [{ ...form, id:`BEN-${Date.now()}` }, ...benefits];
    setBenefits(next);
    writeStoredList("restore-benefits", next);
    setContentModal(null);
  };

  const deleteBenefit = (id) => {
    if (!window.confirm("정부 지원 혜택 게시글을 삭제하시겠습니까?")) return;
    const next = benefits.filter((item) => item.id !== id);
    setBenefits(next);
    writeStoredList("restore-benefits", next);
  };

  const savePromptTemplate = (form) => {
    const normalized = { ...form, updatedAt: form.updatedAt || "2026.06.16", owner: form.owner || "관리자" };
    const next = normalized.id ? promptTemplates.map((item) => item.id === normalized.id ? normalized : item) : [{ ...normalized, id:`PROMPT-${Date.now()}` }, ...promptTemplates];
    setPromptTemplates(next);
    writeStoredList("restore-prompt-templates", next);
    setContentModal(null);
  };

  const deletePromptTemplate = (id) => {
    if (!window.confirm("프롬프트를 삭제하시겠습니까?")) return;
    const next = promptTemplates.filter((item) => item.id !== id);
    setPromptTemplates(next);
    writeStoredList("restore-prompt-templates", next);
    if (selectedPromptId === id) setSelectedPromptId(next[0]?.id || "");
  };

  const selectedPrompt = useMemo(() => (
    promptTemplates.find((item) => item.id === selectedPromptId) || promptTemplates[0] || null
  ), [promptTemplates, selectedPromptId]);

  const answerInquiry = (id, status, answer) => {
    const next = inquiries.map((item) => item.id === id ? { ...item, status, answer } : item);
    setInquiries(next);
    writeStoredList("restore-inquiries", next);
    setSelectedInquiry(null);
  };

  return (
    <div className="admin-app">
      <aside className="admin-sidebar">
        <button className="admin-brand" onClick={() => setPage("dashboard")}>re:store<span>ADMIN</span></button>
        <nav className="admin-nav">{menuItems.map(([key, label, icon]) => <button key={key} className={page === key ? "active" : ""} onClick={() => { setPage(key); setQuery(""); }}><span className="material-symbols-rounded">{icon}</span>{label}</button>)}</nav>
        <div className="admin-sidebar-bottom"><div><b>관리자</b><small>admin</small></div><button onClick={logout}>로그아웃</button></div>
      </aside>

      <main className="admin-main">
        <header className="admin-topbar"><div><b>서비스 운영 관리자</b><small>운영 데이터, 공개 콘텐츠와 사용자 활동을 관리합니다.</small></div><div className="admin-top-actions"><button onClick={() => navigate("/support")}>고객센터 보기</button><button onClick={() => navigate("/community")}>커뮤니티 보기</button></div></header>

        <div className="admin-content">
          {page === "dashboard" && <>
            <PageTitle title="관리자 대시보드" subtitle="서비스 운영과 구독 현황을 한눈에 확인합니다." />
            <section className="admin-kpis six"><Kpi label="전체 회원" value="1,248명" note="이번 달 +84명" /><Kpi label="등록 사업장" value="1,536개" note="운영 중 1,492개" /><Kpi label="누적 충전" value={`${(pointSummary.totalCharged/10000).toLocaleString()}만원`} note="포인트 충전액" /><Kpi label="AI 진단 사용" value={`${pointSummary.diagnosisCount.toLocaleString()}회`} note="포인트 차감 기준" /><Kpi label="진단 차감 포인트" value={`${(pointSummary.usedForDiagnosis/10000).toLocaleString()}만원`} note="AI 진단 사용액" /><Kpi label="문의 처리 대기" value={`${inquiries.filter((item) => item.status !== "답변 완료").length}건`} note="우선 확인 필요" /></section>
            <div className="admin-grid two"><Panel title="최근 가입 회원"><SimpleRows rows={memberSeed.map((member) => [member.nickname, member.email, member.status])} /></Panel><Panel title="운영 바로가기"><div className="admin-quick-grid"><button onClick={() => setPage("notices")}>공지 등록</button><button onClick={() => setPage("benefits")}>지원 혜택 등록</button><button onClick={() => setPage("prompts")}>프롬프트 관리</button><button onClick={() => setPage("inquiries")}>문의 답변</button><button onClick={() => setPage("points")}>포인트 내역 확인</button></div></Panel></div>
          </>}

          {page === "members" && <><PageTitle title="회원 관리" subtitle="이름, 닉네임과 사업장 정보를 확인합니다." /><Toolbar value={query} onChange={setQuery} placeholder="이름, 닉네임 또는 이메일 검색" /><Panel title={`회원 목록 ${filteredMembers.length}건`}><div className="admin-list">{filteredMembers.map((member) => <div className="admin-list-row" key={member.id}><div><b>{member.nickname}</b><small>{member.name} · {member.email}</small></div><span>사업장 {member.businesses}개</span><span>{member.status}</span><span>{member.joinedAt}</span><button onClick={() => setSelectedMember(member)}>상세 조회</button></div>)}</div></Panel></>}

          {page === "businesses" && <><PageTitle title="사업장 관리" subtitle="등록된 사업장과 홍보용 SNS 정보를 확인합니다." /><Toolbar value={query} onChange={setQuery} placeholder="사업장명 또는 대표자 검색" /><Panel title={`사업장 목록 ${filteredBusinesses.length}건`}><div className="admin-list">{filteredBusinesses.map((item) => <div className="admin-list-row" key={item.id}><div><b>{item.name}</b><small>{item.id}</small></div><span>{item.owner}</span><span>{item.category}</span><span>{item.status}</span><button onClick={() => setSelectedBusiness(item)}>상세 조회</button></div>)}</div></Panel></>}

          {page === "diagnoses" && <><PageTitle title="AI 진단 관리" subtitle="진단 이력과 AI 응답 점수를 조회합니다." /><Toolbar value={query} onChange={setQuery} placeholder="사업장 번호 또는 회원명 검색" /><Panel title="AI 진단 이력"><DataTable headers={["진단 ID", "생성일", "사업장", "회원", "목적", "AI 점수", "프롬프트"]} rows={diagnosisSeed.filter((item) => !query || item.business.includes(query) || item.owner.includes(query)).map((item) => [item.id, item.createdAt, item.business, item.owner, item.purpose, `${item.score}점`, item.version])} /></Panel></>}


          {page === "prompts" && <AdminPromptManagement
            promptTemplates={promptTemplates}
            selectedPrompt={selectedPrompt}
            selectedPromptId={selectedPromptId}
            setSelectedPromptId={setSelectedPromptId}
            setContentModal={setContentModal}
            deletePromptTemplate={deletePromptTemplate}
          />}

          {page === "points" && <><PageTitle title="포인트 관리" subtitle="사용자별 포인트 충전/사용 내역과 AI 진단 사용 횟수를 확인합니다." /><section className="admin-kpis"><Kpi label="누적 충전" value={`${pointSummary.totalCharged.toLocaleString()}P`} note="사용자 충전 합계" /><Kpi label="AI 진단 사용" value={`${pointSummary.diagnosisCount.toLocaleString()}회`} note="진단 차감 건수" /><Kpi label="진단 차감" value={`${pointSummary.usedForDiagnosis.toLocaleString()}P`} note="AI 진단 사용 포인트" /><Kpi label="환불" value={`${pointSummary.refundAmount.toLocaleString()}P`} note="환불 처리 합계" /></section><div className="admin-grid revenue-grid"><Panel title="최근 6개월 AI 진단 사용 횟수"><div className="revenue-chart">{monthlyPointUsage.map(([month,value]) => <div key={month}><span style={{height:`${Math.round(value/330*100)}%`}}><em>{value}</em></span><small>{month}</small></div>)}</div><p className="chart-caption">단위: 회 · AI 진단 포인트 차감 기준</p></Panel><Panel title="포인트 구분"><div className="plan-share"><div><span>충전</span><b>58%</b></div><div><span>AI 진단 사용</span><b>32%</b></div><div><span>환불</span><b>6%</b></div><div><span>관리자 조정</span><b>4%</b></div></div></Panel></div><Panel title="사용자 포인트 내역"><DataTable headers={["일시","사용자명","구분","포인트 수량","사용 기능","차감 사유","잔여 포인트"]} rows={pointRows.map((item) => [item.at,item.member,item.type,item.point,item.feature,item.reason,item.balance])} /></Panel></>}

          {page === "notices" && <><PageTitle title="공지사항 관리" subtitle="커뮤니티와 비회원 공지 화면에 노출할 글을 관리합니다." /><Panel title={`공지사항 ${notices.length}건`} action={<button className="admin-primary" onClick={() => setContentModal({ type:"notice", item:null })}>공지 등록</button>}><div className="admin-content-list">{notices.map((notice) => <article key={notice.id}><div><span>{notice.pinned ? "상단 고정" : notice.scope}</span><h3>{notice.title}</h3><p>{notice.content}</p><small>{notice.createdAt} · {notice.period}</small></div><div><button onClick={() => setContentModal({ type:"notice", item:notice })}>수정</button><button className="danger" onClick={() => deleteNotice(notice.id)}>삭제</button></div></article>)}</div></Panel></>}

          {page === "benefits" && <><PageTitle title="정부 지원 혜택 관리" subtitle="커뮤니티에 게시할 혜택을 등록하고 수정합니다." /><Panel title={`지원 혜택 ${benefits.length}건`} action={<button className="admin-primary" onClick={() => setContentModal({ type:"benefit", item:null })}>혜택 등록</button>}><div className="admin-content-list">{benefits.map((benefit) => <article key={benefit.id}><div><span>{benefit.status}</span><h3>{benefit.title}</h3><p>{benefit.summary}</p><small>{benefit.category} · {benefit.region} · {benefit.period}</small></div><div><button onClick={() => setContentModal({ type:"benefit", item:benefit })}>수정</button><button className="danger" onClick={() => deleteBenefit(benefit.id)}>삭제</button></div></article>)}</div></Panel></>}

          {page === "inquiries" && <><PageTitle title="고객 문의 관리" subtitle="비회원과 회원이 남긴 문의를 확인하고 답변합니다." /><section className="admin-kpis"><Kpi label="전체 문의" value={`${inquiries.length}건`} note="저장된 문의" /><Kpi label="신규 접수" value={`${inquiries.filter((item) => item.status === "접수").length}건`} note="답변 필요" /><Kpi label="처리 중" value={`${inquiries.filter((item) => item.status === "처리 중").length}건`} note="담당자 확인 중" /><Kpi label="답변 완료" value={`${inquiries.filter((item) => item.status === "답변 완료").length}건`} note="사용자 확인 가능" /></section><Panel title="문의 목록"><div className="admin-inquiry-list">{inquiries.map((item) => <article key={item.id}><div><span>{item.member ? "회원" : "비회원"}</span><b>{item.title}</b><small>{item.writer} · {item.email} · {item.createdAt}</small></div><p>{item.content}</p><em className={`admin-status ${item.status}`}>{item.status}</em><button onClick={() => setSelectedInquiry(item)}>확인·답변</button></article>)}</div></Panel></>}

          {page === "board" && <><PageTitle title="신고 관리" subtitle="게시글과 댓글 신고를 구분해 검토하고 관리자 조치를 남깁니다." /><Panel title="게시글/댓글 신고 목록"><DataTable headers={["신고 대상", "신고 내용", "신고자", "신고 사유", "신고 일시", "처리 상태", "관리자 조치"]} rows={boardItems.map((item) => [item.id.startsWith("COMMENT") ? "댓글" : "게시글", item.title, "드듬준", item.reports >= 3 ? "광고/도배" : "욕설/비방", "2026.06.11", item.status, "숨김 / 삭제 / 반려 / 사용자 제재"])} /></Panel></>}
        </div>
      </main>

      {selectedMember && <Modal title="회원 통합 상세" onClose={() => setSelectedMember(null)} rows={[["회원 ID", selectedMember.id], ["이름", selectedMember.name], ["닉네임", selectedMember.nickname], ["이메일", selectedMember.email], ["등록 사업장", `${selectedMember.businesses}개`], ["AI 진단 사용 횟수", "12회"], ["최근 포인트 내역", "충전 30,000P / AI 진단 사용 -5,000P"], ["잔여 포인트", "42,000P"]]} />}
      {selectedBusiness && <Modal title="사업장 상세" onClose={() => setSelectedBusiness(null)} rows={[["사업장 ID", selectedBusiness.id], ["사업장명", selectedBusiness.name], ["대표자", selectedBusiness.owner], ["업종", selectedBusiness.category], ["상태", selectedBusiness.status], ["홍보 SNS", selectedBusiness.snsUrl]]} />}
      {contentModal?.type === "notice" && <NoticeEditor item={contentModal.item} onClose={() => setContentModal(null)} onSave={saveNotice} />}
      {contentModal?.type === "benefit" && <BenefitEditor item={contentModal.item} onClose={() => setContentModal(null)} onSave={saveBenefit} />}
      {contentModal?.type === "prompt" && <PromptEditor item={contentModal.item} onClose={() => setContentModal(null)} onSave={savePromptTemplate} />}
      {selectedInquiry && <InquiryEditor item={selectedInquiry} onClose={() => setSelectedInquiry(null)} onSave={answerInquiry} />}
    </div>
  );
}

function AdminPromptManagement({ promptTemplates, selectedPrompt, selectedPromptId, setSelectedPromptId, setContentModal }) {
  const [promptQuery, setPromptQuery] = useState("");
  const filteredPrompts = useMemo(() => promptTemplates.filter((prompt) => {
    const text = `${prompt.name || ""} ${prompt.group || ""} ${prompt.promptType || ""} ${prompt.targetIndustry || ""} ${prompt.summary || ""}`;
    return !promptQuery.trim() || text.includes(promptQuery.trim());
  }), [promptTemplates, promptQuery]);

  return <>
    <PageTitle title="프롬프트 관리" subtitle="이번 단계에서는 프롬프트 입력, 조회, 수정 기능만 제공합니다." />
    <Panel title="프롬프트 입력" action={<button className="admin-primary" onClick={() => setContentModal({ type:"prompt", item:null })}>프롬프트 입력</button>}>
      <p className="admin-muted">삭제, 복잡한 버전 관리, 배포 상태 관리는 제외하고 1차 진단/2차 실행계획 프롬프트를 조회·수정하는 구조로 정리했습니다.</p>
    </Panel>
    <Panel title="프롬프트 조회">
      <div className="admin-toolbar"><input value={promptQuery} onChange={(event) => setPromptQuery(event.target.value)} placeholder="프롬프트명, 구분, 업종 검색" /></div>
      <DataTable headers={["프롬프트명", "구분", "업종", "프롬프트 내용", "수정일", "수정"]} rows={filteredPrompts.map((prompt) => [
        prompt.name || prompt.group,
        prompt.promptType || prompt.stage || "1차 진단",
        prompt.targetIndustry || "공통",
        prompt.summary || prompt.diagnosisRule || "프롬프트 내용 요약",
        prompt.updatedAt || "-",
        <button key={prompt.id} onClick={() => { setSelectedPromptId(prompt.id); setContentModal({ type:"prompt", item:prompt }); }}>수정</button>
      ])} />
    </Panel>
    {selectedPrompt && <Panel title="선택한 프롬프트 상세"><div className="prompt-body-box"><div><b>{selectedPrompt.name || selectedPrompt.group}</b><p>{selectedPrompt.summary || selectedPrompt.diagnosisRule || "내용을 확인하고 수정할 수 있습니다."}</p></div></div></Panel>}
  </>;
}

function PromptStatusBadge({ status }) {
  return <em className={`prompt-status-badge ${status === "사용 중" ? "active" : status === "검토 중" ? "review" : "disabled"}`}>{status || "상태 없음"}</em>;
}

function PromptTypeBadge({ type }) {
  return <em className="prompt-type-badge">{type || "공통"}</em>;
}

function PageTitle({ title, subtitle }) { return <div className="admin-page-title"><h1>{title}</h1><p>{subtitle}</p></div>; }
function Kpi({ label, value, note }) { return <article className="admin-kpi"><small>{label}</small><strong>{value}</strong><span>{note}</span></article>; }
function Panel({ title, action, children }) { return <section className="admin-panel"><div className="admin-panel-head"><h3>{title}</h3>{action}</div>{children}</section>; }
function Toolbar({ value, onChange, placeholder }) { return <section className="admin-toolbar"><input value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder}/><select><option>전체 상태</option><option>정상</option><option>휴면</option></select><select><option>최신순</option><option>이름순</option></select><button onClick={() => onChange(value.trim())}>검색</button></section>; }
function SimpleRows({ rows }) { return <div className="simple-rows">{rows.map((row,index) => <div key={index}>{row.map((cell,i) => <span key={i}>{cell}</span>)}</div>)}</div>; }
function DataTable({ headers, rows }) { return <div className="admin-table"><div className="admin-table-row head">{headers.map((header) => <span key={header}>{header}</span>)}</div>{rows.map((row,index) => <div className="admin-table-row" key={index}>{row.map((cell,i) => <span key={i}>{cell}</span>)}</div>)}</div>; }
function Modal({ title, rows, onClose }) { return <div className="admin-modal-backdrop" onMouseDown={onClose}><section className="admin-modal" onMouseDown={(event) => event.stopPropagation()}><div><h2>{title}</h2><button onClick={onClose}>×</button></div>{rows.map(([label,value]) => <p key={label}><span>{label}</span><b>{value}</b></p>)}<button className="admin-primary" onClick={onClose}>확인</button></section></div>; }

function NoticeEditor({ item, onClose, onSave }) {
  const [form, setForm] = useState(item || { id:"", title:"", scope:"전체", pinned:false, createdAt:"2026.06.11", period:"상시", content:"" });
  return <EditorShell title={item ? "공지사항 수정" : "공지사항 등록"} onClose={onClose} onSubmit={() => { if (!form.title.trim() || !form.content.trim()) return alert("제목과 내용을 입력하세요."); onSave(form); }}><label>제목<input value={form.title} onChange={(event) => setForm({...form,title:event.target.value})}/></label><div className="admin-editor-grid"><label>노출 범위<select value={form.scope} onChange={(event) => setForm({...form,scope:event.target.value})}><option>전체</option><option>회원</option><option>사장님</option></select></label><label>노출 기간<input value={form.period} onChange={(event) => setForm({...form,period:event.target.value})}/></label></div><label className="admin-check"><input type="checkbox" checked={form.pinned} onChange={(event) => setForm({...form,pinned:event.target.checked})}/>상단 고정</label><label>내용<textarea value={form.content} onChange={(event) => setForm({...form,content:event.target.value})}/></label></EditorShell>;
}

function BenefitEditor({ item, onClose, onSave }) {
  const [form, setForm] = useState(item || { id:"", title:"", category:"전 업종", region:"전국", period:"", status:"예정", link:"", summary:"" });
  return <EditorShell title={item ? "정부 지원 혜택 수정" : "정부 지원 혜택 등록"} onClose={onClose} onSubmit={() => { if (!form.title.trim() || !form.summary.trim()) return alert("혜택명과 요약을 입력하세요."); onSave(form); }}><label>혜택명<input value={form.title} onChange={(event) => setForm({...form,title:event.target.value})}/></label><div className="admin-editor-grid"><label>대상 업종<input value={form.category} onChange={(event) => setForm({...form,category:event.target.value})}/></label><label>지역<input value={form.region} onChange={(event) => setForm({...form,region:event.target.value})}/></label><label>신청 기간<input value={form.period} onChange={(event) => setForm({...form,period:event.target.value})}/></label><label>상태<select value={form.status} onChange={(event) => setForm({...form,status:event.target.value})}><option>예정</option><option>접수 중</option><option>마감 임박</option><option>마감</option></select></label></div><label>공고 링크<input value={form.link} onChange={(event) => setForm({...form,link:event.target.value})} placeholder="https://"/></label><label>요약<textarea value={form.summary} onChange={(event) => setForm({...form,summary:event.target.value})}/></label></EditorShell>;
}


function PromptEditor({ item, onClose, onSave }) {
  const [form, setForm] = useState(item || {
    id:"",
    name:"",
    group:"",
    promptType:"",
    stage:"1차",
    version:"v1.0",
    targetIndustry:"",
    status:"검토 중",
    updatedAt:"2026.06.16",
    owner:"관리자",
    summary:"",
    diagnosisRule:"",
    relayRule:"",
    planRule:"",
    outputRule:"",
    prohibitedRule:"",
    retestRule:"",
    dependencies:"",
  });
  return <EditorShell title={item ? "프롬프트 상세/수정" : "프롬프트 등록"} onClose={onClose} onSubmit={() => { if (!form.group.trim() || !form.summary.trim()) return alert("프롬프트 그룹과 요약을 입력하세요."); onSave(form); }}>
    <div className="admin-editor-grid">
      <label>프롬프트명<input value={form.name || ""} onChange={(event) => setForm({...form,name:event.target.value})} placeholder="예: 카페 1차 프롬프트"/></label>
      <label>프롬프트 그룹<input value={form.group} onChange={(event) => setForm({...form,group:event.target.value})} placeholder="예: 음식/외식"/></label>
      <label>프롬프트 유형<input value={form.promptType || ""} onChange={(event) => setForm({...form,promptType:event.target.value})} placeholder="예: 업종별 1차 프롬프트"/></label>
      <label>적용 단계<select value={form.stage || "1차"} onChange={(event) => setForm({...form,stage:event.target.value})}><option>1차</option><option>2차</option><option>프로필</option><option>전달</option><option>형식</option><option>안전</option><option>재진단</option></select></label>
      <label>버전<input value={form.version} onChange={(event) => setForm({...form,version:event.target.value})} placeholder="v1.0"/></label>
      <label>대상 업종<input value={form.targetIndustry} onChange={(event) => setForm({...form,targetIndustry:event.target.value})} placeholder="카페·베이커리"/></label>
      <label>상태<select value={form.status} onChange={(event) => setForm({...form,status:event.target.value})}><option>사용 중</option><option>검토 중</option><option>비활성</option></select></label>
    </div>
    <label>요약<textarea value={form.summary} onChange={(event) => setForm({...form,summary:event.target.value})} placeholder="프롬프트의 목적과 적용 범위를 입력하세요."/></label>
    <label>연결 요소<textarea value={form.dependencies || ""} onChange={(event) => setForm({...form,dependencies:event.target.value})} placeholder="예: 1차 공통 + 업종 프로필 + 금지 규칙"/></label>
    <label>1차 진단 규칙<textarea value={form.diagnosisRule} onChange={(event) => setForm({...form,diagnosisRule:event.target.value})} placeholder="사장님 고민 우선 반영, 데이터 근거 기반 진단, 원인 단정 금지 등"/></label>
    <label>1차→2차 전달 요약 규칙<textarea value={form.relayRule || ""} onChange={(event) => setForm({...form,relayRule:event.target.value})} placeholder="2차 실행 계획에 넘길 저장 데이터 기준"/></label>
    <label>2차 실행 계획 규칙<textarea value={form.planRule} onChange={(event) => setForm({...form,planRule:event.target.value})} placeholder="이번 달 실행 1개, 4주 실행 계획, 시스템 비교 항목 등"/></label>
    <label>출력 형식 프롬프트<textarea value={form.outputRule || ""} onChange={(event) => setForm({...form,outputRule:event.target.value})} placeholder="화면 표시용 섹션과 저장 데이터 형식"/></label>
    <label>금지 제안/금지 표현 규칙<textarea value={form.prohibitedRule || ""} onChange={(event) => setForm({...form,prohibitedRule:event.target.value})} placeholder="근거 없는 가격 변경, 할인, 광고비 증액, 원인 단정 금지"/></label>
    <label>재진단 프롬프트<textarea value={form.retestRule || ""} onChange={(event) => setForm({...form,retestRule:event.target.value})} placeholder="이미 실행한 항목 반복 제외 기준"/></label>
  </EditorShell>;
}

function InquiryEditor({ item, onClose, onSave }) {
  const answered = item.status === "답변 완료" && item.answer;
  const [status, setStatus] = useState(item.status === "접수" ? "처리 중" : item.status);
  const [answer, setAnswer] = useState(item.answer || "");
  if (answered) {
    return <div className="admin-modal-backdrop" onMouseDown={onClose}><section className="admin-modal admin-editor" onMouseDown={(event) => event.stopPropagation()}><div><div><small>{item.id} · {item.type}</small><h2>{item.title}</h2></div><button onClick={onClose}>×</button></div><div className="inquiry-detail"><span>{item.writer}</span><span>{item.email}</span><span>{item.createdAt}</span></div><p className="inquiry-body">{item.content}</p><div className="answered-box"><b>답변 내용</b><p>{item.answer}</p><small>등록일 2026.06.18 · 등록 관리자 admin · 처리 상태 {item.status}</small></div><div className="admin-editor-actions"><button className="admin-primary" onClick={onClose}>확인</button></div></section></div>;
  }
  return <div className="admin-modal-backdrop" onMouseDown={onClose}><section className="admin-modal admin-editor" onMouseDown={(event) => event.stopPropagation()}><div><div><small>{item.id} · {item.type}</small><h2>{item.title}</h2></div><button onClick={onClose}>×</button></div><div className="inquiry-detail"><span>{item.writer}</span><span>{item.email}</span><span>{item.createdAt}</span></div><p className="inquiry-body">{item.content}</p><label>처리 상태<select value={status} onChange={(event) => setStatus(event.target.value)}><option>접수</option><option>처리 중</option><option>답변 완료</option></select></label><label>관리자 답변<textarea value={answer} onChange={(event) => setAnswer(event.target.value)} placeholder="사용자에게 표시할 답변을 입력하세요."/></label><div className="admin-editor-actions"><button onClick={onClose}>취소</button><button className="admin-primary" onClick={() => { if (status === "답변 완료" && !answer.trim()) return alert("답변 완료 시 답변 내용을 입력하세요."); onSave(item.id,status,answer); }}>답변 등록</button></div></section></div>;
}

function EditorShell({ title, onClose, onSubmit, children }) { return <div className="admin-modal-backdrop" onMouseDown={onClose}><section className="admin-modal admin-editor" onMouseDown={(event) => event.stopPropagation()}><div><h2>{title}</h2><button onClick={onClose}>×</button></div>{children}<div className="admin-editor-actions"><button onClick={onClose}>취소</button><button className="admin-primary" onClick={onSubmit}>저장</button></div></section></div>; }
