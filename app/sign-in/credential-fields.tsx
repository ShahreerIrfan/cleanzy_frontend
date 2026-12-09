import { useState } from "react";
import SignInIcon from "./sign-in-icon";

export default function CredentialFields({ disabled }: { disabled: boolean }) {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <>
      <div className="sign-in-field">
        <label htmlFor="sign-in-email">Email address</label>
        <div className="sign-in-input">
          <SignInIcon name="mail" />
          <input id="sign-in-email" name="email" type="email" autoComplete="username" autoCapitalize="none"
            spellCheck={false} placeholder="you@example.com" maxLength={254} required disabled={disabled} />
        </div>
      </div>
      <div className="sign-in-field">
        <label htmlFor="sign-in-password">Password</label>
        <div className="sign-in-input">
          <SignInIcon name="lock" />
          <input id="sign-in-password" name="password" type={showPassword ? "text" : "password"}
            autoComplete="current-password" placeholder="Enter your password" maxLength={128} required disabled={disabled} />
          <button className="sign-in-password-toggle" type="button" aria-controls="sign-in-password"
            aria-label={showPassword ? "Hide password" : "Show password"} disabled={disabled}
            onClick={() => setShowPassword(visible => !visible)}>
            <SignInIcon name={showPassword ? "eye" : "eye-off"} />
          </button>
        </div>
      </div>
    </>
  );
}


// ....