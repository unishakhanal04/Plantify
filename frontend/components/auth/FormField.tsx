"use client";

import { useState } from "react";
import Icon from "../common/Icon";

type FormFieldProps = React.InputHTMLAttributes<HTMLInputElement> & {
  id: string;
  label: string;
  /** Small link shown opposite the label. */
  action?: React.ReactNode;
  hint?: string;
  error?: string;
  ref?: React.Ref<HTMLInputElement>;
};

export default function FormField({ id, label, action, hint, error, type = "text", ...props }: FormFieldProps) {
  const [visible, setVisible] = useState(false);
  const isPassword = type === "password";
  const message = error ?? hint;

  return (
    <div className="mb-4">
      <div className="mb-1.5 flex items-center justify-between gap-4">
        <label htmlFor={id} className="text-sm font-semibold text-forest">
          {label}
        </label>
        {action}
      </div>
      <div className="relative">
        <input
          id={id}
          type={isPassword && visible ? "text" : type}
          aria-invalid={Boolean(error)}
          aria-describedby={message ? `${id}-message` : undefined}
          className={`field text-left [direction:ltr] placeholder:text-muted ${isPassword ? "!pr-12" : ""}`}
          {...props}
        />
        {isPassword && (
          <button
            type="button"
            aria-label={`${visible ? "Hide" : "Show"} ${label.toLowerCase()}`}
            onClick={() => setVisible(!visible)}
            className="absolute inset-y-0 right-0 grid w-11 place-items-center text-muted hover:text-forest"
          >
            <Icon name={visible ? "eyeOff" : "eye"} />
          </button>
        )}
      </div>
      {message && (
        <p id={`${id}-message`} className={`mt-1.5 ${error ? "text-sm text-danger" : "text-xs text-muted"}`}>
          {message}
        </p>
      )}
    </div>
  );
}
