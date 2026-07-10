import { useState } from "react";
import { Link } from "react-router";
import { CheckCircle2, Circle, Eye, EyeOff } from "lucide-react";

import { ROUTE_PATHS } from "../../config";
import {
  getInlineClassName,
  getValidationActionClassName,
  getValidationInputClassName,
  signupMethods,
} from "./signupUtils";

function joinDescribedBy(...ids) {
  return ids.filter(Boolean).join(" ") || undefined;
}

function RequiredMark() {
  return (
    <span
      className="required-mark"
      aria-label="필수 입력 항목"
      data-tooltip="필수 입력 항목입니다."
      title="필수 입력 항목입니다."
    >
      *
    </span>
  );
}

function SectionHeading({ children, id }) {
  return (
    <h2 className="signup-section-heading" id={id}>
      {children}
    </h2>
  );
}

export function SocialSignupSection({ onMethodClick }) {
  return (
    <section
      className="signup-social-section"
      aria-labelledby="signup-social-heading"
    >
      <SectionHeading id="signup-social-heading">
        소셜 계정으로 계속하기
      </SectionHeading>
      <div className="signup-method-buttons">
        {signupMethods.map((method) => (
          <button
            aria-label={method.label}
            className={`signup-method-button ${method.provider}`}
            key={method.provider}
            type="button"
            onClick={() => onMethodClick(method.provider)}
          >
            <img src={method.imageSrc} alt="" />
          </button>
        ))}
      </div>
    </section>
  );
}

function EmailVerificationFields({ form }) {
  const {
    fieldErrors,
    flags,
    handlers,
    invalid,
    loading,
    messages,
    status,
    values,
  } = form;

  return (
    <>
      <label htmlFor="signup-email">
        이메일 <RequiredMark />
      </label>
      <div className={getInlineClassName(invalid.emailInputInvalid)}>
        <input
          id="signup-email"
          className={getValidationInputClassName(status.emailInputStatus)}
          type="email"
          value={values.email}
          onChange={handlers.handleEmailChange}
          onBlur={handlers.handleEmailBlur}
          autoComplete="email"
          placeholder="예) user@email.com"
          aria-describedby={joinDescribedBy(
            fieldErrors.emailFieldError && "signup-email-error",
            messages.emailFieldNoticeMessage && "signup-email-notice",
          )}
          aria-invalid={invalid.emailInputInvalid ? "true" : undefined}
          required
        />
        <button
          type="button"
          onClick={handlers.handleSendVerificationCode}
          disabled={loading.sendingCode || loading.confirmingCode}
        >
          {loading.sendingCode
            ? "발송 중"
            : flags.verificationSent
              ? "인증번호 재발송"
              : "인증번호 발송"}
        </button>
      </div>
      {fieldErrors.emailFieldError && (
        <small
          className="auth-field-error"
          id="signup-email-error"
          role={messages.emailSendFailureMessage ? "alert" : undefined}
        >
          {fieldErrors.emailFieldError}
        </small>
      )}
      {messages.emailFieldNoticeMessage && (
        <small
          className="auth-field-hint verification-field-feedback"
          id="signup-email-notice"
          role="status"
        >
          {messages.emailFieldNoticeMessage}
        </small>
      )}

      <label htmlFor="signup-verification-code">
        인증번호 <RequiredMark />
      </label>
      <div className={getInlineClassName(invalid.verificationCodeInputInvalid)}>
        <input
          id="signup-verification-code"
          className={getValidationInputClassName(
            status.verificationCodeInputStatus,
          )}
          value={values.verificationCode}
          onChange={handlers.handleVerificationCodeChange}
          onPaste={handlers.handleVerificationCodePaste}
          inputMode="numeric"
          maxLength={5}
          pattern="\d{5}"
          autoComplete="one-time-code"
          placeholder="인증번호 5자리를 입력해 주세요"
          disabled={!flags.verificationSent || flags.emailVerified}
          aria-describedby={joinDescribedBy(
            messages.verificationCountdownMessage &&
              "signup-verification-countdown",
            messages.verificationCodeFieldNoticeMessage &&
              "signup-verification-notice",
            fieldErrors.verificationCodeFieldError &&
              "signup-verification-error",
          )}
          aria-invalid={
            invalid.verificationCodeInputInvalid ? "true" : undefined
          }
          required
        />
        <button
          className={getValidationActionClassName(
            status.verificationActionStatus,
          )}
          type="button"
          onClick={handlers.handleConfirmVerificationCode}
          disabled={
            !flags.verificationSent ||
            flags.verificationExpired ||
            loading.sendingCode ||
            loading.confirmingCode ||
            flags.emailVerified
          }
        >
          {flags.emailVerified
            ? "인증 완료"
            : loading.confirmingCode
              ? "확인 중"
              : "인증 확인"}
        </button>
      </div>
      {messages.verificationCountdownMessage && (
        <small
          className="auth-field-hint verification-countdown"
          id="signup-verification-countdown"
          role="timer"
        >
          {messages.verificationCountdownMessage}
        </small>
      )}
      {messages.verificationCodeFieldNoticeMessage && (
        <small
          className="auth-field-hint verification-field-feedback"
          id="signup-verification-notice"
          role="status"
        >
          {messages.verificationCodeFieldNoticeMessage}
        </small>
      )}
      {fieldErrors.verificationCodeFieldError && (
        <small className="auth-field-error" id="signup-verification-error">
          {fieldErrors.verificationCodeFieldError}
        </small>
      )}
    </>
  );
}

function PasswordRequirements({ hasLetterAndNumber, hasMinLength }) {
  return (
    <ul
      className="password-requirements"
      id="signup-password-requirements"
      aria-label="비밀번호 조건"
    >
      <li className={hasMinLength ? "complete" : "pending"}>
        {hasMinLength ? (
          <CheckCircle2 aria-hidden="true" />
        ) : (
          <Circle aria-hidden="true" />
        )}
        8자 이상 입력
      </li>
      <li className={hasLetterAndNumber ? "complete" : "pending"}>
        {hasLetterAndNumber ? (
          <CheckCircle2 aria-hidden="true" />
        ) : (
          <Circle aria-hidden="true" />
        )}
        영문과 숫자 포함
      </li>
    </ul>
  );
}

function PasswordFields({ form }) {
  const { fieldErrors, flags, handlers, messages, status, values } = form;
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [passwordConfirmVisible, setPasswordConfirmVisible] = useState(false);

  return (
    <>
      <label htmlFor="signup-password">
        비밀번호 <RequiredMark />
      </label>
      <div className="signup-password-control">
        <input
          id="signup-password"
          className={getValidationInputClassName(status.passwordInputStatus)}
          type={passwordVisible ? "text" : "password"}
          value={values.password}
          onChange={handlers.handlePasswordChange}
          onInput={handlers.handlePasswordChange}
          autoComplete="new-password"
          placeholder="영문과 숫자를 포함해 8자 이상"
          aria-describedby={joinDescribedBy(
            "signup-password-requirements",
            fieldErrors.passwordFieldError && "signup-password-error",
          )}
          aria-invalid={
            status.passwordInputStatus === "mismatch" ? "true" : undefined
          }
          minLength={8}
          maxLength={72}
          required
        />
        <button
          aria-label={passwordVisible ? "비밀번호 숨기기" : "비밀번호 보기"}
          aria-pressed={passwordVisible}
          className="signup-password-toggle"
          type="button"
          onClick={() => setPasswordVisible((visible) => !visible)}
        >
          {passwordVisible ? (
            <EyeOff aria-hidden="true" />
          ) : (
            <Eye aria-hidden="true" />
          )}
        </button>
      </div>
      {fieldErrors.passwordFieldError && (
        <small className="auth-field-error" id="signup-password-error">
          {fieldErrors.passwordFieldError}
        </small>
      )}

      <label htmlFor="signup-password-confirm">
        비밀번호 확인 <RequiredMark />
      </label>
      <div className="signup-password-control">
        <input
          id="signup-password-confirm"
          className={getValidationInputClassName(
            status.passwordConfirmInputStatus,
          )}
          type={passwordConfirmVisible ? "text" : "password"}
          value={values.passwordConfirm}
          onChange={handlers.handlePasswordConfirmChange}
          onInput={handlers.handlePasswordConfirmChange}
          onBlur={handlers.handlePasswordConfirmBlur}
          autoComplete="new-password"
          placeholder="비밀번호를 다시 입력해 주세요"
          aria-describedby={joinDescribedBy(
            status.passwordConfirmStatus && "signup-password-confirm-feedback",
            fieldErrors.passwordConfirmFieldError &&
              "signup-password-confirm-error",
          )}
          aria-invalid={
            status.passwordConfirmInputStatus === "mismatch"
              ? "true"
              : undefined
          }
          minLength={8}
          maxLength={72}
          required
        />
        <button
          aria-label={
            passwordConfirmVisible
              ? "비밀번호 확인 숨기기"
              : "비밀번호 확인 보기"
          }
          aria-pressed={passwordConfirmVisible}
          className="signup-password-toggle"
          type="button"
          onClick={() => setPasswordConfirmVisible((visible) => !visible)}
        >
          {passwordConfirmVisible ? (
            <EyeOff aria-hidden="true" />
          ) : (
            <Eye aria-hidden="true" />
          )}
        </button>
      </div>
      {status.passwordConfirmStatus && (
        <small
          id="signup-password-confirm-feedback"
          className={`auth-field-hint password-confirm-feedback ${status.passwordConfirmStatus}`}
        >
          {messages.passwordConfirmMessage}
        </small>
      )}
      {fieldErrors.passwordConfirmFieldError && (
        <small className="auth-field-error" id="signup-password-confirm-error">
          {fieldErrors.passwordConfirmFieldError}
        </small>
      )}
      <PasswordRequirements
        hasLetterAndNumber={flags.passwordHasLetterAndNumber}
        hasMinLength={flags.passwordHasMinLength}
      />
    </>
  );
}

function ProfileFields({ form }) {
  const {
    fieldErrors,
    flags,
    handlers,
    invalid,
    loading,
    messages,
    status,
    values,
  } = form;

  return (
    <>
      <label htmlFor="signup-nickname">닉네임 (선택)</label>
      <div className={getInlineClassName(invalid.nicknameInputInvalid)}>
        <input
          id="signup-nickname"
          className={getValidationInputClassName(status.nicknameInputStatus)}
          value={values.nickname}
          onChange={handlers.handleNicknameChange}
          minLength={2}
          maxLength={12}
          aria-describedby={
            fieldErrors.nicknameFieldError ||
            messages.nicknameFieldNoticeMessage
              ? "signup-nickname-feedback"
              : undefined
          }
          aria-invalid={invalid.nicknameInputInvalid ? "true" : undefined}
          placeholder="커뮤니티와 서비스에 표시될 이름"
        />
        <button
          className={getValidationActionClassName(status.nicknameActionStatus)}
          type="button"
          onClick={handlers.handleNicknameCheck}
          disabled={loading.checkingNickname || flags.nicknameAvailable}
        >
          {flags.nicknameAvailable
            ? "사용 가능"
            : loading.checkingNickname
              ? "확인 중"
              : "중복 확인"}
        </button>
      </div>
      {fieldErrors.nicknameFieldError ? (
        <small
          className="auth-field-error"
          id="signup-nickname-feedback"
          role={values.nicknameCheck === "failed" ? "alert" : undefined}
        >
          {fieldErrors.nicknameFieldError}
        </small>
      ) : messages.nicknameFieldNoticeMessage ? (
        <small
          className="auth-field-hint"
          id="signup-nickname-feedback"
          role="status"
        >
          {messages.nicknameFieldNoticeMessage}
        </small>
      ) : null}

      <label htmlFor="signup-name">이름 (선택)</label>
      <input
        id="signup-name"
        value={values.name}
        onChange={handlers.handleNameChange}
        autoComplete="name"
        maxLength={100}
        placeholder="실명을 입력해 주세요"
      />

      <label htmlFor="signup-phone-number">연락처 (선택)</label>
      <input
        id="signup-phone-number"
        className={getValidationInputClassName(
          invalid.phoneNumberInputInvalid ? "mismatch" : "",
        )}
        value={values.phoneNumber}
        onChange={handlers.handlePhoneNumberChange}
        onPaste={handlers.handlePhoneNumberPaste}
        autoComplete="tel"
        inputMode="numeric"
        aria-describedby={
          fieldErrors.phoneNumberFieldError ? "signup-phone-error" : undefined
        }
        aria-invalid={invalid.phoneNumberInputInvalid ? "true" : undefined}
        maxLength={13}
        placeholder="010-1234-5678"
      />
      {fieldErrors.phoneNumberFieldError && (
        <small className="auth-field-error" id="signup-phone-error">
          {fieldErrors.phoneNumberFieldError}
        </small>
      )}

      <div className="auth-form-grid two">
        <div>
          <label htmlFor="signup-birth-date">생년월일 (선택)</label>
          <input
            id="signup-birth-date"
            className={getValidationInputClassName(
              invalid.birthDateInputInvalid ? "mismatch" : "",
            )}
            type="date"
            value={values.birthDate}
            onChange={handlers.handleBirthDateChange}
            autoComplete="bday"
            max={flags.maxBirthDate}
            aria-describedby={
              fieldErrors.birthDateFieldError
                ? "signup-birth-date-error"
                : undefined
            }
            aria-invalid={invalid.birthDateInputInvalid ? "true" : undefined}
          />
          {fieldErrors.birthDateFieldError && (
            <small className="auth-field-error" id="signup-birth-date-error">
              {fieldErrors.birthDateFieldError}
            </small>
          )}
        </div>
        <div>
          <label htmlFor="signup-gender">성별 (선택)</label>
          <select
            id="signup-gender"
            value={values.gender}
            onChange={handlers.handleGenderChange}
          >
            <option value="">미입력</option>
            <option value="FEMALE">여성</option>
            <option value="MALE">남성</option>
            <option value="OTHER">기타</option>
          </select>
        </div>
      </div>
    </>
  );
}

function AgreementFields({ form }) {
  const { fieldErrors, flags, handlers, invalid, values } = form;

  return (
    <section
      className="signup-agreement-section"
      aria-labelledby="signup-agreement-heading"
    >
      <SectionHeading id="signup-agreement-heading">약관 동의</SectionHeading>
      <label
        className="auth-check signup-all-agreement"
        htmlFor="signup-all-agreements"
      >
        <input
          id="signup-all-agreements"
          className="auth-checkbox"
          type="checkbox"
          checked={flags.allAgreed}
          onChange={handlers.handleAllAgreementsChange}
        />
        모두 동의합니다.
      </label>

      <div className="signup-agreement-list">
        <div className="signup-agreement-row">
          <label className="auth-check" htmlFor="signup-service-terms">
            <input
              id="signup-service-terms"
              className="auth-checkbox"
              type="checkbox"
              checked={values.serviceTermsAgreed}
              onChange={handlers.handleServiceTermsChange}
              aria-describedby={
                invalid.serviceTermsInputInvalid
                  ? "signup-terms-error"
                  : undefined
              }
              aria-invalid={
                invalid.serviceTermsInputInvalid ? "true" : undefined
              }
              required
            />
            (필수) 서비스 이용약관에 동의합니다.
          </label>
          <Link to={ROUTE_PATHS.terms} target="_blank" rel="noreferrer">
            서비스 이용약관
          </Link>
        </div>

        <div className="signup-agreement-row">
          <label className="auth-check" htmlFor="signup-privacy">
            <input
              id="signup-privacy"
              className="auth-checkbox"
              type="checkbox"
              checked={values.privacyAgreed}
              onChange={handlers.handlePrivacyChange}
              aria-describedby={
                invalid.privacyInputInvalid ? "signup-terms-error" : undefined
              }
              aria-invalid={invalid.privacyInputInvalid ? "true" : undefined}
              required
            />
            (필수) 개인정보 처리방침에 동의합니다.
          </label>
          <Link to={ROUTE_PATHS.privacy} target="_blank" rel="noreferrer">
            개인정보 처리방침
          </Link>
        </div>

        <label
          className="auth-check signup-marketing-check"
          htmlFor="signup-marketing-consent"
        >
          <input
            id="signup-marketing-consent"
            className="auth-checkbox"
            type="checkbox"
            checked={values.marketingConsent}
            onChange={handlers.handleMarketingConsentChange}
          />
          (선택) 마케팅 정보 및 이벤트 혜택 수신에 동의합니다.
        </label>
      </div>
      {fieldErrors.termsFieldError && (
        <small className="auth-field-error" id="signup-terms-error">
          {fieldErrors.termsFieldError}
        </small>
      )}
    </section>
  );
}

export function GeneralSignupForm({ form }) {
  return (
    <section
      className="signup-form-section"
      aria-labelledby="signup-form-heading"
    >
      <h2 className="signup-visually-hidden" id="signup-form-heading">
        이메일로 회원가입
      </h2>
      <form
        className="signup-form"
        onSubmit={form.handlers.handleSignup}
        onInvalidCapture={form.handlers.handleSignupInvalid}
      >
        <div className="signup-form-columns">
          <section
            className="signup-form-column signup-account-fields"
            aria-labelledby="signup-account-heading"
          >
            <SectionHeading id="signup-account-heading">
              계정 정보
            </SectionHeading>
            <EmailVerificationFields form={form} />
            <PasswordFields form={form} />
          </section>

          <section
            className="signup-form-column signup-profile-fields"
            aria-labelledby="signup-profile-heading"
          >
            <SectionHeading id="signup-profile-heading">
              추가 프로필 (선택)
            </SectionHeading>
            <p className="signup-section-description">
              서비스 이용에 참고되는 정보이며, 가입 후에도 수정할 수 있어요.
            </p>
            <ProfileFields form={form} />
          </section>
        </div>
        <AgreementFields form={form} />

        {form.feedback.error && (
          <div className="auth-error" role="alert">
            {form.feedback.error}
          </div>
        )}
        {form.feedback.message && (
          <div className="auth-message" role="status">
            {form.feedback.message}
          </div>
        )}
        <button
          className="auth-primary signup-submit"
          type="submit"
          disabled={form.loading.submitting}
          onClick={form.handlers.handleSignupAttempt}
        >
          {form.loading.submitting ? "가입 중" : "회원가입"}
        </button>
        <p
          className={`signup-submit-hint${
            form.progress.completed === form.progress.total
              ? " is-complete"
              : ""
          }`}
          aria-label={`필수 가입 항목 ${form.progress.completed}/${form.progress.total} 완료`}
          role="status"
        >
          {form.progress.completed === form.progress.total ? (
            <CheckCircle2 aria-hidden="true" />
          ) : (
            <Circle aria-hidden="true" />
          )}{" "}
          필수 가입 항목 {form.progress.completed}/{form.progress.total} 완료
        </p>
      </form>
    </section>
  );
}
