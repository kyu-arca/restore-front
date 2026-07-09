import {
  getInlineClassName,
  getValidationActionClassName,
  getValidationInputClassName,
  signupMethods,
} from "./signupUtils";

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
      <SectionHeading id="signup-social-heading">간편 회원가입</SectionHeading>
      <div className="signup-method-buttons">
        {signupMethods.map((method) => (
          <button
            className={`signup-method-button ${method.provider}`}
            key={method.provider}
            type="button"
            onClick={() => onMethodClick(method.provider)}
          >
            <img src={method.imageSrc} alt={method.label} />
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
          aria-invalid={invalid.emailInputInvalid ? "true" : undefined}
          required
        />
        <button
          type="button"
          onClick={handlers.handleSendVerificationCode}
          disabled={loading.sendingCode}
        >
          {loading.sendingCode ? "발송 중" : "인증번호 발송"}
        </button>
      </div>
      {fieldErrors.emailFieldError && (
        <small className="auth-field-error">
          {fieldErrors.emailFieldError}
        </small>
      )}
      {messages.emailFieldNoticeMessage && (
        <small className="auth-field-hint verification-field-feedback">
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
          disabled={flags.emailVerified}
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
          disabled={loading.confirmingCode || flags.emailVerified}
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
          aria-live="polite"
        >
          {messages.verificationCountdownMessage}
        </small>
      )}
      {messages.verificationCodeFieldNoticeMessage && (
        <small className="auth-field-hint verification-field-feedback">
          {messages.verificationCodeFieldNoticeMessage}
        </small>
      )}
      {fieldErrors.verificationCodeFieldError && (
        <small className="auth-field-error">
          {fieldErrors.verificationCodeFieldError}
        </small>
      )}
    </>
  );
}

function PasswordRequirements({ hasLetterAndNumber, hasMinLength }) {
  return (
    <ul className="password-requirements" aria-label="비밀번호 조건">
      <li className={hasMinLength ? "complete" : "pending"}>8자 이상 입력</li>
      <li className={hasLetterAndNumber ? "complete" : "pending"}>
        영문과 숫자 포함
      </li>
    </ul>
  );
}

function PasswordFields({ form }) {
  const { fieldErrors, flags, handlers, messages, status, values } = form;

  return (
    <>
      <label htmlFor="signup-password">
        비밀번호 <RequiredMark />
      </label>
      <input
        id="signup-password"
        className={getValidationInputClassName(status.passwordInputStatus)}
        type="password"
        value={values.password}
        onChange={handlers.handlePasswordChange}
        onInput={handlers.handlePasswordChange}
        autoComplete="new-password"
        aria-invalid={
          status.passwordInputStatus === "mismatch" ? "true" : undefined
        }
        minLength={8}
        maxLength={72}
        required
      />
      <PasswordRequirements
        hasLetterAndNumber={flags.passwordHasLetterAndNumber}
        hasMinLength={flags.passwordHasMinLength}
      />
      {fieldErrors.passwordFieldError && (
        <small className="auth-field-error">
          {fieldErrors.passwordFieldError}
        </small>
      )}

      <label htmlFor="signup-password-confirm">
        비밀번호 확인 <RequiredMark />
      </label>
      <input
        id="signup-password-confirm"
        className={getValidationInputClassName(
          status.passwordConfirmInputStatus,
        )}
        type="password"
        value={values.passwordConfirm}
        onChange={handlers.handlePasswordConfirmChange}
        onInput={handlers.handlePasswordConfirmChange}
        onBlur={handlers.handlePasswordConfirmBlur}
        autoComplete="new-password"
        aria-describedby={
          status.passwordConfirmStatus
            ? "signup-password-confirm-feedback"
            : undefined
        }
        aria-invalid={
          status.passwordConfirmInputStatus === "mismatch" ? "true" : undefined
        }
        minLength={8}
        maxLength={72}
        required
      />
      {status.passwordConfirmStatus && (
        <small
          id="signup-password-confirm-feedback"
          className={`auth-field-hint password-confirm-feedback ${status.passwordConfirmStatus}`}
        >
          {messages.passwordConfirmMessage}
        </small>
      )}
      {fieldErrors.passwordConfirmFieldError && (
        <small className="auth-field-error">
          {fieldErrors.passwordConfirmFieldError}
        </small>
      )}
    </>
  );
}

function ProfileFields({ form }) {
  const { fieldErrors, flags, handlers, invalid, loading, status, values } =
    form;

  return (
    <>
      <label htmlFor="signup-nickname">닉네임</label>
      <div className={getInlineClassName(invalid.nicknameInputInvalid)}>
        <input
          id="signup-nickname"
          className={getValidationInputClassName(status.nicknameInputStatus)}
          value={values.nickname}
          onChange={handlers.handleNicknameChange}
          minLength={2}
          maxLength={12}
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
        <small className="auth-field-error">
          {fieldErrors.nicknameFieldError}
        </small>
      ) : (
        <small className="auth-field-hint">
          {values.nicknameCheck === "available"
            ? "사용 가능한 닉네임입니다."
            : values.nicknameCheck === "taken"
              ? "이미 사용 중인 닉네임입니다."
              : "입력하지 않으면 자동으로 생성됩니다."}
        </small>
      )}

      <label htmlFor="signup-name">이름</label>
      <input
        id="signup-name"
        value={values.name}
        onChange={handlers.handleNameChange}
        autoComplete="name"
        pattern="[ㄱ-ㅎㅏ-ㅣ가-힣]*"
      />

      <label htmlFor="signup-phone-number">연락처</label>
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
        aria-invalid={invalid.phoneNumberInputInvalid ? "true" : undefined}
        maxLength={11}
      />
      {fieldErrors.phoneNumberFieldError && (
        <small className="auth-field-error">
          {fieldErrors.phoneNumberFieldError}
        </small>
      )}

      <div className="auth-form-grid two">
        <div>
          <label htmlFor="signup-birth-date">생년월일</label>
          <input
            id="signup-birth-date"
            className={getValidationInputClassName(
              invalid.birthDateInputInvalid ? "mismatch" : "",
            )}
            type="text"
            value={values.birthDate}
            onChange={handlers.handleBirthDateChange}
            autoComplete="bday"
            inputMode="numeric"
            maxLength={6}
            pattern="\d{6}"
            aria-invalid={invalid.birthDateInputInvalid ? "true" : undefined}
            placeholder="예: 900101"
          />
          {fieldErrors.birthDateFieldError && (
            <small className="auth-field-error">
              {fieldErrors.birthDateFieldError}
            </small>
          )}
        </div>
        <div>
          <label htmlFor="signup-gender">성별</label>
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
  const { fieldErrors, handlers, invalid, values } = form;

  return (
    <>
      <label
        className="auth-check"
        data-testid="signup-terms-field"
        htmlFor="signup-terms"
      >
        <input
          id="signup-terms"
          className="auth-checkbox"
          type="checkbox"
          checked={values.termsAgreed}
          onChange={handlers.handleTermsChange}
          aria-invalid={invalid.termsInputInvalid ? "true" : undefined}
          required
        />
        서비스 이용약관 및 개인정보 처리방침 동의 <RequiredMark />
      </label>
      {fieldErrors.termsFieldError && (
        <small className="auth-field-error">
          {fieldErrors.termsFieldError}
        </small>
      )}

      <label className="auth-check">
        <input
          className="auth-checkbox"
          type="checkbox"
          checked={values.marketingConsent}
          onChange={handlers.handleMarketingConsentChange}
        />
        마케팅 정보 및 이벤트 혜택 수신 동의
      </label>
    </>
  );
}

export function GeneralSignupForm({ form }) {
  return (
    <section
      className="signup-form-section"
      aria-labelledby="signup-form-heading"
    >
      <SectionHeading id="signup-form-heading">일반 회원가입</SectionHeading>
      <form
        onSubmit={form.handlers.handleSignup}
        onInvalidCapture={form.handlers.handleSignupInvalid}
      >
        <EmailVerificationFields form={form} />
        <PasswordFields form={form} />
        <ProfileFields form={form} />
        <AgreementFields form={form} />

        {form.feedback.error && (
          <div className="auth-error">{form.feedback.error}</div>
        )}
        {form.feedback.message && (
          <div className="auth-message">{form.feedback.message}</div>
        )}
        <button
          className="auth-primary"
          type="submit"
          disabled={form.loading.submitting}
          onClick={form.handlers.handleSignupAttempt}
        >
          {form.loading.submitting ? "가입 중" : "회원가입"}
        </button>
      </form>
    </section>
  );
}
