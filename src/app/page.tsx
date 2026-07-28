import { LoginForm } from "@/features/auth/components/login-form";

export default function Home() {
  return (
    <main className="login-page">
      <section className="login-introduction" aria-labelledby="login-title">
        <div className="brand" aria-label="Gestão de Multas">
          <span className="brand-mark" aria-hidden="true">GM</span>
          <span>Gestão de Multas</span>
        </div>

        <div className="introduction-content">
          <p className="eyebrow">Portal interno</p>
          <h1 id="login-title">Acompanhe suas multas com clareza.</h1>
          <p>
            Consulte informações, vencimentos e pagamentos em um único lugar.
          </p>
        </div>

        <p className="introduction-footer">Acesso exclusivo para colaboradores autorizados.</p>
      </section>

      <section className="login-panel" aria-labelledby="form-title">
        <div className="login-card">
          <div className="login-card-heading">
            <p className="eyebrow">Acesso ao sistema</p>
            <h2 id="form-title">Boas-vindas</h2>
            <p>Informe seus dados para entrar.</p>
          </div>

          <LoginForm />
        </div>
      </section>
    </main>
  );
}
