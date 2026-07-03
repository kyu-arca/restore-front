import { useMemo, useState } from "react";
import {
  getAdminBizProfilesMock,
  getAdminPromptUploadLogsMock,
  getAdminPromptsMock,
  promptAdminEndpoints,
  validatePromptSetJson,
} from "./adminPromptApi";

const PROMPT_TABS = [
  ["prompts", "현재 프롬프트"],
  ["profiles", "업종 프로필"],
  ["upload", "파일 업로드"],
  ["logs", "업로드 이력"],
];

function stringifyJson(value) {
  try {
    return JSON.stringify(value ?? {}, null, 2);
  } catch {
    return "JSON 내용을 표시할 수 없습니다.";
  }
}

function formatEnabled(enabled) {
  return enabled === false ? "미사용" : "사용";
}

function statusClass(status) {
  if (status === "SUCCESS") return "success";
  if (status === "FAIL") return "fail";
  return "neutral";
}

function getNowText() {
  const now = new Date();
  const pad = (value) => String(value).padStart(2, "0");
  return `${now.getFullYear()}.${pad(now.getMonth() + 1)}.${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}`;
}

function normalizePrompt(prompt, index, updatedAt) {
  return {
    ...prompt,
    id: prompt.id || `PRM-UPLOAD-${Date.now()}-${index}`,
    name: prompt.name || prompt.promptKey || "이름 없음",
    sortOrder: prompt.sortOrder ?? index + 1,
    enabled: prompt.enabled !== false,
    updatedAt,
    content: prompt.content || {},
  };
}

function normalizeBizProfile(profile, index, updatedAt) {
  return {
    ...profile,
    id: profile.id || `BIZ-PROFILE-UPLOAD-${Date.now()}-${index}`,
    enabled: profile.enabled !== false,
    updatedAt,
    profile: profile.profile || {},
  };
}

export function AdminPromptManagement() {
  const [activeTab, setActiveTab] = useState("prompts");
  const [prompts, setPrompts] = useState(() => getAdminPromptsMock());
  const [bizProfiles, setBizProfiles] = useState(() => getAdminBizProfilesMock());
  const [uploadLogs, setUploadLogs] = useState(() => getAdminPromptUploadLogsMock());
  const [promptQuery, setPromptQuery] = useState("");
  const [profileQuery, setProfileQuery] = useState("");
  const [uploadFileName, setUploadFileName] = useState("");
  const [uploadJson, setUploadJson] = useState(null);
  const [uploadResult, setUploadResult] = useState(null);
  const [detailModal, setDetailModal] = useState(null);
  const [replaceConfirmOpen, setReplaceConfirmOpen] = useState(false);
  const [promptCreateOpen, setPromptCreateOpen] = useState(false);
  const [toast, setToast] = useState("");

  const filteredPrompts = useMemo(() => prompts.filter((prompt) => {
    const keyword = promptQuery.trim().toLowerCase();
    if (!keyword) return true;
    const text = [prompt.promptKey, prompt.name, prompt.type, prompt.scope, prompt.groupCode, prompt.typeCode].join(" ").toLowerCase();
    return text.includes(keyword);
  }), [prompts, promptQuery]);

  const filteredProfiles = useMemo(() => bizProfiles.filter((profile) => {
    const keyword = profileQuery.trim().toLowerCase();
    if (!keyword) return true;
    const text = [profile.groupCode, profile.typeCode, profile.name].join(" ").toLowerCase();
    return text.includes(keyword);
  }), [bizProfiles, profileQuery]);

  const setValidationFailure = (fileName, errors) => {
    setUploadFileName(fileName || "선택된 파일 없음");
    setUploadJson(null);
    setUploadResult({ valid: false, errors, promptCount: 0, bizProfileCount: 0 });
    setReplaceConfirmOpen(false);
  };

  const validateAndPreview = (fileName, parsedJson) => {
    const result = validatePromptSetJson(parsedJson);
    setUploadFileName(fileName);
    setUploadJson(parsedJson);
    setUploadResult(result);
    setReplaceConfirmOpen(false);
  };

  const readUploadFile = (file) => {
    if (!file) return;
    if (!file.name.toLowerCase().endsWith(".json")) {
      setValidationFailure(file.name, ["지원 형식은 .json 파일만 가능합니다."]);
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || ""));
        validateAndPreview(file.name, parsed);
      } catch {
        setValidationFailure(file.name, ["JSON 구조가 올바르지 않습니다."]);
      }
    };
    reader.onerror = () => setValidationFailure(file.name, ["파일을 읽는 중 오류가 발생했습니다."]);
    reader.readAsText(file, "UTF-8");
  };

  const applyReplace = () => {
    if (!uploadJson || !uploadResult?.valid) return;
    const updatedAt = getNowText();
    const nextPrompts = uploadJson.prompts.map((prompt, index) => normalizePrompt(prompt, index, updatedAt));
    const nextBizProfiles = uploadJson.bizProfiles.map((profile, index) => normalizeBizProfile(profile, index, updatedAt));
    const nextLog = {
      uploadId: `UPL-${Date.now()}`,
      fileName: uploadFileName,
      version: uploadJson.version,
      promptCount: nextPrompts.length,
      bizProfileCount: nextBizProfiles.length,
      status: "SUCCESS",
      admin: "admin",
      uploadedAt: updatedAt,
      errorMessage: "",
      originalJson: uploadJson,
    };

    setPrompts(nextPrompts);
    setBizProfiles(nextBizProfiles);
    setUploadLogs((logs) => [nextLog, ...logs]);
    setReplaceConfirmOpen(false);
    setToast(`프롬프트 데이터가 교체되었습니다. 반영된 프롬프트: ${nextPrompts.length}개 / 반영된 업종 프로필: ${nextBizProfiles.length}개`);
  };

  const addPrompt = (prompt) => {
    const updatedAt = getNowText();
    const nextPrompt = normalizePrompt(
      { ...prompt, id: `PRM-MANUAL-${Date.now()}`, sortOrder: prompts.length + 1 },
      prompts.length,
      updatedAt,
    );

    setPrompts((items) => [nextPrompt, ...items]);
    setPromptCreateOpen(false);
    setToast(`프롬프트가 추가되었습니다. 추가된 프롬프트: ${nextPrompt.promptKey}`);
  };

  const openPromptDetail = (prompt, title = "프롬프트 상세", options = {}) => {
    const allowUploadMatch = options.allowUploadMatch !== false;
    setDetailModal({
      title,
      metaTitle: "프롬프트 기본 정보",
      jsonTitle: "프롬프트 내용",
      detailType: allowUploadMatch ? "prompt" : "preview",
      matchLabel: "promptKey",
      matchValue: prompt.promptKey,
      meta: [
        ["promptKey", prompt.promptKey],
        ["name", prompt.name],
        ["type", prompt.type],
        ["scope", prompt.scope],
        ["groupCode", prompt.groupCode],
        ["typeCode", prompt.typeCode],
        ["enabled", String(prompt.enabled !== false)],
        ["updatedAt", prompt.updatedAt || "업로드 후 반영 예정"],
      ],
      json: prompt.content || {},
    });
  };

  const openProfileDetail = (profile, title = "업종 프로필 상세", options = {}) => {
    const allowUploadMatch = options.allowUploadMatch !== false;
    setDetailModal({
      title,
      metaTitle: "업종 프로필 기본 정보",
      jsonTitle: "업종 프로필 JSON",
      detailType: allowUploadMatch ? "profile" : "preview",
      matchLabel: "groupCode/typeCode",
      matchValue: `${profile.groupCode || "-"}/${profile.typeCode || "-"}`,
      groupCode: profile.groupCode,
      typeCode: profile.typeCode,
      meta: [
        ["groupCode", profile.groupCode],
        ["typeCode", profile.typeCode],
        ["name", profile.name],
        ["enabled", String(profile.enabled !== false)],
        ["updatedAt", profile.updatedAt || "업로드 후 반영 예정"],
      ],
      json: profile.profile || {},
    });
  };

  const openUploadLogDetail = (log) => setDetailModal({
    title: "업로드 이력 상세",
    metaTitle: "업로드 기본 정보",
    jsonTitle: "업로드 원본 JSON",
    meta: [
      ["업로드 파일명", log.fileName],
      ["파일 버전", log.version],
      ["상태", log.status],
      ["오류 메시지", log.errorMessage || "-"],
      ["업로드 관리자", log.admin],
      ["업로드일시", log.uploadedAt],
    ],
    json: log.originalJson || {},
  });

  const promptRows = filteredPrompts.map((prompt) => [
    prompt.promptKey,
    prompt.name,
    prompt.type,
    prompt.scope,
    prompt.groupCode,
    prompt.typeCode,
    formatEnabled(prompt.enabled),
    prompt.updatedAt,
    <button key={prompt.id} onClick={() => openPromptDetail(prompt)}>상세</button>,
  ]);

  const profileRows = filteredProfiles.map((profile) => [
    profile.groupCode,
    profile.typeCode,
    profile.name,
    formatEnabled(profile.enabled),
    profile.updatedAt,
    <button key={profile.id} onClick={() => openProfileDetail(profile)}>상세</button>,
  ]);

  const uploadPromptRows = (uploadJson?.prompts || []).map((prompt, index) => [
    prompt.promptKey || "-",
    prompt.name || "-",
    prompt.type || "-",
    prompt.scope || "-",
    prompt.groupCode || "-",
    prompt.typeCode || "-",
    formatEnabled(prompt.enabled),
    <button key={`${prompt.promptKey || index}-preview`} onClick={() => openPromptDetail(prompt, "업로드 프롬프트 미리보기", { allowUploadMatch: false })}>상세</button>,
  ]);

  const uploadProfileRows = (uploadJson?.bizProfiles || []).map((profile, index) => [
    profile.groupCode || "-",
    profile.typeCode || "-",
    profile.name || "-",
    formatEnabled(profile.enabled),
    <button key={`${profile.typeCode || index}-preview`} onClick={() => openProfileDetail(profile, "업로드 업종 프로필 미리보기", { allowUploadMatch: false })}>상세</button>,
  ]);

  const uploadLogRows = uploadLogs.map((log) => [
    log.uploadId,
    log.fileName,
    log.version,
    log.promptCount,
    log.bizProfileCount,
    <em key={`${log.uploadId}-status`} className={`prompt-status-pill ${statusClass(log.status)}`}>{log.status}</em>,
    log.admin,
    log.uploadedAt,
    <button key={log.uploadId} onClick={() => openUploadLogDetail(log)}>상세</button>,
  ]);

  return <>
    <PageTitle
      title="프롬프트 관리"
      subtitle="AI 진단/실행계획에 사용되는 공통·업종별·세부업종별 프롬프트와 업종 프로필을 관리합니다. 새 JSON 파일을 업로드하면 현재 등록된 프롬프트 데이터가 교체됩니다."
    />

    <div className="prompt-replace-warning">
      <b>주의</b>
      <span>파일 업로드 적용 시 기존 프롬프트와 업종 프로필이 새 파일 기준으로 교체됩니다.</span>
    </div>

    <div className="prompt-manage-tabs" role="tablist" aria-label="프롬프트 관리 탭">
      {PROMPT_TABS.map(([key, label]) => <button key={key} className={activeTab === key ? "active" : ""} onClick={() => setActiveTab(key)}>{label}</button>)}
    </div>

    <section className="admin-kpis prompt-admin-summary">
      <Kpi label="현재 프롬프트" value={`${prompts.length}개`} note="사용 중/미사용 포함" />
      <Kpi label="업종 프로필" value={`${bizProfiles.length}개`} note="세부 업종 기준" />
      <Kpi label="최근 업로드" value={uploadLogs[0]?.status || "-"} note={uploadLogs[0]?.version || "이력 없음"} />
      <Kpi label="교체 방식" value="전체 교체" note="기존 데이터 비활성화 후 신규 반영" />
    </section>

    {activeTab === "prompts" && <Panel title={`현재 프롬프트 ${filteredPrompts.length}건`} action={<button className="admin-primary" onClick={() => setPromptCreateOpen(true)}>프롬프트 추가</button>}>
      <div className="prompt-admin-toolbar">
        <input value={promptQuery} onChange={(event) => setPromptQuery(event.target.value)} placeholder="프롬프트 키, 이름, 종류, 업종 검색" />
      </div>
      <p className="prompt-match-note">상세 버튼에서 JSON 파일을 선택하면 현재 프롬프트와 업로드 파일의 동일 promptKey 항목을 바로 비교할 수 있습니다.</p>
      <DataTable className="prompt-current-table" headers={["프롬프트 키", "프롬프트명", "종류", "적용 범위", "업종 그룹", "세부 업종", "사용 여부", "수정일시", "상세"]} rows={promptRows} />
      <p className="prompt-api-note">연결 예정 API: {promptAdminEndpoints.prompts} / {promptAdminEndpoints.promptDetail}</p>
    </Panel>}

    {activeTab === "profiles" && <Panel title={`업종 프로필 ${filteredProfiles.length}건`}>
      <div className="prompt-admin-toolbar">
        <input value={profileQuery} onChange={(event) => setProfileQuery(event.target.value)} placeholder="업종 그룹, 세부 업종, 업종명 검색" />
      </div>
      <p className="prompt-match-note">상세 버튼에서 JSON 파일을 선택하면 현재 업종 프로필과 업로드 파일의 동일 groupCode/typeCode 항목을 바로 비교할 수 있습니다.</p>
      <DataTable headers={["업종 그룹", "세부 업종", "업종명", "사용 여부", "수정일시", "상세"]} rows={profileRows} />
      <p className="prompt-api-note">연결 예정 API: {promptAdminEndpoints.bizProfiles} / {promptAdminEndpoints.bizProfileDetail}</p>
    </Panel>}

    {activeTab === "upload" && <div className="prompt-upload-layout">
      <Panel title="파일 업로드">
        <div
          className="prompt-upload-box"
          onDragOver={(event) => event.preventDefault()}
          onDrop={(event) => { event.preventDefault(); readUploadFile(event.dataTransfer.files?.[0]); }}
        >
          <span className="material-symbols-rounded">upload_file</span>
          <b>프롬프트 JSON 파일을 업로드하세요.</b>
          <p>지원 형식: .json</p>
          <label className="prompt-file-button">
            파일 선택
            <input type="file" accept="application/json,.json" onChange={(event) => readUploadFile(event.target.files?.[0])} />
          </label>
        </div>
        <div className="prompt-upload-info">
          <p><span>업로드 파일</span><b>{uploadFileName || "선택된 파일 없음"}</b></p>
          <p><span>처리 방식</span><b>기존 프롬프트/업종 프로필 전체 교체</b></p>
        </div>
      </Panel>

      <Panel title="검증 결과" action={<button className="admin-primary prompt-danger-button" disabled={!uploadResult?.valid} onClick={() => setReplaceConfirmOpen(true)}>교체 적용</button>}>
        {!uploadResult && <div className="prompt-validation-empty">파일을 선택하면 JSON 구조 검증 결과가 표시됩니다.</div>}
        {uploadResult && <div className={`prompt-validation-result ${uploadResult.valid ? "valid" : "invalid"}`}>
          <b>{uploadResult.valid ? "검증 완료" : "검증 실패"}</b>
          {uploadResult.valid ? <p>프롬프트 {uploadResult.promptCount}개, 업종 프로필 {uploadResult.bizProfileCount}개가 확인되었습니다.</p> : <ul>{uploadResult.errors.map((error) => <li key={error}>{error}</li>)}</ul>}
        </div>}
        <p className="prompt-api-note">연결 예정 API: {promptAdminEndpoints.validate} / {promptAdminEndpoints.replace}</p>
      </Panel>

      {uploadResult?.valid && <>
        <Panel title="프롬프트 미리보기">
          <DataTable className="prompt-upload-preview-table" headers={["프롬프트 키", "프롬프트명", "종류", "적용 범위", "업종 그룹", "세부 업종", "사용 여부", "상세"]} rows={uploadPromptRows} />
        </Panel>
        <Panel title="업종 프로필 미리보기">
          <DataTable headers={["업종 그룹", "세부 업종", "업종명", "사용 여부", "상세"]} rows={uploadProfileRows} />
        </Panel>
      </>}
    </div>}

    {activeTab === "logs" && <Panel title={`업로드 이력 ${uploadLogs.length}건`}>
      <DataTable headers={["업로드 ID", "파일명", "파일 버전", "프롬프트 수", "업종 프로필 수", "상태", "업로드 관리자", "업로드일시", "상세"]} rows={uploadLogRows} />
      <p className="prompt-api-note">연결 예정 API: {promptAdminEndpoints.uploadLogs} / {promptAdminEndpoints.uploadLogDetail}</p>
    </Panel>}

    {detailModal && <PromptJsonDetailModal detail={detailModal} onClose={() => setDetailModal(null)} onPreviewUploadFile={validateAndPreview} />}
    {promptCreateOpen && <PromptCreateModal onClose={() => setPromptCreateOpen(false)} onSave={addPrompt} existingKeys={prompts.map((prompt) => prompt.promptKey)} />}
    {replaceConfirmOpen && <PromptReplaceConfirmModal onClose={() => setReplaceConfirmOpen(false)} onApply={applyReplace} promptCount={uploadResult?.promptCount || 0} bizProfileCount={uploadResult?.bizProfileCount || 0} />}
    {toast && <div className="admin-toast"><span>{toast}</span><button onClick={() => setToast("")}>×</button></div>}
  </>;
}

function findMatchedUploadItem(detail, parsedJson) {
  if (detail.detailType === "prompt") {
    return (parsedJson?.prompts || []).find((prompt) => prompt.promptKey === detail.matchValue) || null;
  }

  if (detail.detailType === "profile") {
    return (parsedJson?.bizProfiles || []).find((profile) => (
      profile.groupCode === detail.groupCode && profile.typeCode === detail.typeCode
    )) || null;
  }

  return null;
}

function getMatchedUploadJson(detail, matchedItem) {
  if (!matchedItem) return {};
  if (detail.detailType === "prompt") return matchedItem.content || {};
  if (detail.detailType === "profile") return matchedItem.profile || {};
  return matchedItem;
}

function PromptJsonDetailModal({ detail, onClose, onPreviewUploadFile }) {
  const [matchResult, setMatchResult] = useState(null);
  const canCompareUpload = detail.detailType === "prompt" || detail.detailType === "profile";

  const readDetailUploadFile = (file) => {
    if (!file) return;

    if (!file.name.toLowerCase().endsWith(".json")) {
      setMatchResult({
        valid: false,
        fileName: file.name,
        errors: ["지원 형식은 .json 파일만 가능합니다."],
      });
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || ""));
        const validation = validatePromptSetJson(parsed);
        onPreviewUploadFile?.(file.name, parsed);

        if (!validation.valid) {
          setMatchResult({
            valid: false,
            fileName: file.name,
            errors: validation.errors,
          });
          return;
        }

        const matchedItem = findMatchedUploadItem(detail, parsed);
        setMatchResult({
          valid: true,
          fileName: file.name,
          version: parsed.version || "-",
          promptCount: validation.promptCount,
          bizProfileCount: validation.bizProfileCount,
          matchedItem,
        });
      } catch {
        setMatchResult({
          valid: false,
          fileName: file.name,
          errors: ["JSON 구조가 올바르지 않습니다."],
        });
      }
    };
    reader.onerror = () => setMatchResult({
      valid: false,
      fileName: file.name,
      errors: ["파일을 읽는 중 오류가 발생했습니다."],
    });
    reader.readAsText(file, "UTF-8");
  };

  return <div className="admin-modal-backdrop" onMouseDown={onClose}>
    <section className="admin-modal prompt-json-modal" onMouseDown={(event) => event.stopPropagation()}>
      <div className="prompt-json-modal-head"><div><h2>{detail.title}</h2><p>{detail.metaTitle}</p></div><button onClick={onClose}>×</button></div>
      <div className="prompt-detail-meta">
        {detail.meta.map(([label, value]) => <p key={label}><span>{label}</span><b>{String(value ?? "-")}</b></p>)}
      </div>

      {canCompareUpload && <div className="prompt-detail-upload-check">
        <div>
          <b>업로드 파일 매칭 확인</b>
          <p>JSON 파일을 선택하면 이 상세 항목과 같은 <strong>{detail.matchLabel}</strong> 값을 가진 데이터를 찾아 비교합니다. 실제 교체 적용은 파일 업로드 탭의 확인 모달을 거쳐 진행됩니다.</p>
        </div>
        <label className="prompt-file-button prompt-detail-file-button">
          파일 선택
          <input type="file" accept="application/json,.json" onChange={(event) => readDetailUploadFile(event.target.files?.[0])} />
        </label>
      </div>}

      {matchResult && <div className={`prompt-match-result ${matchResult.valid && matchResult.matchedItem ? "valid" : "invalid"}`}>
        <div>
          <b>{matchResult.valid ? "파일 검증 완료" : "파일 검증 실패"}</b>
          <span>{matchResult.fileName}</span>
        </div>
        {!matchResult.valid && <ul>{matchResult.errors.map((error) => <li key={error}>{error}</li>)}</ul>}
        {matchResult.valid && !matchResult.matchedItem && <p>파일 구조는 정상입니다. 다만 현재 항목과 같은 {detail.matchLabel} 값인 <b>{detail.matchValue}</b> 데이터를 찾지 못했습니다.</p>}
        {matchResult.valid && matchResult.matchedItem && <p>파일 버전 {matchResult.version}에서 현재 항목과 같은 <b>{detail.matchValue}</b> 데이터를 찾았습니다. 이 파일은 파일 업로드 탭의 미리보기에도 불러와졌습니다.</p>}
      </div>}

      {matchResult?.valid && matchResult.matchedItem && <div className="prompt-json-compare-grid">
        <section>
          <h3>현재 등록 JSON</h3>
          <pre className="prompt-json-block compact">{stringifyJson(detail.json)}</pre>
        </section>
        <section>
          <h3>업로드 파일 매칭 JSON</h3>
          <pre className="prompt-json-block compact">{stringifyJson(getMatchedUploadJson(detail, matchResult.matchedItem))}</pre>
        </section>
      </div>}

      {!(matchResult?.valid && matchResult.matchedItem) && <>
        <h3>{detail.jsonTitle}</h3>
        <pre className="prompt-json-block">{stringifyJson(detail.json)}</pre>
      </>}
      <div className="admin-editor-actions"><button className="admin-primary" onClick={onClose}>확인</button></div>
    </section>
  </div>;
}

function PromptCreateModal({ onClose, onSave, existingKeys = [] }) {
  const [form, setForm] = useState({
    promptKey: "",
    name: "",
    type: "DIAG_PLAN",
    scope: "DETAIL",
    groupCode: "FOOD",
    typeCode: "CAFE",
    enabled: true,
    contentText: stringifyJson({
      persona: "",
      context: "",
      task: "",
      outputRule: "반드시 responseSchema에 맞는 JSON만 출력한다.",
      forbidRule: [],
      validateRule: [],
    }),
  });
  const [error, setError] = useState("");

  const updateForm = (key, value) => {
    setForm((current) => ({ ...current, [key]: value }));
    setError("");
  };

  const save = () => {
    const promptKey = form.promptKey.trim();
    const name = form.name.trim();
    const groupCode = form.groupCode.trim();
    const typeCode = form.typeCode.trim();

    if (!promptKey || !name || !form.type || !form.scope || !groupCode || !typeCode) {
      setError("프롬프트 키, 프롬프트명, 종류, 적용 범위, 업종 그룹, 세부 업종을 입력하세요.");
      return;
    }

    if (existingKeys.includes(promptKey)) {
      setError("이미 등록된 프롬프트 키입니다.");
      return;
    }

    try {
      const content = JSON.parse(form.contentText || "{}");
      if (!content || Array.isArray(content) || typeof content !== "object") {
        setError("프롬프트 내용은 JSON 객체 형식이어야 합니다.");
        return;
      }

      onSave({
        promptKey,
        name,
        type: form.type,
        scope: form.scope,
        groupCode,
        typeCode,
        content,
        enabled: form.enabled,
      });
    } catch {
      setError("프롬프트 내용 JSON 형식이 올바르지 않습니다.");
    }
  };

  return <div className="admin-modal-backdrop" onMouseDown={onClose}>
    <section className="admin-modal admin-editor prompt-create-modal" onMouseDown={(event) => event.stopPropagation()}>
      <div className="admin-editor-head"><div><h2>프롬프트 추가</h2><p>테스트용으로 단일 프롬프트를 추가합니다. 전체 교체는 파일 업로드 탭에서 진행합니다.</p></div><button onClick={onClose}>×</button></div>
      <div className="admin-editor-body">
        <div className="admin-editor-grid">
          <label>프롬프트 키<input value={form.promptKey} onChange={(event) => updateForm("promptKey", event.target.value)} placeholder="예: DIAG_PLAN_NEW" /></label>
          <label>프롬프트명<input value={form.name} onChange={(event) => updateForm("name", event.target.value)} placeholder="예: 신규 세부업종 프롬프트" /></label>
          <label>종류<input value={form.type} onChange={(event) => updateForm("type", event.target.value)} placeholder="DIAG_PLAN" /></label>
          <label>적용 범위<select value={form.scope} onChange={(event) => updateForm("scope", event.target.value)}><option>COMMON</option><option>INDUSTRY</option><option>DETAIL</option></select></label>
          <label>업종 그룹<input value={form.groupCode} onChange={(event) => updateForm("groupCode", event.target.value)} placeholder="예: FOOD" /></label>
          <label>세부 업종<input value={form.typeCode} onChange={(event) => updateForm("typeCode", event.target.value)} placeholder="예: CAFE" /></label>
        </div>
        <label className="admin-check"><input type="checkbox" checked={form.enabled} onChange={(event) => updateForm("enabled", event.target.checked)} />사용 여부</label>
        <label>프롬프트 내용 JSON<textarea value={form.contentText} onChange={(event) => updateForm("contentText", event.target.value)} spellCheck="false" /></label>
        {error && <p className="prompt-create-error">{error}</p>}
      </div>
      <div className="admin-editor-actions"><button onClick={onClose}>취소</button><button className="admin-primary" onClick={save}>추가</button></div>
    </section>
  </div>;
}

function PromptReplaceConfirmModal({ onClose, onApply, promptCount, bizProfileCount }) {
  return <div className="admin-modal-backdrop" onMouseDown={onClose}>
    <section className="admin-modal prompt-confirm-modal" onMouseDown={(event) => event.stopPropagation()}>
      <div><div><h2>프롬프트 데이터를 교체하시겠습니까?</h2></div><button onClick={onClose}>×</button></div>
      <p className="prompt-confirm-message">현재 등록된 프롬프트와 업종 프로필은 업로드한 JSON 파일 기준으로 교체됩니다. 이 작업은 AI 진단/실행계획 결과에 영향을 줄 수 있습니다.</p>
      <div className="prompt-confirm-counts">
        <span>반영 예정 프롬프트 <b>{promptCount}개</b></span>
        <span>반영 예정 업종 프로필 <b>{bizProfileCount}개</b></span>
      </div>
      <div className="admin-editor-actions"><button onClick={onClose}>취소</button><button className="prompt-danger-button" onClick={onApply}>교체 적용</button></div>
    </section>
  </div>;
}

export function PageTitle({ title, subtitle }) {
  return <div className="admin-page-title"><h1>{title}</h1><p>{subtitle}</p></div>;
}

export function Kpi({ label, value, note }) {
  return <article className="admin-kpi"><small>{label}</small><strong>{value}</strong><span>{note}</span></article>;
}

export function Panel({ title, action, children }) {
  return <section className="admin-panel"><div className="admin-panel-head"><h3>{title}</h3>{action}</div>{children}</section>;
}

export function Toolbar({ value, onChange, placeholder }) {
  return <section className="admin-toolbar"><input value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} /><select><option>전체 상태</option><option>정상</option><option>휴면</option></select><select><option>최신순</option><option>이름순</option></select><button onClick={() => onChange(value.trim())}>검색</button></section>;
}

export function SimpleRows({ rows }) {
  return <div className="simple-rows">{rows.map((row, index) => <div key={index}>{row.map((cell, i) => <span key={i}>{cell}</span>)}</div>)}</div>;
}

export function DataTable({ headers, rows, className = "" }) {
  return <div className={`admin-table ${className}`.trim()}><div className="admin-table-row head">{headers.map((header) => <span key={header}>{header}</span>)}</div>{rows.map((row, index) => <div className="admin-table-row" key={index}>{row.map((cell, i) => <span key={i}>{cell}</span>)}</div>)}</div>;
}

export function Modal({ title, rows, onClose }) {
  return <div className="admin-modal-backdrop" onMouseDown={onClose}><section className="admin-modal" onMouseDown={(event) => event.stopPropagation()}><div><h2>{title}</h2><button onClick={onClose}>×</button></div>{rows.map(([label, value]) => <p key={label}><span>{label}</span><b>{value}</b></p>)}<button className="admin-primary" onClick={onClose}>확인</button></section></div>;
}

export function NoticeEditor({ item, onClose, onSave }) {
  const [form, setForm] = useState(item || { id: "", title: "", scope: "전체", pinned: false, createdAt: "2026.06.11", period: "상시", content: "" });
  return <EditorShell title={item ? "공지사항 수정" : "공지사항 등록"} onClose={onClose} onSubmit={() => { if (!form.title.trim() || !form.content.trim()) return alert("제목과 내용을 입력하세요."); onSave(form); }}><label>제목<input value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} /></label><div className="admin-editor-grid"><label>노출 범위<select value={form.scope} onChange={(event) => setForm({ ...form, scope: event.target.value })}><option>전체</option><option>회원</option><option>사장님</option></select></label><label>노출 기간<input value={form.period} onChange={(event) => setForm({ ...form, period: event.target.value })} /></label></div><label className="admin-check"><input type="checkbox" checked={form.pinned} onChange={(event) => setForm({ ...form, pinned: event.target.checked })} />상단 고정</label><label>내용<textarea value={form.content} onChange={(event) => setForm({ ...form, content: event.target.value })} /></label></EditorShell>;
}

export function BenefitEditor({ item, onClose, onSave }) {
  const [form, setForm] = useState(item || { id: "", title: "", category: "전 업종", region: "전국", period: "", status: "예정", link: "", summary: "" });
  return <EditorShell title={item ? "정부 지원 혜택 수정" : "정부 지원 혜택 등록"} onClose={onClose} onSubmit={() => { if (!form.title.trim() || !form.summary.trim()) return alert("혜택명과 요약을 입력하세요."); onSave(form); }}><label>혜택명<input value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} /></label><div className="admin-editor-grid"><label>대상 업종<input value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })} /></label><label>지역<input value={form.region} onChange={(event) => setForm({ ...form, region: event.target.value })} /></label><label>신청 기간<input value={form.period} onChange={(event) => setForm({ ...form, period: event.target.value })} /></label><label>상태<select value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value })}><option>예정</option><option>접수 중</option><option>마감 임박</option><option>마감</option></select></label></div><label>공고 링크<input value={form.link} onChange={(event) => setForm({ ...form, link: event.target.value })} placeholder="https://" /></label><label>요약<textarea value={form.summary} onChange={(event) => setForm({ ...form, summary: event.target.value })} /></label></EditorShell>;
}

export function PromptEditor({ item, onClose, onSave }) {
  const [form, setForm] = useState(item || {
    id: "",
    name: "",
    group: "",
    promptType: "",
    stage: "1차",
    version: "v1.0",
    targetIndustry: "",
    status: "검토 중",
    updatedAt: "2026.06.16",
    owner: "관리자",
    summary: "",
    diagnosisRule: "",
    relayRule: "",
    planRule: "",
    outputRule: "",
    prohibitedRule: "",
    retestRule: "",
    dependencies: "",
  });

  return <EditorShell title={item ? "프롬프트 상세/수정" : "프롬프트 등록"} onClose={onClose} onSubmit={() => { if (!form.group.trim() || !form.summary.trim()) return alert("프롬프트 그룹과 요약을 입력하세요."); onSave(form); }}>
    <div className="admin-editor-grid">
      <label>프롬프트명<input value={form.name || ""} onChange={(event) => setForm({ ...form, name: event.target.value })} placeholder="예: 카페 1차 프롬프트" /></label>
      <label>프롬프트 그룹<input value={form.group} onChange={(event) => setForm({ ...form, group: event.target.value })} placeholder="예: 음식/외식" /></label>
      <label>프롬프트 유형<input value={form.promptType || ""} onChange={(event) => setForm({ ...form, promptType: event.target.value })} placeholder="예: 업종별 1차 프롬프트" /></label>
      <label>적용 단계<select value={form.stage || "1차"} onChange={(event) => setForm({ ...form, stage: event.target.value })}><option>1차</option><option>2차</option><option>프로필</option><option>전달</option><option>형식</option><option>안전</option><option>재진단</option></select></label>
      <label>버전<input value={form.version} onChange={(event) => setForm({ ...form, version: event.target.value })} placeholder="v1.0" /></label>
      <label>대상 업종<input value={form.targetIndustry} onChange={(event) => setForm({ ...form, targetIndustry: event.target.value })} placeholder="카페·베이커리" /></label>
      <label>상태<select value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value })}><option>사용 중</option><option>검토 중</option><option>비활성</option></select></label>
    </div>
    <label>요약<textarea value={form.summary} onChange={(event) => setForm({ ...form, summary: event.target.value })} placeholder="프롬프트의 목적과 적용 범위를 입력하세요." /></label>
    <label>연결 요소<textarea value={form.dependencies || ""} onChange={(event) => setForm({ ...form, dependencies: event.target.value })} placeholder="예: 1차 공통 + 업종 프로필 + 금지 규칙" /></label>
    <label>1차 진단 규칙<textarea value={form.diagnosisRule} onChange={(event) => setForm({ ...form, diagnosisRule: event.target.value })} placeholder="사장님 고민 우선 반영, 데이터 근거 기반 진단, 원인 단정 금지 등" /></label>
    <label>1차→2차 전달 요약 규칙<textarea value={form.relayRule || ""} onChange={(event) => setForm({ ...form, relayRule: event.target.value })} placeholder="2차 실행 계획에 넘길 저장 데이터 기준" /></label>
    <label>2차 실행 계획 규칙<textarea value={form.planRule} onChange={(event) => setForm({ ...form, planRule: event.target.value })} placeholder="이번 달 실행 1개, 4주 실행 계획, 시스템 비교 항목 등" /></label>
    <label>출력 형식 프롬프트<textarea value={form.outputRule || ""} onChange={(event) => setForm({ ...form, outputRule: event.target.value })} placeholder="화면 표시용 섹션과 저장 데이터 형식" /></label>
    <label>금지 제안/금지 표현 규칙<textarea value={form.prohibitedRule || ""} onChange={(event) => setForm({ ...form, prohibitedRule: event.target.value })} placeholder="근거 없는 가격 변경, 할인, 광고비 증액, 원인 단정 금지" /></label>
    <label>재진단 프롬프트<textarea value={form.retestRule || ""} onChange={(event) => setForm({ ...form, retestRule: event.target.value })} placeholder="이미 실행한 항목 반복 제외 기준" /></label>
  </EditorShell>;
}

export function InquiryEditor({ item, onClose, onSave }) {
  const answered = item.status === "답변 완료" && item.answer;
  const [status, setStatus] = useState(item.status === "처리 중" ? "처리 중" : "답변 완료");
  const [answer, setAnswer] = useState(item.answer || "");

  if (answered) {
    return <div className="admin-modal-backdrop" onMouseDown={onClose}><section className="admin-modal admin-editor" onMouseDown={(event) => event.stopPropagation()}><div><div><small>{item.id} · {item.type}</small><h2>{item.title}</h2></div><button onClick={onClose}>×</button></div><div className="inquiry-detail"><span>{item.writer}</span><span>{item.email}</span><span>{item.createdAt}</span></div><p className="inquiry-body">{item.content}</p><div className="answered-box"><b>답변 내용</b><p>{item.answer}</p><small>등록일 {item.answeredAt || "-"} · 등록 관리자 admin · 처리 상태 {item.status}</small></div><div className="admin-editor-actions"><button className="admin-primary" onClick={onClose}>확인</button></div></section></div>;
  }

  return <div className="admin-modal-backdrop" onMouseDown={onClose}><section className="admin-modal admin-editor" onMouseDown={(event) => event.stopPropagation()}><div><div><small>{item.id} · {item.type}</small><h2>{item.title}</h2></div><button onClick={onClose}>×</button></div><div className="inquiry-detail"><span>{item.writer}</span><span>{item.email}</span><span>{item.createdAt}</span></div><p className="inquiry-body">{item.content}</p><label>처리 상태<select value={status} onChange={(event) => setStatus(event.target.value)}><option>접수</option><option>처리 중</option><option>답변 완료</option></select></label><label>관리자 답변<textarea value={answer} onChange={(event) => setAnswer(event.target.value)} placeholder="사용자에게 표시할 답변을 입력하세요." /></label><div className="admin-editor-actions"><button onClick={onClose}>취소</button><button className="admin-primary" onClick={() => { if (status === "답변 완료" && !answer.trim()) return alert("답변 완료 시 답변 내용을 입력하세요."); onSave(item.id, status, answer); }}>답변 등록</button></div></section></div>;
}

function EditorShell({ title, onClose, onSubmit, children }) {
  return <div className="admin-modal-backdrop" onMouseDown={onClose}>
    <section className="admin-modal admin-editor admin-editor-shell" onMouseDown={(event) => event.stopPropagation()}>
      <div className="admin-editor-head"><h2>{title}</h2><button onClick={onClose}>×</button></div>
      <div className="admin-editor-body">{children}</div>
      <div className="admin-editor-actions"><button onClick={onClose}>취소</button><button className="admin-primary" onClick={onSubmit}>저장</button></div>
    </section>
  </div>;
}
