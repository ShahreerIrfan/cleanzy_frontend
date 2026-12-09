export default function VerificationFields({ disabled }: { disabled: boolean }) {
  return (
    <div className="sign-in-field">
      <label htmlFor="sign-in-code">Verification code</label>
      <input id="sign-in-code" name="code" placeholder="000000" inputMode="numeric" autoComplete="one-time-code"
        pattern="[0-9]{6}" maxLength={6} required disabled={disabled} />
    </div>
  );
}
