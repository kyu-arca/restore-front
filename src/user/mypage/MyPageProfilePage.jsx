import { useEffect, useMemo, useState } from "react";
import { useAuth } from "@/auth/auth-context";
import { normalizePhoneNumber } from "../../common/format";
import { writeStorage } from "../../common/storage";
import mypageApi, { canUseMypageApi } from "./mypageApi";
import { mypageStatusMessage } from "./mypageUiData";

const MOCK_ACCOUNT_PASSWORD = "1234";
const RESERVED_NICKNAMES = new Set([
  "관리자",
  "admin",
  "운영자",
  "restore",
  "re:store",
]);
const SOCIAL_PROVIDERS = [
  {
    provider: "KAKAO",
    mockName: "Kakao",
    logo: "카카오",
    cssProvider: "Kakao",
    title: "카카오 로그인",
    label: "카카오",
  },
  {
    provider: "NAVER",
    mockName: "Naver",
    logo: "NAVER",
    cssProvider: "Naver",
    title: "네이버 로그인",
    label: "네이버",
  },
];

function normalizeSocialProvider(provider) {
  const value = String(provider || "")
    .trim()
    .toUpperCase();
  if (value === "KAKAO") return "KAKAO";
  if (value === "NAVER") return "NAVER";
  return "";
}

function toSocialAccountList(connections = []) {
  return connections
    .map((provider) => normalizeSocialProvider(provider))
    .filter(Boolean)
    .map((provider) => ({ provider }));
}

export default function AccountProfileScreen({ ctx }) {
  const auth = useAuth();
  const { Screen, account, setAccount, showMessage, page, go } = ctx;
  const apiEnabled = canUseMypageApi() && !auth.isMock;

  const [verified, setVerified] = useState(false);
  const [verifyPassword, setVerifyPassword] = useState("");
  const [verifyError, setVerifyError] = useState("");
  const [verifyingPassword, setVerifyingPassword] = useState(false);
  const [activeTab, setActiveTab] = useState("profile");
  const [profileEditing, setProfileEditing] = useState(false);
  const [consentDetailOpen, setConsentDetailOpen] = useState(false);
  const [nicknameCheck, setNicknameCheck] = useState("idle");
  const [currentNickname, setCurrentNickname] = useState(
    account.nickname || "",
  );
  const [phoneCheck, setPhoneCheck] = useState(
    account.phone ? "verified" : "idle",
  );
  const [currentPhoneNumber, setCurrentPhoneNumber] = useState(() =>
    normalizePhoneNumber(account.phone || ""),
  );
  const [currentMarketingConsent, setCurrentMarketingConsent] = useState(() =>
    Boolean(account.marketingConsent),
  );
  const [saveStatus, setSaveStatus] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileImageStatus, setProfileImageStatus] = useState("");
  const [uploadingProfileImage, setUploadingProfileImage] = useState(false);
  const [passwordForm, setPasswordForm] = useState({
    current: "",
    next: "",
    confirm: "",
  });
  const [passwordError, setPasswordError] = useState("");
  const [changingPassword, setChangingPassword] = useState(false);
  const [socialAccounts, setSocialAccounts] = useState(() =>
    toSocialAccountList(account.socialConnections || []),
  );
  const [socialLoading, setSocialLoading] = useState(false);
  const [socialActionProvider, setSocialActionProvider] = useState("");
  const [socialMessage, setSocialMessage] = useState("");

  const profileFields = useMemo(
    () => [
      { label: "LEGAL NAME", title: "이름", value: account.name, lock: true },
      {
        label: "EMAIL ADDRESS",
        title: "이메일",
        value: account.email,
        lock: true,
      },
      { label: "NICKNAME", title: "닉네임", value: account.nickname },
      {
        label: "CONTACT NUMBER",
        title: "연락처",
        value: account.phone || "등록된 연락처 없음",
      },
    ],
    [account.email, account.name, account.nickname, account.phone],
  );

  useEffect(() => {
    if (!verified || activeTab !== "profile" || !apiEnabled) return undefined;

    let active = true;
    async function loadSocialAccounts() {
      await Promise.resolve();
      if (!active) return;

      setSocialLoading(true);
      setSocialMessage("");

      try {
        const accounts = await mypageApi.getSocialAccounts();
        if (!active) return;
        setSocialAccounts(Array.isArray(accounts) ? accounts : []);
      } catch {
        if (active) setSocialMessage("소셜 계정 정보를 불러오지 못했습니다.");
      } finally {
        if (active) setSocialLoading(false);
      }
    }

    void loadSocialAccounts();

    return () => {
      active = false;
    };
  }, [activeTab, apiEnabled, verified]);

  const handleVerify = async (event) => {
    event.preventDefault();
    const normalized = verifyPassword.trim();

    if (!normalized) {
      setVerifyError("비밀번호를 입력해 주세요.");
      return;
    }

    if (auth.isMock) {
      if (normalized !== MOCK_ACCOUNT_PASSWORD) {
        setVerifyError("mock 계정은 1234로 확인할 수 있습니다.");
        return;
      }

      setVerified(true);
      setVerifyPassword("");
      setVerifyError("");
      return;
    }

    const email = auth.member?.email || account.email;
    if (!email || !apiEnabled) {
      setVerifyError(
        "비밀번호 확인을 사용할 수 없습니다. 잠시 후 다시 시도해 주세요.",
      );
      return;
    }

    setVerifyingPassword(true);
    setVerifyError("");

    try {
      await auth.login({ email, password: normalized });
      setVerified(true);
      setVerifyPassword("");
    } catch {
      setVerifyError("비밀번호가 일치하지 않습니다.");
    } finally {
      setVerifyingPassword(false);
    }
  };

  const updateAccountField = (field, value) => {
    setSaveStatus("");
    if (field === "nickname") setNicknameCheck("idle");
    if (field === "phone") setPhoneCheck("idle");
    setAccount((prev) => ({ ...prev, [field]: value }));
  };

  const handleNicknameCheck = async () => {
    const nickname = account.nickname.trim();
    if (nickname.length < 2) {
      setNicknameCheck("error");
      return;
    }
    if (nickname === currentNickname) {
      setNicknameCheck("checked");
      return;
    }
    if (apiEnabled) {
      setNicknameCheck("checking");
      try {
        const exists = await mypageApi.checkNicknameExists(nickname);
        setNicknameCheck(exists ? "taken" : "checked");
      } catch {
        setNicknameCheck("error");
        setSaveStatus("닉네임 중복 확인에 실패했습니다.");
      }
      return;
    }
    if (RESERVED_NICKNAMES.has(nickname.toLowerCase())) {
      setNicknameCheck("taken");
      return;
    }
    setNicknameCheck("checked");
  };

  const handlePhoneVerify = () => {
    const normalizedPhone = normalizePhoneNumber(account.phone);
    const isValidPhone =
      !normalizedPhone || /^01\d{8,9}$/.test(normalizedPhone);
    setPhoneCheck(isValidPhone ? "verified" : "error");
  };

  const handleProfileSave = async (event) => {
    event.preventDefault();
    const nextNickname = account.nickname.trim();
    const nextPhoneNumber = normalizePhoneNumber(account.phone);
    const nextMarketingConsent = Boolean(account.marketingConsent);
    const nicknameChanged = nextNickname !== currentNickname;
    const phoneChanged = nextPhoneNumber !== currentPhoneNumber;
    const marketingConsentChanged =
      nextMarketingConsent !== currentMarketingConsent;

    if (nicknameChanged && nicknameCheck !== "checked") {
      setSaveStatus("닉네임 중복 확인을 먼저 진행해 주세요.");
      return;
    }

    if (phoneChanged && phoneCheck !== "verified") {
      setSaveStatus("연락처 형식 확인을 먼저 진행해 주세요.");
      return;
    }

    setSavingProfile(true);
    setSaveStatus("");

    try {
      if (apiEnabled) {
        let updatedMember = null;
        if (nicknameChanged) {
          updatedMember = await mypageApi.updateNickname(nextNickname);
        }
        if (phoneChanged) {
          updatedMember = await mypageApi.updatePhoneNumber(
            nextPhoneNumber || null,
          );
        }
        if (marketingConsentChanged) {
          updatedMember =
            await mypageApi.updateMarketingConsent(nextMarketingConsent);
        }
        let refreshedMember = null;
        try {
          refreshedMember = await auth.refreshMember?.();
        } catch {
          refreshedMember = null;
        }

        const nextMember = refreshedMember || updatedMember || {};
        const updatedNickname = nextMember.nickname || nextNickname;
        const updatedPhoneNumber =
          nextMember.phone || nextMember.phoneNumber || nextPhoneNumber;
        const updatedMarketingConsent =
          nextMember.marketingConsent ?? nextMarketingConsent;
        setAccount((prev) => ({
          ...prev,
          email: nextMember.email || prev.email,
          name: nextMember.name || prev.name,
          nickname: updatedNickname,
          phone: updatedPhoneNumber || "",
          marketingConsent: updatedMarketingConsent,
        }));
        setCurrentNickname(updatedNickname);
        setCurrentPhoneNumber(normalizePhoneNumber(updatedPhoneNumber));
        setCurrentMarketingConsent(Boolean(updatedMarketingConsent));
        if (!refreshedMember) {
          auth.updateMember?.({
            ...(updatedMember || {}),
            nickname: updatedNickname,
            phone: updatedPhoneNumber || "",
            marketingConsent: updatedMarketingConsent,
          });
        }
        writeStorage("restore-nickname", updatedNickname);
      } else {
        writeStorage("restore-nickname", nextNickname || "리본사장");
        setCurrentPhoneNumber(nextPhoneNumber);
        setCurrentMarketingConsent(nextMarketingConsent);
      }
      setNicknameCheck("checked");
      setPhoneCheck("verified");
      setSaveStatus("개인정보 수정 내용이 저장되었습니다.");
      setProfileEditing(false);
      showMessage?.("개인정보가 수정되었습니다.");
    } catch {
      setSaveStatus("개인정보 저장에 실패했습니다. 입력 정보를 확인해 주세요.");
    } finally {
      setSavingProfile(false);
    }
  };

  const handleProfileImageChange = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";

    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setProfileImageStatus("이미지 파일만 업로드할 수 있습니다.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setProfileImageStatus("프로필 이미지는 5MB 이하로 업로드해 주세요.");
      return;
    }
    if (!apiEnabled) {
      setProfileImageStatus(
        "프로필 이미지는 실제 계정에서만 변경할 수 있습니다.",
      );
      return;
    }

    setUploadingProfileImage(true);
    setProfileImageStatus("");

    try {
      const updatedMember = await mypageApi.uploadProfileImage(file);
      let refreshedMember = null;
      try {
        refreshedMember = await auth.refreshMember?.();
      } catch {
        refreshedMember = null;
      }

      if (!refreshedMember) {
        auth.updateMember?.(updatedMember || {});
      }
      setProfileImageStatus("프로필 이미지가 변경되었습니다.");
      showMessage?.("프로필 이미지가 변경되었습니다.");
    } catch {
      setProfileImageStatus("프로필 이미지 변경에 실패했습니다.");
    } finally {
      setUploadingProfileImage(false);
    }
  };

  const handlePasswordSave = async (event) => {
    event.preventDefault();
    setPasswordError("");

    if (!passwordForm.current || !passwordForm.next || !passwordForm.confirm) {
      setPasswordError("모든 비밀번호 항목을 입력해 주세요.");
      return;
    }

    if (passwordForm.next.length < 8) {
      setPasswordError("새 비밀번호는 8자 이상으로 입력해 주세요.");
      return;
    }

    if (passwordForm.next !== passwordForm.confirm) {
      setPasswordError("새 비밀번호와 확인값이 일치하지 않습니다.");
      return;
    }

    setChangingPassword(true);

    try {
      if (apiEnabled) {
        await mypageApi.changePassword(
          passwordForm.current,
          passwordForm.next,
          passwordForm.confirm,
        );
      }
      setPasswordForm({ current: "", next: "", confirm: "" });
      showMessage?.("비밀번호가 변경되었습니다.");
    } catch {
      setPasswordError("현재 비밀번호를 확인한 뒤 다시 시도해 주세요.");
    } finally {
      setChangingPassword(false);
    }
  };

  const toggleSocial = async (provider) => {
    const normalizedProvider = normalizeSocialProvider(provider);
    if (!normalizedProvider) return;

    const providerInfo =
      SOCIAL_PROVIDERS.find((item) => item.provider === normalizedProvider) ||
      SOCIAL_PROVIDERS[0];
    const connected = socialAccounts.some(
      (item) => normalizeSocialProvider(item.provider) === normalizedProvider,
    );

    if (!apiEnabled) {
      const currentConnections = account.socialConnections || [];
      const nextConnections = connected
        ? currentConnections.filter(
            (item) => normalizeSocialProvider(item) !== normalizedProvider,
          )
        : [...currentConnections, providerInfo.mockName];
      setSocialAccounts(toSocialAccountList(nextConnections));
      setAccount((prev) => ({
        ...prev,
        socialConnections: nextConnections,
      }));
      return;
    }

    setSocialActionProvider(normalizedProvider);
    setSocialMessage("");

    try {
      if (connected) {
        await mypageApi.unlinkSocialAccount(normalizedProvider);
        setSocialAccounts((prev) =>
          prev.filter(
            (item) =>
              normalizeSocialProvider(item.provider) !== normalizedProvider,
          ),
        );
        setSocialMessage(`${providerInfo.label} 연동을 해제했습니다.`);
        showMessage?.(`${providerInfo.label} 연동을 해제했습니다.`);
        return;
      }

      window.location.assign(mypageApi.getSocialLinkUrl(normalizedProvider));
    } catch {
      setSocialMessage(
        connected
          ? `${providerInfo.label} 연동 해제에 실패했습니다.`
          : `${providerInfo.label} 연동을 시작하지 못했습니다.`,
      );
    } finally {
      setSocialActionProvider("");
    }
  };

  const statusMessage = mypageStatusMessage;

  return (
    <>
      {page === "account-profile" && !verified && (
        <Screen
          title="개인정보 확인"
          subtitle="개인정보 조회와 수정을 위해 비밀번호를 한 번 더 확인합니다."
        >
          <section className="account-auth-wrap">
            <div className="account-sketch-card account-auth-card">
              <div className="account-card-heading">
                <span className="material-symbols-rounded" aria-hidden="true">
                  lock_person
                </span>
                <div>
                  <h3>비밀번호 재확인</h3>
                  <p>
                    소중한 개인정보 보호를 위해 화면 진입 전에 본인 확인을
                    진행합니다.
                  </p>
                </div>
              </div>
              <form onSubmit={handleVerify} className="account-auth-form">
                <label
                  className="account-field-label"
                  htmlFor="account-password-confirm"
                >
                  현재 비밀번호
                </label>
                <input
                  id="account-password-confirm"
                  type="password"
                  value={verifyPassword}
                  onChange={(event) => setVerifyPassword(event.target.value)}
                  placeholder="현재 비밀번호를 입력하세요"
                  autoComplete="current-password"
                />
                {verifyError && (
                  <p className="account-form-message error">{verifyError}</p>
                )}
                <button
                  className="account-dark-button"
                  type="submit"
                  disabled={verifyingPassword}
                >
                  {verifyingPassword ? "확인 중" : "확인하고 들어가기"}
                </button>
              </form>
            </div>
          </section>
        </Screen>
      )}

      {page === "account-profile" && verified && (
        <Screen
          title="마이페이지"
          subtitle="내 프로필 설정과 보안, 소셜 계정을 한곳에서 관리합니다."
        >
          <div className="account-page-wrap">
            <div
              className="account-tabs"
              role="tablist"
              aria-label="계정 설정 메뉴"
            >
              <button
                className={activeTab === "profile" ? "active" : ""}
                onClick={() => setActiveTab("profile")}
                type="button"
              >
                <span className="material-symbols-rounded" aria-hidden="true">
                  person
                </span>
                개인정보 수정
              </button>
              <button
                className={activeTab === "password" ? "active" : ""}
                onClick={() => setActiveTab("password")}
                type="button"
              >
                <span className="material-symbols-rounded" aria-hidden="true">
                  lock_reset
                </span>
                비밀번호 변경
              </button>
            </div>

            {activeTab === "profile" && (
              <div className="account-profile-stack">
                {!profileEditing && (
                <section className="account-sketch-card">
                  <div className="account-card-heading">
                    <span
                      className="material-symbols-rounded"
                      aria-hidden="true"
                    >
                      person_search
                    </span>
                    <div>
                      <h3>현재 개인정보 조회</h3>
                      <p>
                        회원 가입 시 등록된 기본 정보입니다. 이름과 이메일은
                        본인 확인 정보로 사용됩니다.
                      </p>
                    </div>
                  </div>
                  <div
                    className="account-profile-image-row"
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "16px",
                      marginBottom: "18px",
                    }}
                  >
                    <label
                      className="account-profile-avatar-button"
                      aria-label="프로필 이미지 변경"
                      style={{
                        width: "72px",
                        height: "72px",
                        borderRadius: "999px",
                        overflow: "hidden",
                        background: "#f3f6f1",
                        border: "1px solid #dce4da",
                        display: "grid",
                        placeItems: "center",
                        flex: "0 0 auto",
                        cursor: uploadingProfileImage ? "default" : "pointer",
                        opacity: uploadingProfileImage ? 0.6 : 1,
                      }}
                    >
                      {account.profileImageUrl ? (
                        <img
                          alt="프로필 이미지"
                          src={account.profileImageUrl}
                          style={{
                            width: "100%",
                            height: "100%",
                            objectFit: "cover",
                          }}
                        />
                      ) : (
                        <span
                          className="material-symbols-rounded"
                          aria-hidden="true"
                          style={{ fontSize: "42px", color: "#7f8d83" }}
                        >
                          person
                        </span>
                      )}
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleProfileImageChange}
                        disabled={uploadingProfileImage}
                        hidden
                      />
                    </label>
                    <div style={{ display: "grid", gap: "8px" }}>
                      <b>프로필 이미지</b>
                      {profileImageStatus && (
                        <p className="account-form-message save">
                          {profileImageStatus}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="account-info-grid">
                    {profileFields.map((item) => (
                      <div className="account-info-item" key={item.label}>
                        <small>{item.label}</small>
                        <b>{item.value}</b>
                        <span>
                          {item.title}
                          {item.lock ? " · 고정" : " · 수정 가능"}
                        </span>
                      </div>
                    ))}
                  </div>
                  <div className="account-form-actions">
                    <button
                      className="account-dark-button"
                      type="button"
                      onClick={() => {
                        setSaveStatus("");
                        setProfileEditing(true);
                      }}
                    >
                      수정하기
                    </button>
                  </div>
                </section>
                )}

                {profileEditing && (
                <section className="account-sketch-card">
                  <div className="account-card-heading">
                    <span
                      className="material-symbols-rounded"
                      aria-hidden="true"
                    >
                      edit_square
                    </span>
                    <div>
                      <h3>개인정보 수정하기</h3>
                      <p>
                        닉네임과 연락처는 이 화면에서 바로 수정할 수 있습니다.
                      </p>
                    </div>
                  </div>

                  <form
                    onSubmit={handleProfileSave}
                    className="account-edit-form"
                  >
                    <div className="account-form-grid">
                      <div className="account-field-block readonly">
                        <label className="account-field-label">이름</label>
                        <div className="account-readonly-field">
                          <span>{account.name}</span>
                          <em>본인확인 정보</em>
                        </div>
                      </div>
                      <div className="account-field-block readonly">
                        <label className="account-field-label">이메일</label>
                        <div className="account-readonly-field">
                          <span>{account.email}</span>
                          <em>로그인 계정</em>
                        </div>
                      </div>
                    </div>

                    <div className="account-field-block">
                      <label
                        className="account-field-label"
                        htmlFor="account-nickname"
                      >
                        닉네임
                      </label>
                      <div className="account-inline-field">
                        <input
                          id="account-nickname"
                          value={account.nickname}
                          maxLength={12}
                          onChange={(event) =>
                            updateAccountField("nickname", event.target.value)
                          }
                          placeholder="닉네임을 입력하세요"
                        />
                        <button
                          className="account-stationery-button"
                          type="button"
                          onClick={handleNicknameCheck}
                        >
                          중복 확인
                        </button>
                      </div>
                      <p className={`account-form-message ${nicknameCheck}`}>
                        {statusMessage[nicknameCheck]}
                      </p>
                    </div>

                    <div className="account-field-block">
                      <label
                        className="account-field-label"
                        htmlFor="account-phone"
                      >
                        연락처
                      </label>
                      <div className="account-inline-field">
                        <input
                          id="account-phone"
                          value={account.phone || ""}
                          onChange={(event) =>
                            updateAccountField("phone", event.target.value)
                          }
                          placeholder="010-0000-0000"
                        />
                        <button
                          className="account-stationery-button"
                          type="button"
                          onClick={handlePhoneVerify}
                        >
                          형식 확인
                        </button>
                      </div>
                      <p className={`account-form-message ${phoneCheck}`}>
                        {phoneCheck === "error"
                          ? "연락처 형식을 확인해 주세요."
                          : statusMessage[phoneCheck]}
                      </p>
                    </div>

                    <div className="account-consent-row">
                      <div>
                        <b>혜택 및 이벤트 알림 수신 동의</b>
                        <small>
                          신규 기능, 정부 지원 혜택, 이벤트 안내를 선택적으로
                          받습니다.
                        </small>
                      </div>
                      <div className="account-consent-actions">
                        <button
                          className="account-soft-button compact"
                          type="button"
                          onClick={() => setConsentDetailOpen(true)}
                          aria-haspopup="dialog"
                        >
                          상세보기
                        </button>
                        <label className="account-switch">
                          <input
                            type="checkbox"
                            checked={account.marketingConsent}
                            onChange={(event) =>
                              updateAccountField(
                                "marketingConsent",
                                event.target.checked,
                              )
                            }
                          />
                          <span>
                            {account.marketingConsent ? "수신함" : "수신 안 함"}
                          </span>
                        </label>
                      </div>
                    </div>

                    {saveStatus && (
                      <p className="account-form-message save">{saveStatus}</p>
                    )}
                    <div className="account-form-actions">
                      <button
                        className="account-soft-button"
                        type="button"
                        onClick={() => {
                          setProfileEditing(false);
                          setSaveStatus("");
                        }}
                      >
                        취소
                      </button>
                      <button
                        className="account-dark-button"
                        type="submit"
                        disabled={savingProfile}
                      >
                        {savingProfile ? "저장 중" : "저장하기"}
                      </button>
                    </div>
                  </form>
                </section>
                )}
                <section className="account-social-stack">
                  <div className="account-card-heading">
                    <span
                      className="material-symbols-rounded"
                      aria-hidden="true"
                    >
                      hub
                    </span>
                    <div>
                      <h3>소셜 계정 관리</h3>
                      <p>간편 로그인 연결 상태를 개인정보와 함께 관리합니다.</p>
                    </div>
                  </div>
                  {socialLoading && (
                    <p className="account-form-message save">
                      소셜 계정 정보를 불러오고 있습니다.
                    </p>
                  )}
                  {socialMessage && (
                    <p className="account-form-message save">{socialMessage}</p>
                  )}
                  {SOCIAL_PROVIDERS.map((provider) => {
                    const socialAccount = socialAccounts.find(
                      (item) =>
                        normalizeSocialProvider(item.provider) ===
                        provider.provider,
                    );
                    const connected = Boolean(socialAccount);
                    const actionPending =
                      socialActionProvider === provider.provider;
                    return (
                      <div
                        className="account-sketch-card account-social-card"
                        key={provider.provider}
                      >
                        <div
                          className="account-provider-logo"
                          data-provider={provider.cssProvider}
                        >
                          {provider.logo}
                        </div>
                        <div className="account-social-copy">
                          <div>
                            <h3>{provider.title}</h3>
                            <span
                              className={
                                connected ? "connected" : "disconnected"
                              }
                            >
                              {connected ? "연동됨" : "미연동"}
                            </span>
                          </div>
                          <p>
                            {connected
                              ? `${socialAccount.providerEmail || account.email || provider.label} 계정으로 연동되어 있습니다.`
                              : `${provider.label} 계정으로 간편 로그인을 연결할 수 있습니다.`}
                          </p>
                        </div>
                        <button
                          className={
                            connected
                              ? "account-stationery-button danger"
                              : "account-dark-button"
                          }
                          type="button"
                          onClick={() => toggleSocial(provider.provider)}
                          disabled={socialLoading || actionPending}
                        >
                          {actionPending
                            ? "처리 중"
                            : connected
                              ? "연동 해제"
                              : "계정 연동"}
                        </button>
                      </div>
                    );
                  })}
                </section>
                <section className="account-sketch-card account-withdraw-inline-card">
                  <div className="account-card-heading">
                    <span
                      className="material-symbols-rounded"
                      aria-hidden="true"
                    >
                      person_cancel
                    </span>
                    <div>
                      <h3>회원탈퇴</h3>
                      <p>
                        탈퇴 전 사업장 데이터, 포인트 잔여 내역, 진단 이력을
                        반드시 확인해 주세요.
                      </p>
                    </div>
                  </div>
                  <div className="account-form-actions split">
                    <button
                      className="danger-outline"
                      type="button"
                      onClick={() => go("account-withdraw")}
                    >
                      회원탈퇴 화면으로 이동
                    </button>
                  </div>
                </section>
              </div>
            )}

            {activeTab === "password" && (
              <section className="account-sketch-card account-password-card">
                <div className="account-card-heading">
                  <span className="material-symbols-rounded" aria-hidden="true">
                    lock_reset
                  </span>
                  <div>
                    <h3>비밀번호 변경</h3>
                    <p>현재 비밀번호 확인 후 새 비밀번호를 설정합니다.</p>
                  </div>
                </div>
                <form
                  onSubmit={handlePasswordSave}
                  className="account-edit-form"
                >
                  <div className="account-field-block">
                    <label className="account-field-label">현재 비밀번호</label>
                    <input
                      type="password"
                      value={passwordForm.current}
                      onChange={(event) =>
                        setPasswordForm((prev) => ({
                          ...prev,
                          current: event.target.value,
                        }))
                      }
                      placeholder="현재 비밀번호"
                    />
                  </div>
                  <div className="account-field-block">
                    <label className="account-field-label">새 비밀번호</label>
                    <input
                      type="password"
                      value={passwordForm.next}
                      onChange={(event) =>
                        setPasswordForm((prev) => ({
                          ...prev,
                          next: event.target.value,
                        }))
                      }
                      placeholder="8자 이상 입력"
                    />
                  </div>
                  <div className="account-field-block">
                    <label className="account-field-label">
                      새 비밀번호 확인
                    </label>
                    <input
                      type="password"
                      value={passwordForm.confirm}
                      onChange={(event) =>
                        setPasswordForm((prev) => ({
                          ...prev,
                          confirm: event.target.value,
                        }))
                      }
                      placeholder="새 비밀번호 재입력"
                    />
                  </div>
                  {passwordError && (
                    <p className="account-form-message error">
                      {passwordError}
                    </p>
                  )}
                  <div className="account-form-actions split">
                    <button
                      className="account-soft-button"
                      type="button"
                      onClick={() =>
                        setPasswordForm({ current: "", next: "", confirm: "" })
                      }
                    >
                      취소
                    </button>
                    <button
                      className="account-dark-button"
                      type="submit"
                      disabled={changingPassword}
                    >
                      {changingPassword ? "변경 중" : "변경하기"}
                    </button>
                  </div>
                </form>
              </section>
            )}

            {consentDetailOpen && (
              <div
                className="account-consent-modal-backdrop"
                role="presentation"
                onClick={() => setConsentDetailOpen(false)}
              >
                <section
                  className="account-consent-modal"
                  role="dialog"
                  aria-modal="true"
                  aria-labelledby="account-consent-modal-title"
                  onClick={(event) => event.stopPropagation()}
                >
                  <div className="account-consent-modal-head">
                    <div className="account-consent-modal-title">
                      <span
                        className="material-symbols-rounded"
                        aria-hidden="true"
                      >
                        fact_check
                      </span>
                      <div>
                        <h3 id="account-consent-modal-title">
                          혜택 및 이벤트 알림 수신 동의 안내
                        </h3>
                        <p>
                          선택 동의 항목이며, 동의하지 않아도 re:store 기본
                          서비스 이용에는 제한이 없습니다.
                        </p>
                      </div>
                    </div>
                    <button
                      className="account-modal-close"
                      type="button"
                      onClick={() => setConsentDetailOpen(false)}
                      aria-label="수신 동의 상세 팝업 닫기"
                    >
                      <span
                        className="material-symbols-rounded"
                        aria-hidden="true"
                      >
                        close
                      </span>
                    </button>
                  </div>
                  <dl className="account-consent-modal-terms">
                    <div>
                      <dt>수신 목적</dt>
                      <dd>
                        신규 기능 안내, 정부 지원 혜택 알림, 서비스 활용 팁,
                        이벤트 및 프로모션 안내를 제공합니다.
                      </dd>
                    </div>
                    <div>
                      <dt>수신 채널</dt>
                      <dd>
                        앱/웹 알림, 이메일, 문자 메시지 또는 카카오 알림톡으로
                        안내될 수 있습니다.
                      </dd>
                    </div>
                    <div>
                      <dt>보관 및 철회</dt>
                      <dd>
                        동의 상태는 회원이 철회할 때까지 보관되며, 이 화면에서
                        언제든 수신 안 함으로 변경할 수 있습니다.
                      </dd>
                    </div>
                  </dl>
                  <div className="account-consent-modal-note">
                    <span
                      className="material-symbols-rounded"
                      aria-hidden="true"
                    >
                      info
                    </span>
                    <p>
                      수신 동의 여부는 선택 사항입니다. 다만 동의하지 않으면
                      정부 지원 혜택이나 이벤트 안내를 받을 수 없습니다.
                    </p>
                  </div>
                  <div className="account-modal-actions">
                    <button
                      className="account-soft-button"
                      type="button"
                      onClick={() => setConsentDetailOpen(false)}
                    >
                      닫기
                    </button>
                  </div>
                </section>
              </div>
            )}
          </div>
        </Screen>
      )}
    </>
  );
}
