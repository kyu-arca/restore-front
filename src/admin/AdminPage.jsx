import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router";
import { useAuth } from "@/auth/auth-context";
import "../styles/admin/AdminPage.css";
import AdminPointPage from "./point/AdminPointPage";
import adminReportApi, { canUseAdminReportApi } from "./report/adminReportApi";
import {
  getAdminPageFromPath,
  getAdminPathForPage,
} from "../common/internalRoutes";
import {
  DataTable,
  Kpi,
  PageTitle,
  Panel,
  SimpleRows,
  Toolbar,
} from "./common/AdminPageComponents";

import { menuItems } from "./common/adminPageUiData";
import AdminNoticePage from "./notice/AdminNoticesPage";
import AdminBenefitsPage from "./benefit/AdminBenefitsPage";
import AdminMarketDataPage from "./market/AdminMarketDataPage";
import AdminLayoutShell from "./common/AdminLayoutShell";
import AdminPageModals from "./common/AdminPageModals";
import {
  buildInquirySearchParams,
  buildMemberSearchParams,
} from "../common/serverSearchParams";
import adminApi, { canUseAdminApi } from "./common/adminApi";
import adminContentApi, {
  canUseAdminContentApi,
} from "./common/adminContentApi";
import adminInquiryApi, {
  canUseAdminInquiryApi,
} from "./inquiry/adminInquiryApi";

const ADMIN_PAGE_SIZE = 10;
const EMPTY_PAGE_INFO = {
  page: 1,
  size: ADMIN_PAGE_SIZE,
  totalPages: 1,
  totalElements: 0,
  first: true,
  last: true,
};

const INQUIRY_TYPE_LABELS = {
  PRE_SIGNUP: "가입 전 문의",
  SERVICE: "서비스 이용",
  PAYMENTS: "포인트·결제",
  DATA: "장부·데이터 연동",
  AI: "AI 진단",
  COMMUNITY: "커뮤니티 신고",
  ETC: "기타",
};

const INQUIRY_STATUS_LABELS = {
  PENDING: "접수",
  IN_PROGRESS: "처리 중",
  COMPLETED: "답변 완료",
};

const BOARD_TYPE_TO_TAB = {
  FREE: "free",
  TRADE: "trade",
  COLLABORATION: "collab",
};

const REPORT_STATUS_LABELS = {
  PENDING: "검토 필요",
  RESOLVED: "처리 완료",
  REJECTED: "반려",
};

const REPORT_REASON_LABELS = {
  SPAM: "광고/도배",
  ABUSE: "욕설/비방",
  INAPPROPRIATE: "부적절한 내용",
  FALSE_INFO: "허위 정보",
  ETC: "기타",
};

const INQUIRY_STATUS_VALUES = Object.entries(INQUIRY_STATUS_LABELS).reduce(
  (values, [value, label]) => ({ ...values, [label]: value }),
  {},
);

function formatInquiryDate(value) {
  const date = new Date(value);
  if (!value || Number.isNaN(date.getTime())) {
    return value || "";
  }
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");
  return `${year}.${month}.${day} ${hours}:${minutes}`;
}

function toAdminInquiryViewModel(item) {
  return {
    id: item.id,
    type: INQUIRY_TYPE_LABELS[item.type] || item.type || "기타",
    title: item.title || "",
    content: item.content || "",
    writer: item.writer || (item.member ? "회원" : "비회원"),
    email: item.email || "",
    member: Boolean(item.member),
    status: INQUIRY_STATUS_LABELS[item.status] || item.status || "접수",
    createdAt: formatInquiryDate(item.createdAt),
    answeredAt: formatInquiryDate(item.answeredAt),
    answer: item.answer || "",
  };
}

function toAdminReportViewModel(item) {
  return {
    id: item.reportId,
    targetType: item.reportType === "POST" ? "게시글" : "댓글",
    title:
      item.reportType === "POST"
        ? item.postTitle || "(삭제된 게시글)"
        : item.commentContent || "(삭제된 댓글)",
    reporter: item.reporterNickname,
    targetMember: item.targetMemberNickname,
    reason: REPORT_REASON_LABELS[item.reason] || item.reason,
    createdAt: formatInquiryDate(item.createdAt),
    status: REPORT_STATUS_LABELS[item.status] || item.status,
    rawStatus: item.status,
    action: item.actionMemo || item.actionType || "미조치",
    linkedPostId: item.linkedPostId,
    boardTab: BOARD_TYPE_TO_TAB[item.boardType] || "free",
  };
}

function formatAdminDate(value) {
  const date = new Date(value);
  if (!value || Number.isNaN(date.getTime())) return value || "";
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}.${month}.${day}`;
}

const BENEFIT_STATUS_LABELS = {
  ACTIVE: "진행중",
  UPCOMING: "예정",
  CLOSED: "마감",
};

const BENEFIT_STATUS_VALUES = {
  진행중: "ACTIVE",
  예정: "UPCOMING",
  마감: "CLOSED",
};

function toAdminNoticeViewModel(item) {
  return {
    ...item,
    createdAt: formatAdminDate(item.createdAt),
  };
}

function toAdminBenefitViewModel(item) {
  const start = item.startAt ? formatAdminDate(item.startAt) : "";
  const end = item.endAt ? formatAdminDate(item.endAt) : "";
  return {
    id: item.id,
    title: item.title || "",
    summary: item.content || "",
    category: item.target || "전 업종",
    region: item.region || "전국",
    period: start && end ? `${start} ~ ${end}` : "상시 접수",
    status: BENEFIT_STATUS_LABELS[item.status] || item.status || "진행중",
    url: item.url || "",
    source: item.source || "ADMIN",
    startAt: item.startAt || null,
    endAt: item.endAt || null,
  };
}

function toUtcInstant(date, endOfDay = false) {
  if (!date) return null;

  const time = endOfDay ? "23:59:59" : "00:00:00";
  return new Date(`${date}T${time}+09:00`).toISOString();
}

function toBenefitPayload(form) {
  const [sido = "전국", sigungu = "전체"] = String(form.region || "전국").split(
    " ",
  );
  const periodParts = String(form.period || "").includes("~")
    ? form.period.split("~").map((value) => value.trim().replace(/\./g, "-"))
    : [];
  return {
    status: BENEFIT_STATUS_VALUES[form.status] || form.status || "ACTIVE",
    title: form.title,
    target: form.category,
    content: form.summary,
    sido,
    sigungu,
    startAt: toUtcInstant(periodParts[0]),
    endAt: toUtcInstant(periodParts[1], true),
    url: form.url || null,
  };
}

function memberStatusLabel(status) {
  if (status === "ACTIVE") return "정상";
  if (status === "SUSPENDED") return "정지";
  if (status === "WITHDRAWN") return "탈퇴";
  return status || "확인 필요";
}

function toAdminMemberViewModel(item) {
  return {
    id: item.id || String(item.memberId),
    memberId: item.memberId,
    name: item.name || item.nickname || "이름 없음",
    nickname: item.nickname || item.name || "이름 없음",
    email: item.email || "",
    businesses: item.businesses ?? item.businessItems?.length ?? 0,
    status: memberStatusLabel(item.status),
    joinedAt: formatAdminDate(item.joinedAt),
    pointBalance: item.pointBalance ?? null,
    businessItems: Array.isArray(item.businessItems)
      ? item.businessItems.map((business) => ({
          id: business.id || String(business.businessId),
          name: business.name,
          address: business.address || "",
          category: business.category || "-",
          status: business.status || "운영 중",
          representative: Boolean(business.representative),
        }))
      : [],
  };
}

function toAdminBusinessViewModel(item) {
  return {
    id: item.id || String(item.businessId),
    businessId: item.businessId,
    name: item.name || "",
    owner: item.owner || item.ownerEmail || "",
    ownerEmail: item.ownerEmail || "",
    category: item.category || "-",
    status: item.status || "운영 중",
    representative: Boolean(item.representative),
    address: item.address || "",
    snsUrl: item.snsUrl || "",
    createdAt: formatAdminDate(item.createdAt),
  };
}

function formatManwon(value) {
  return `${Math.floor((Number(value) || 0) / 10000).toLocaleString()}만원`;
}

function formatAdminDateTime(value) {
  const date = new Date(value);
  if (!value || Number.isNaN(date.getTime())) return "-";
  return new Intl.DateTimeFormat("ko-KR", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(date);
}

function adminAiStatusLabel(status, refunded = false) {
  if (status === "COMPLETED") return "분석 완료";
  if (status === "PROCESSING") return "분석 중";
  if (status === "FAILED" && refunded) return "실패 · 환불";
  if (status === "FAILED") return "분석 실패";
  return "이용 내역";
}

function formatAdminPoint(value) {
  return `${Number(value || 0).toLocaleString()}P`;
}

export default function AdminPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const auth = useAuth();
  const page = getAdminPageFromPath(location.pathname) || "dashboard";
  const adminApiEnabled =
    canUseAdminApi() && auth.isAuthenticated && auth.hasRole("admin");
  const inquiryApiEnabled =
    canUseAdminInquiryApi() && auth.isAuthenticated && auth.hasRole("admin");
  const contentApiEnabled =
    canUseAdminContentApi() && auth.isAuthenticated && auth.hasRole("admin");
  const reportApiEnabled =
    canUseAdminReportApi() && auth.isAuthenticated && auth.hasRole("admin");
  const [query, setQuery] = useState("");
  const [selectedMember, setSelectedMember] = useState(null);
  const [selectedMemberBusinessId, setSelectedMemberBusinessId] =
    useState(null);
  const [selectedBusiness, setSelectedBusiness] = useState(null);
  const [notices, setNotices] = useState([]);
  const [faqs, setFaqs] = useState([]);
  const [benefits, setBenefits] = useState([]);
  const [adminDashboard, setAdminDashboard] = useState(null);
  const [adminDashboardStatus, setAdminDashboardStatus] = useState("idle");
  const [dashboardRefreshVersion, setDashboardRefreshVersion] = useState(0);
  const [adminMembers, setAdminMembers] = useState([]);
  const [adminBusinesses, setAdminBusinesses] = useState([]);
  const [inquiries, setInquiries] = useState([]);
  const [contentModal, setContentModal] = useState(null);
  const [selectedInquiry, setSelectedInquiry] = useState(null);
  const [boardItems, setBoardItems] = useState([]);
  const [reportPage, setReportPage] = useState(1);
  const [reportStatusFilter, setReportStatusFilter] = useState("all");
  const [reportPageInfo, setReportPageInfo] = useState(EMPTY_PAGE_INFO);
  const [memberPage, setMemberPage] = useState(1);
  const [memberStatus, setMemberStatus] = useState("all");
  const [memberPageInfo, setMemberPageInfo] = useState(EMPTY_PAGE_INFO);
  const [inquiryPage, setInquiryPage] = useState(1);
  const [inquiryQuery, setInquiryQuery] = useState("");
  const [inquiryStatus, setInquiryStatus] = useState("all");
  const [inquiryType, setInquiryType] = useState("all");
  const [inquiryPageInfo, setInquiryPageInfo] = useState(EMPTY_PAGE_INFO);

  const filteredMembers = useMemo(
    () =>
      adminMembers.filter(
        (item) =>
          !query ||
          item.name.includes(query) ||
          item.nickname.includes(query) ||
          item.email.includes(query),
      ),
    [adminMembers, query],
  );
  const displayedMembers =
    adminApiEnabled && page === "members" ? adminMembers : filteredMembers;

  const filteredInquiries = useMemo(
    () =>
      inquiries.filter((item) => {
        const text = `${item.title} ${item.content} ${item.writer} ${item.email}`;
        const matchesQuery =
          !inquiryQuery.trim() || text.includes(inquiryQuery.trim());
        const matchesStatus =
          inquiryStatus === "all" || item.status === inquiryStatus;
        const matchesType = inquiryType === "all" || item.type === inquiryType;
        return matchesQuery && matchesStatus && matchesType;
      }),
    [inquiries, inquiryQuery, inquiryStatus, inquiryType],
  );
  const displayedInquiries =
    inquiryApiEnabled && page === "inquiries" ? inquiries : filteredInquiries;

  const filteredBusinesses = useMemo(
    () =>
      adminBusinesses.filter(
        (item) =>
          !query || item.name.includes(query) || item.owner.includes(query),
      ),
    [adminBusinesses, query],
  );

  useEffect(() => {
    const nextPage = getAdminPageFromPath(location.pathname);
    if (!nextPage) {
      navigate(getAdminPathForPage("dashboard"), { replace: true });
      return;
    }
  }, [location.pathname, navigate]);

  useEffect(() => {
    let active = true;
    const timerId = window.setTimeout(() => {
      if (!active) return;
      if (!adminApiEnabled) {
        setAdminDashboard(null);
        setAdminBusinesses([]);
        setAdminDashboardStatus("unavailable");
        return;
      }

      setAdminDashboardStatus("loading");
      Promise.all([adminApi.getDashboard(), adminApi.getBusinesses()])
        .then(([dashboard, businesses]) => {
          if (!active) return;
          setAdminDashboard(dashboard || null);
          setAdminBusinesses(
            Array.isArray(businesses)
              ? businesses.map(toAdminBusinessViewModel)
              : [],
          );
          setAdminDashboardStatus("success");
        })
        .catch((error) => {
          if (!active) return;
          console.warn("[re:store] failed to load admin data", error);
          setAdminDashboard(null);
          setAdminBusinesses([]);
          setAdminDashboardStatus("error");
        });
    }, 0);

    return () => {
      active = false;
      window.clearTimeout(timerId);
    };
  }, [adminApiEnabled, dashboardRefreshVersion]);

  useEffect(() => {
    if (!adminApiEnabled || page !== "members") return undefined;
    let ignore = false;
    adminApi
      .getMembersPage(
        buildMemberSearchParams({
          page: memberPage,
          size: ADMIN_PAGE_SIZE,
          keyword: query,
          status: memberStatus,
        }),
      )
      .then((result) => {
        if (!ignore) {
          setAdminMembers(
            Array.isArray(result.items)
              ? result.items.map(toAdminMemberViewModel)
              : [],
          );
          setMemberPageInfo(result.pageInfo || EMPTY_PAGE_INFO);
        }
      })
      .catch(() => {
        if (!ignore) {
          setAdminMembers([]);
          setMemberPageInfo(EMPTY_PAGE_INFO);
        }
      });
    return () => {
      ignore = true;
    };
  }, [adminApiEnabled, memberPage, memberStatus, page, query]);

  useEffect(() => {
    if (!inquiryApiEnabled || page !== "inquiries") return undefined;
    let ignore = false;
    adminInquiryApi
      .listPage(
        buildInquirySearchParams({
          page: inquiryPage,
          size: ADMIN_PAGE_SIZE,
          keyword: inquiryQuery,
          status: inquiryStatus,
          type: inquiryType,
        }),
      )
      .then((result) => {
        if (!ignore) {
          setInquiries(
            Array.isArray(result.items)
              ? result.items.map(toAdminInquiryViewModel)
              : [],
          );
          setInquiryPageInfo(result.pageInfo || EMPTY_PAGE_INFO);
        }
      })
      .catch(() => {
        if (!ignore) {
          setInquiries([]);
          setInquiryPageInfo(EMPTY_PAGE_INFO);
        }
      });
    return () => {
      ignore = true;
    };
  }, [
    inquiryApiEnabled,
    inquiryPage,
    inquiryQuery,
    inquiryStatus,
    inquiryType,
    page,
  ]);

  useEffect(() => {
    if (!contentApiEnabled) return undefined;
    let active = true;
    Promise.all([
      adminContentApi.notices.list(),
      adminContentApi.faqs.list(),
      adminContentApi.benefits.list(),
    ])
      .then(([noticeItems, faqItems, benefitItems]) => {
        if (!active) return;
        setNotices(
          Array.isArray(noticeItems)
            ? noticeItems.map(toAdminNoticeViewModel)
            : [],
        );
        setFaqs(Array.isArray(faqItems) ? faqItems : []);
        setBenefits(
          Array.isArray(benefitItems)
            ? benefitItems.map(toAdminBenefitViewModel)
            : [],
        );
      })
      .catch((error) => {
        if (!active) return;
        console.error("관리자 콘텐츠 조회 실패", error);
        setNotices([]);
        setFaqs([]);
        setBenefits([]);
      });
    return () => {
      active = false;
    };
  }, [contentApiEnabled]);

  useEffect(() => {
    if (!reportApiEnabled || page !== "board") return undefined;
    let ignore = false;
    adminReportApi
      .listPage({
        page: reportPage,
        size: ADMIN_PAGE_SIZE,
        status: reportStatusFilter === "all" ? undefined : reportStatusFilter,
      })
      .then((result) => {
        if (!ignore) {
          setBoardItems(
            Array.isArray(result.items)
              ? result.items.map(toAdminReportViewModel)
              : [],
          );
          setReportPageInfo(result.pageInfo || EMPTY_PAGE_INFO);
        }
      })
      .catch((error) => {
        if (!ignore) {
          console.error("신고 목록 조회 실패", error);
          setBoardItems([]);
          setReportPageInfo(EMPTY_PAGE_INFO);
        }
      });
    return () => {
      ignore = true;
    };
  }, [reportApiEnabled, reportPage, reportStatusFilter, page]);

  const goAdmin = (next, options = {}) => {
    setQuery("");
    navigate(getAdminPathForPage(next), options);
  };

  const logout = () => {
    auth.logout().finally(() => {
      navigate("/login", { replace: true });
    });
  };

  const saveNotice = async (form) => {
    if (!contentApiEnabled) return;
    const payload = {
      type: form.type || "GENERAL",
      title: form.title,
      content: form.content,
      pinned: Boolean(form.pinned),
      startedAt: form.startedAt || null,
      endedAt: form.endedAt || null,
    };
    try {
      const saved = form.id
        ? await adminContentApi.notices.update(form.id, payload)
        : await adminContentApi.notices.create(payload);
      const view = toAdminNoticeViewModel(saved);
      setNotices((items) =>
        form.id
          ? items.map((item) => (item.id === form.id ? view : item))
          : [view, ...items],
      );
      setContentModal(null);
    } catch (error) {
      console.error(error);
      alert("공지사항 저장에 실패했습니다.");
    }
  };

  const deleteNotice = async (id) => {
    if (!window.confirm("공지사항을 삭제하시겠습니까?")) return;
    try {
      await adminContentApi.notices.remove(id);
      setNotices((items) => items.filter((item) => item.id !== id));
    } catch (error) {
      console.error(error);
      alert("공지사항 삭제에 실패했습니다.");
    }
  };

  const saveFaq = async (form) => {
    if (!contentApiEnabled) return;
    try {
      const payload = {
        title: form.title,
        content: form.content,
        displayOrder: form.displayOrder ?? 0,
        active: form.active ?? true,
      };
      const saved = form.id
        ? await adminContentApi.faqs.update(form.id, payload)
        : await adminContentApi.faqs.create(payload);
      setFaqs((items) =>
        form.id
          ? items.map((item) => (item.id === form.id ? saved : item))
          : [...items, saved],
      );
    } catch (error) {
      console.error(error);
      alert("FAQ 저장에 실패했습니다.");
    }
  };

  const deleteFaq = async (id) => {
    if (!window.confirm("정말 이 자주 묻는 질문을 삭제하시겠습니까?")) return;
    try {
      await adminContentApi.faqs.remove(id);
      setFaqs((items) => items.filter((item) => item.id !== id));
    } catch (error) {
      console.error(error);
      alert("FAQ 삭제에 실패했습니다.");
    }
  };

  const saveBenefit = async (form) => {
    if (!contentApiEnabled) return;
    try {
      const saved = form.id
        ? await adminContentApi.benefits.update(form.id, toBenefitPayload(form))
        : await adminContentApi.benefits.create(toBenefitPayload(form));
      const view = toAdminBenefitViewModel(saved);
      setBenefits((items) =>
        form.id
          ? items.map((item) => (item.id === form.id ? view : item))
          : [view, ...items],
      );
      setContentModal(null);
    } catch (error) {
      console.error(error);
      alert("정부 지원 혜택 저장에 실패했습니다.");
    }
  };

  const deleteBenefit = async (id) => {
    if (!window.confirm("정부 지원 혜택 게시글을 삭제하시겠습니까?")) return;
    try {
      await adminContentApi.benefits.remove(id);
      setBenefits((items) => items.filter((item) => item.id !== id));
    } catch (error) {
      console.error(error);
      alert("정부 지원 혜택 삭제에 실패했습니다.");
    }
  };

  const answerInquiry = async (id, status, answer) => {
    if (inquiryApiEnabled) {
      try {
        const updated = await adminInquiryApi.answer(id, {
          status: INQUIRY_STATUS_VALUES[status] || "PENDING",
          answer,
        });
        setInquiries((items) =>
          items.map((item) =>
            item.id === id ? toAdminInquiryViewModel(updated) : item,
          ),
        );
        setSelectedInquiry(null);
      } catch {
        alert("문의 답변 저장에 실패했습니다.");
      }
      return;
    }
    alert("문의 답변 기능을 현재 사용할 수 없습니다.");
  };

  const maskEmail = (email = "") => {
    const [id = "", domain = ""] = email.split("@");
    return `${id.slice(0, 2)}***@${domain}`;
  };

  const getMemberBusinesses = (member) =>
    member.businessItems?.length
      ? member.businessItems
      : adminBusinesses.filter((business) => business.owner === member.name);
  const getMemberPointBalance = (member) => {
    if (member.pointBalance !== undefined && member.pointBalance !== null) {
      return `${Number(member.pointBalance || 0).toLocaleString()}P`;
    }
    return "-";
  };

  const updateReportAction = async (id, status, actionType, actionMemo) => {
    if (!reportApiEnabled) {
      alert("신고 처리 기능을 현재 사용할 수 없습니다.");
      return;
    }
    try {
      await adminReportApi.process(id, { status, actionType, actionMemo });
      setBoardItems((items) =>
        items.map((item) =>
          item.id === id
            ? {
                ...item,
                status: REPORT_STATUS_LABELS[status] || status,
                rawStatus: status,
                action: actionMemo,
              }
            : item,
        ),
      );
    } catch (error) {
      console.error("신고 처리 실패", error);
      const statusCode =
        error?.response?.status ??
        (typeof error?.message === "string" &&
        error.message.match(/status code (\d+)/)?.[1]
          ? Number(error.message.match(/status code (\d+)/)[1])
          : null);
      if (statusCode === 409) {
        alert("이미 처리된 신고입니다.");
      } else {
        alert("신고 처리에 실패했습니다.");
      }
    }
  };

  const goToCommunityPost = (item) => {
    if (!item.linkedPostId) {
      alert("삭제되었거나 연결된 게시글을 찾을 수 없습니다.");
      return;
    }
    navigate(`/community?tab=${item.boardTab}&postId=${item.linkedPostId}`);
  };

  const modals = (
    <AdminPageModals
      answerInquiry={answerInquiry}
      contentModal={contentModal}
      saveBenefit={saveBenefit}
      saveNotice={saveNotice}
      selectedBusiness={selectedBusiness}
      selectedInquiry={selectedInquiry}
      setContentModal={setContentModal}
      setSelectedBusiness={setSelectedBusiness}
      setSelectedInquiry={setSelectedInquiry}
    />
  );

  return (
    <AdminLayoutShell
      goAdmin={goAdmin}
      logout={logout}
      menuItems={menuItems}
      modals={modals}
      navigate={navigate}
      page={page}
    >
      {page === "dashboard" && (
        <>
          <PageTitle
            title="관리자 대시보드"
            subtitle="회원·사업장·AI 분석·Point 운영 현황을 실제 서비스 데이터로 확인합니다."
          />

          {adminDashboardStatus === "error" && (
            <Panel
              title="운영 현황을 불러오지 못했습니다."
              action={
                <button
                  type="button"
                  onClick={() =>
                    setDashboardRefreshVersion((value) => value + 1)
                  }
                >
                  다시 불러오기
                </button>
              }
            >
              <p className="admin-empty-text">
                잠시 후 다시 시도해 주세요. 임의 운영 데이터로 대체하지
                않습니다.
              </p>
            </Panel>
          )}

          <section className="admin-kpis six">
            <Kpi
              label="전체 회원"
              value={
                adminDashboard
                  ? `${Number(adminDashboard.totalMembers || 0).toLocaleString()}명`
                  : "-"
              }
              note={
                adminDashboard
                  ? `오늘 가입 ${Number(adminDashboard.todayJoinedMembers || 0).toLocaleString()}명`
                  : "조회할 수 없음"
              }
            />
            <Kpi
              label="등록 사업장"
              value={
                adminDashboard
                  ? `${Number(adminDashboard.totalBusinesses || 0).toLocaleString()}개`
                  : "-"
              }
              note="삭제 제외"
            />
            <Kpi
              label="AI 분석 누적"
              value={
                adminDashboard
                  ? `${Number(adminDashboard.totalAiAnalyses || 0).toLocaleString()}건`
                  : "-"
              }
              note="진단 + 성과 확인"
            />
            <Kpi
              label="분석 실패"
              value={
                adminDashboard
                  ? `${Number(adminDashboard.failedAiAnalyses || 0).toLocaleString()}건`
                  : "-"
              }
              note="환불 상태 별도 확인"
            />
            <Kpi
              label="상권분석"
              value={
                adminDashboard
                  ? `${Number(adminDashboard.totalMarketAnalyses || 0).toLocaleString()}건`
                  : "-"
              }
              note="저장 결과 기준"
            />
            <Kpi
              label="문의 처리 대기"
              value={
                adminDashboard
                  ? `${Number(adminDashboard.pendingInquiries || 0).toLocaleString()}건`
                  : "-"
              }
              note="답변 완료 제외"
            />
          </section>

          <div className="admin-grid two">
            <Panel title="AI 분석 운영 현황">
              <SimpleRows
                rows={[
                  [
                    "분석 완료",
                    `${Number(adminDashboard?.completedAiAnalyses || 0).toLocaleString()}건`,
                  ],
                  [
                    "분석 진행 중",
                    `${Number(adminDashboard?.processingAiAnalyses || 0).toLocaleString()}건`,
                  ],
                  [
                    "분석 실패",
                    `${Number(adminDashboard?.failedAiAnalyses || 0).toLocaleString()}건`,
                  ],
                  [
                    "상권분석 생성",
                    `${Number(adminDashboard?.totalMarketAnalyses || 0).toLocaleString()}건`,
                  ],
                ]}
              />
            </Panel>
            <Panel title="Point 운영 현황">
              <SimpleRows
                rows={[
                  [
                    "누적 충전",
                    formatAdminPoint(adminDashboard?.totalChargedPoints),
                  ],
                  [
                    "누적 사용",
                    formatAdminPoint(adminDashboard?.totalUsedPoints),
                  ],
                  [
                    "누적 환불",
                    formatAdminPoint(adminDashboard?.totalRefundedPoints),
                  ],
                  ["결제 승인", formatManwon(adminDashboard?.paymentAmount)],
                ]}
              />
            </Panel>
          </div>

          <Panel title="최근 AI 처리 현황">
            {Array.isArray(adminDashboard?.recentAiActivities) &&
            adminDashboard.recentAiActivities.length > 0 ? (
              <DataTable
                className="admin-ai-activity-table"
                headers={[
                  "요청 일시",
                  "기능",
                  "사업장",
                  "분석명",
                  "처리 결과",
                  "Point",
                ]}
                rows={adminDashboard.recentAiActivities.map((item) => [
                  formatAdminDateTime(item.requestedAt),
                  item.featureName || "AI 서비스",
                  item.businessName || "-",
                  item.analysisName || "-",
                  adminAiStatusLabel(item.status, item.pointRefunded),
                  item.pointRefunded
                    ? `${formatAdminPoint(item.pointCost)} 환불`
                    : formatAdminPoint(item.pointCost),
                ])}
              />
            ) : (
              <p className="admin-empty-text">최근 AI 처리 내역이 없습니다.</p>
            )}
          </Panel>

          <div className="admin-grid two">
            <Panel title="최근 가입 회원">
              {Array.isArray(adminDashboard?.recentMembers) &&
              adminDashboard.recentMembers.length > 0 ? (
                <SimpleRows
                  rows={adminDashboard.recentMembers.map((member) => [
                    member.nickname || member.name || "회원",
                    member.email || "-",
                    memberStatusLabel(member.status),
                  ])}
                />
              ) : (
                <p className="admin-empty-text">최근 가입 회원이 없습니다.</p>
              )}
            </Panel>
            <Panel title="최근 등록 사업장">
              {Array.isArray(adminDashboard?.recentBusinesses) &&
              adminDashboard.recentBusinesses.length > 0 ? (
                <SimpleRows
                  rows={adminDashboard.recentBusinesses.map((business) => [
                    business.name || "사업장명 미확인",
                    business.owner || business.ownerEmail || "-",
                    business.category || "-",
                  ])}
                />
              ) : (
                <p className="admin-empty-text">최근 등록 사업장이 없습니다.</p>
              )}
            </Panel>
          </div>

          <Panel title="운영 바로가기">
            <div className="admin-quick-grid">
              <button onClick={() => goAdmin("notices")}>공지 등록</button>
              <button onClick={() => goAdmin("benefits")}>
                지원 혜택 등록
              </button>
              <button onClick={() => goAdmin("inquiries")}>문의 답변</button>
              <button onClick={() => goAdmin("points")}>
                포인트 내역 확인
              </button>
            </div>
          </Panel>
        </>
      )}

      {page === "members" && (
        <>
          <PageTitle
            title="회원 관리"
            subtitle="회원 정보는 최소 항목만 확인하고, 등록 사업장 운영 정보 중심으로 조회합니다."
          />
          <section className="admin-toolbar">
            <input
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setMemberPage(1);
              }}
              placeholder="이름, 닉네임 또는 이메일 검색"
            />
            <select
              value={memberStatus}
              onChange={(event) => {
                setMemberStatus(event.target.value);
                setMemberPage(1);
              }}
            >
              <option value="all">전체 상태</option>
              <option value="정상">정상</option>
              <option value="정지">정지</option>
              <option value="탈퇴">탈퇴</option>
            </select>
            <button type="button" onClick={() => setQuery(query.trim())}>
              검색
            </button>
          </section>
          <Panel
            title={`회원 목록 ${
              adminApiEnabled && page === "members"
                ? memberPageInfo.totalElements
                : displayedMembers.length
            }건`}
          >
            <div className="admin-list member-list">
              {displayedMembers.map((member) => {
                const opened = selectedMember?.id === member.id;
                const memberBusinesses = getMemberBusinesses(member);
                return (
                  <article
                    className={`admin-member-card ${opened ? "open" : ""}`}
                    key={member.id}
                  >
                    <div className="admin-list-row">
                      <div>
                        <b>{member.nickname}</b>
                        <small>
                          {member.name} · {maskEmail(member.email)}
                        </small>
                      </div>
                      <span>사업장 {member.businesses}개</span>
                      <span>계정 포인트 {getMemberPointBalance(member)}</span>
                      <span>{member.status}</span>
                      <span>{member.joinedAt}</span>
                      <button
                        onClick={() => {
                          setSelectedMember(opened ? null : member);
                          setSelectedMemberBusinessId(null);
                        }}
                      >
                        {opened ? "접기" : "상세 조회"}
                      </button>
                    </div>
                    {opened && (
                      <div className="admin-member-expand">
                        <div className="admin-privacy-note">
                          개인 연락처, 주소, 민감 정보는 표시하지 않고 서비스
                          운영에 필요한 계정 포인트와 사업장 기본 정보만
                          표시합니다.
                        </div>
                        <div className="admin-member-business-list">
                          {memberBusinesses.map((business) => {
                            const detailOpen =
                              selectedMemberBusinessId === business.id;
                            return (
                              <section
                                className="admin-member-business"
                                key={business.id}
                              >
                                <div>
                                  <b>{business.name}</b>
                                  <small>
                                    {business.address || "주소 미입력"}
                                  </small>
                                </div>
                                <button
                                  onClick={() =>
                                    setSelectedMemberBusinessId(
                                      detailOpen ? null : business.id,
                                    )
                                  }
                                >
                                  {detailOpen ? "닫기" : "사업장 상세보기"}
                                </button>
                                {detailOpen && (
                                  <div className="admin-business-safe-detail">
                                    <p>
                                      <span>사업장 정보</span>
                                      <b>{business.name}</b>
                                    </p>
                                    <p>
                                      <span>사업장 주소</span>
                                      <b>{business.address || "주소 미입력"}</b>
                                    </p>
                                  </div>
                                )}
                              </section>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
            {adminApiEnabled && page === "members" && (
              <div className="admin-pagination">
                <button
                  type="button"
                  disabled={memberPageInfo.first}
                  onClick={() => setMemberPage((prev) => Math.max(prev - 1, 1))}
                >
                  이전
                </button>
                <span>
                  {memberPageInfo.page} / {memberPageInfo.totalPages}
                </span>
                <button
                  type="button"
                  disabled={
                    memberPageInfo.last || memberPageInfo.totalElements === 0
                  }
                  onClick={() =>
                    setMemberPage((prev) =>
                      Math.min(prev + 1, memberPageInfo.totalPages),
                    )
                  }
                >
                  다음
                </button>
              </div>
            )}
          </Panel>
        </>
      )}

      {page === "businesses" && (
        <>
          <PageTitle
            title="사업장 관리"
            subtitle="등록된 사업장과 홍보용 SNS 정보를 확인합니다."
          />
          <Toolbar
            value={query}
            onChange={setQuery}
            placeholder="사업장명 또는 대표자 검색"
          />
          <Panel title={`사업장 목록 ${filteredBusinesses.length}건`}>
            <div className="admin-list">
              {filteredBusinesses.map((item) => (
                <div className="admin-list-row" key={item.id}>
                  <div>
                    <b>{item.name}</b>
                    <small>{item.id}</small>
                  </div>
                  <span>{item.owner}</span>
                  <span>{item.category}</span>
                  <span>{item.status}</span>
                  <button onClick={() => setSelectedBusiness(item)}>
                    상세 조회
                  </button>
                </div>
              ))}
            </div>
          </Panel>
        </>
      )}

      {page === "diagnoses" && (
        <>
          <PageTitle
            title="AI 진단 관리"
            subtitle="진단 이력과 AI 응답 점수를 조회합니다."
          />
          <Toolbar
            value={query}
            onChange={setQuery}
            placeholder="사업장 번호 또는 회원명 검색"
          />
          <Panel title="AI 진단 이력">
            <DataTable
              headers={[
                "진단 ID",
                "생성일",
                "사업장",
                "회원",
                "목적",
                "AI 점수",
                "프롬프트",
              ]}
              rows={[]}
            />
          </Panel>
        </>
      )}

      {page === "marketData" && <AdminMarketDataPage />}

      <AdminPointPage
        page={page}
        Kpi={Kpi}
        Panel={Panel}
        DataTable={DataTable}
        apiEnabled={adminApiEnabled}
      />

      {page === "notices" && (
        <AdminNoticePage
          page={page}
          notices={notices}
          saveNotice={saveNotice}
          deleteNotice={deleteNotice}
          faqs={faqs}
          saveFaq={saveFaq}
          deleteFaq={deleteFaq}
        />
      )}

      {page === "benefits" && (
        <AdminBenefitsPage
          page={page}
          benefits={benefits}
          saveBenefit={saveBenefit}
          deleteBenefit={deleteBenefit}
        />
      )}

      {page === "inquiries" && (
        <>
          <PageTitle
            title="고객 문의 관리"
            subtitle="비회원과 회원이 남긴 문의를 확인하고 답변합니다."
          />
          <section className="admin-kpis">
            <Kpi
              label="전체 문의"
              value={`${
                inquiryApiEnabled && page === "inquiries"
                  ? inquiryPageInfo.totalElements
                  : displayedInquiries.length
              }건`}
              note="저장된 문의"
            />
            <Kpi
              label="신규 접수"
              value={`${inquiries.filter((item) => item.status === "접수").length}건`}
              note="답변 필요"
            />
            <Kpi
              label="처리 중"
              value={`${inquiries.filter((item) => item.status === "처리 중").length}건`}
              note="담당자 확인 중"
            />
            <Kpi
              label="답변 완료"
              value={`${inquiries.filter((item) => item.status === "답변 완료").length}건`}
              note="사용자 확인 가능"
            />
          </section>
          <section className="admin-toolbar">
            <input
              value={inquiryQuery}
              onChange={(event) => {
                setInquiryQuery(event.target.value);
                setInquiryPage(1);
              }}
              placeholder="제목, 내용, 작성자, 이메일 검색"
            />
            <select
              value={inquiryStatus}
              onChange={(event) => {
                setInquiryStatus(event.target.value);
                setInquiryPage(1);
              }}
            >
              <option value="all">전체 상태</option>
              <option value="접수">접수</option>
              <option value="처리 중">처리 중</option>
              <option value="답변 완료">답변 완료</option>
            </select>
            <select
              value={inquiryType}
              onChange={(event) => {
                setInquiryType(event.target.value);
                setInquiryPage(1);
              }}
            >
              <option value="all">전체 유형</option>
              <option value="가입 전 문의">가입 전 문의</option>
              <option value="서비스 이용">서비스 이용</option>
              <option value="포인트·결제">포인트·결제</option>
              <option value="장부·데이터 연동">장부·데이터 연동</option>
              <option value="AI 진단">AI 진단</option>
              <option value="커뮤니티 신고">커뮤니티 신고</option>
              <option value="기타">기타</option>
            </select>
            <button
              type="button"
              onClick={() => setInquiryQuery(inquiryQuery.trim())}
            >
              검색
            </button>
          </section>
          <Panel
            title={`문의 목록 ${
              inquiryApiEnabled && page === "inquiries"
                ? inquiryPageInfo.totalElements
                : displayedInquiries.length
            }건`}
          >
            <div className="admin-inquiry-list">
              {displayedInquiries.map((item) => (
                <article key={item.id}>
                  <div>
                    <span>{item.member ? "회원" : "비회원"}</span>
                    <b>{item.title}</b>
                    <small>
                      {item.writer} · {item.email} · {item.createdAt}
                    </small>
                  </div>
                  <p>{item.content}</p>
                  <em className={`admin-status ${item.status}`}>
                    {item.status}
                  </em>
                  <button onClick={() => setSelectedInquiry(item)}>
                    확인·답변
                  </button>
                </article>
              ))}
            </div>
            {inquiryApiEnabled && page === "inquiries" && (
              <div className="admin-pagination">
                <button
                  type="button"
                  disabled={inquiryPageInfo.first}
                  onClick={() =>
                    setInquiryPage((prev) => Math.max(prev - 1, 1))
                  }
                >
                  이전
                </button>
                <span>
                  {inquiryPageInfo.page} / {inquiryPageInfo.totalPages}
                </span>
                <button
                  type="button"
                  disabled={
                    inquiryPageInfo.last || inquiryPageInfo.totalElements === 0
                  }
                  onClick={() =>
                    setInquiryPage((prev) =>
                      Math.min(prev + 1, inquiryPageInfo.totalPages),
                    )
                  }
                >
                  다음
                </button>
              </div>
            )}
          </Panel>
        </>
      )}

      {page === "board" && (
        <>
          <PageTitle
            title="신고 관리"
            subtitle="게시글과 댓글 신고를 검토하고 관리자 조치를 남깁니다."
          />
          <section className="admin-kpis report-summary">
            <Kpi
              label="검토 필요"
              value={`${boardItems.filter((item) => item.status !== "처리 완료" && item.status !== "반려").length}건`}
              note="관리자 조치 필요"
            />
            <Kpi
              label="반려"
              value={`${boardItems.filter((item) => item.status === "반려").length}건`}
              note="검토 후 반려됨"
            />
            <Kpi
              label="처리 완료"
              value={`${boardItems.filter((item) => item.status === "처리 완료").length}건`}
              note="조치 완료"
            />
          </section>
          <Panel
            title={`게시글/댓글 신고 목록 ${
              reportApiEnabled && page === "board"
                ? reportPageInfo.totalElements
                : boardItems.length
            }건`}
            action={
              <select
                className="admin-report-filter"
                value={reportStatusFilter}
                onChange={(event) => {
                  setReportStatusFilter(event.target.value);
                  setReportPage(1);
                }}
              >
                <option value="all">전체 상태</option>
                <option value="PENDING">검토 필요</option>
                <option value="RESOLVED">처리 완료</option>
                <option value="REJECTED">반려</option>
              </select>
            }
          >
            <div className="admin-report-list">
              {boardItems.map((item) => (
                <article key={item.id}>
                  <div>
                    <span>{item.targetType}</span>
                    <button
                      type="button"
                      className="admin-report-title-link"
                      onClick={() => goToCommunityPost(item)}
                      disabled={!item.linkedPostId}
                    >
                      {item.title}
                    </button>
                    <small>{item.createdAt || "2026.06.11"}</small>
                  </div>
                  <p>
                    <b>신고자</b>
                    {item.reporter || "-"}
                    {item.targetMember ? ` → ${item.targetMember}` : ""}
                  </p>
                  <p>
                    <b>신고 사유</b>
                    {item.reason || "확인 필요"}
                  </p>
                  <em className={`admin-status ${item.status}`}>
                    {item.status}
                  </em>
                  {item.status === "검토 필요" ? (
                    <div className="admin-report-actions">
                      <button
                        onClick={() =>
                          updateReportAction(
                            item.id,
                            "RESOLVED",
                            "DELETE",
                            "삭제 처리",
                          )
                        }
                      >
                        삭제
                      </button>
                      <button
                        onClick={() =>
                          updateReportAction(
                            item.id,
                            "REJECTED",
                            "REJECT",
                            "반려",
                          )
                        }
                      >
                        반려
                      </button>
                    </div>
                  ) : (
                    <span className="admin-report-processed-note">
                      처리 완료
                    </span>
                  )}
                  <strong>{item.action || "미조치"}</strong>
                </article>
              ))}
            </div>
            {reportApiEnabled && page === "board" && (
              <div className="admin-pagination">
                <button
                  type="button"
                  disabled={reportPageInfo.first}
                  onClick={() => setReportPage((prev) => Math.max(prev - 1, 1))}
                >
                  이전
                </button>
                <span>
                  {reportPageInfo.page} / {reportPageInfo.totalPages}
                </span>
                <button
                  type="button"
                  disabled={
                    reportPageInfo.last || reportPageInfo.totalElements === 0
                  }
                  onClick={() =>
                    setReportPage((prev) =>
                      Math.min(prev + 1, reportPageInfo.totalPages),
                    )
                  }
                >
                  다음
                </button>
              </div>
            )}
          </Panel>
        </>
      )}
    </AdminLayoutShell>
  );
}
