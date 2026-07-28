"use client";

import { FormEvent, useState } from "react";

type FormErrors = {
  identifier?: string;
  password?: string;
};

export function LoginForm() {
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});
  const [formError, setFormError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);
    const identifier = String(formData.get("identifier") ?? "").trim();
    const password = String(formData.get("password") ?? "");
    const nextErrors: FormErrors = {};

    if (!identifier) {
      nextErrors.identifier = "Informe seu e-mail ou usuário.";
    }

    if (!password) {
      nextErrors.password = "Informe sua senha.";
    }

    setErrors(nextErrors);
    setFormError("");

    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch("/api/auth/login", {
        body: JSON.stringify({ identifier, password }),
        headers: { "Content-Type": "application/json" },
        method: "POST",
      });
      const data = await response.json().catch(() => null);

      if (!response.ok) {
        setFormError(data?.message ?? "Não foi possível entrar. Tente novamente.");
        return;
      }

      window.location.assign("/dashboard");
    } catch {
      setFormError("Não foi possível conectar ao sistema. Tente novamente.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form className="login-form" noValidate onSubmit={handleSubmit}>
      <div className="field-group">
        <label htmlFor="identifier">E-mail ou usuário</label>
        <input
          aria-describedby={errors.identifier ? "identifier-error" : undefined}
          aria-invalid={Boolean(errors.identifier)}
          autoComplete="username"
          id="identifier"
          name="identifier"
          onChange={() => {
            setErrors((current) => ({ ...current, identifier: undefined }));
            setFormError("");
          }}
          placeholder="nome@empresa.com"
          type="text"
        />
        {errors.identifier && <p className="field-error" id="identifier-error">{errors.identifier}</p>}
      </div>

      <div className="field-group">
        <label htmlFor="password">Senha</label>
        <div className="password-field">
          <input
            aria-describedby={errors.password ? "password-error" : undefined}
            aria-invalid={Boolean(errors.password)}
            autoComplete="current-password"
            id="password"
            name="password"
            onChange={() => {
              setErrors((current) => ({ ...current, password: undefined }));
              setFormError("");
            }}
            placeholder="Digite sua senha"
            type={showPassword ? "text" : "password"}
          />
          <button
            aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
            className="password-toggle"
            onClick={() => setShowPassword((current) => !current)}
            type="button"
          >
            {showPassword ? "Ocultar" : "Mostrar"}
          </button>
        </div>
        {errors.password && <p className="field-error" id="password-error">{errors.password}</p>}
      </div>

      {formError && <p className="form-error" role="alert">{formError}</p>}

      <button className="submit-button" disabled={isSubmitting} type="submit">
        {isSubmitting ? "Entrando..." : "Entrar"}
      </button>
    </form>
  );
}
