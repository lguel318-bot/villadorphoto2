import { useEffect, useState, type FormEvent } from 'react';
import { ArrowLeft, Eye, EyeOff, Lock, ShieldCheck } from 'lucide-react';
import {
  fetchAdminStatus,
  loginAdmin,
  setupAdminPassword,
  type AdminAuthMode,
} from '../lib/adminAuth';

interface AdminAuthGateProps {
  brandName: string;
  onAuthenticated: (token: string, mode: AdminAuthMode) => void;
  onBackToSite: () => void;
}

export function AdminAuthGate({
  brandName,
  onAuthenticated,
  onBackToSite,
}: AdminAuthGateProps) {
  const [mode, setMode] = useState<AdminAuthMode | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    let active = true;
    setIsLoading(true);
    setErrorMsg('');

    void fetchAdminStatus(null)
      .then((status) => {
        if (!active) return;
        setMode(status.mode);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setErrorMsg(
          err instanceof Error
            ? err.message
            : 'Não foi possível conectar ao servidor de autenticação.'
        );
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const handleSetupSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setErrorMsg('');

    if (password.trim().length < 6) {
      setErrorMsg('Escolha uma senha com pelo menos 6 caracteres.');
      return;
    }
    if (password.trim() !== confirmPassword.trim()) {
      setErrorMsg('As senhas não coincidem.');
      return;
    }

    setSubmitting(true);
    try {
      const session = await setupAdminPassword(password.trim());
      setPassword('');
      setConfirmPassword('');
      onAuthenticated(session.token, session.mode);
    } catch (err: unknown) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Não foi possível definir a senha.'
      );
      // Re-check status in case another tab already claimed setup
      void fetchAdminStatus(null)
        .then((status) => setMode(status.mode))
        .catch(() => {});
    } finally {
      setSubmitting(false);
    }
  };

  const handleLoginSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setErrorMsg('');

    if (!password.trim()) {
      setErrorMsg('Digite sua senha de acesso.');
      return;
    }

    setSubmitting(true);
    try {
      const session = await loginAdmin(password.trim());
      setPassword('');
      onAuthenticated(session.token, session.mode);
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Senha incorreta.');
    } finally {
      setSubmitting(false);
    }
  };

  const isSetup = mode === 'setup';
  const isUnconfigured = mode === 'unconfigured';

  return (
    <div className="min-h-screen bg-[#EDE9E3] text-[#1F1D1A] flex flex-col justify-between p-5 sm:p-8">
      <div className="flex items-center justify-between">
        <span className="font-serif text-[24px] leading-none text-[#1F1D1A]">
          {brandName}
        </span>
        <button
          type="button"
          onClick={onBackToSite}
          className="inline-flex items-center gap-2 px-3.5 py-2 text-[12px] tracking-[0.04em] border border-[#1F1D1A]/18 text-[#1F1D1A] hover:bg-[#1F1D1A]/6 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Voltar ao site</span>
        </button>
      </div>

      <div className="flex-1 flex items-center justify-center py-10">
        <div className="w-full max-w-[440px] bg-[#F4F1EC] border border-[#1F1D1A]/14 p-7 sm:p-9">
          <div className="flex items-center gap-2.5 text-[#5C564E] mb-4">
            {isSetup ? (
              <ShieldCheck className="w-4 h-4 stroke-[1.6]" aria-hidden="true" />
            ) : (
              <Lock className="w-4 h-4 stroke-[1.6]" aria-hidden="true" />
            )}
            <span className="text-[11.5px] tracking-[0.16em]">
              {isSetup ? 'Primeiro acesso' : 'Área restrita'}
            </span>
          </div>

          <h1 className="font-serif text-[34px] leading-[1.08] font-normal text-[#1F1D1A]">
            {isSetup ? 'Crie sua senha' : 'Painel Administrativo'}
          </h1>

          <p className="mt-3 text-[13.5px] leading-relaxed text-[#4C4740]">
            {isLoading
              ? 'Verificando proteção de acesso...'
              : isUnconfigured
                ? 'A autenticação do servidor ainda não foi configurada neste ambiente.'
                : isSetup
                  ? 'Defina uma senha exclusiva para bloquear o acesso ao painel. Ela será salva de forma criptografada no servidor.'
                  : 'Digite sua senha para gerenciar álbuns, textos, orçamentos e configurações.'}
          </p>

          {!isLoading && isUnconfigured && (
            <div className="mt-6 p-4 bg-[#EDE9E3]/70 border border-[#1F1D1A]/15 text-[13px] leading-relaxed text-[#3B3732] space-y-2">
              <p>
                Nas configurações da sua hospedagem (Vercel ou Netlify), acesse{' '}
                <strong>Environment Variables</strong>, adicione a variável{' '}
                <strong>ADMIN_PASSWORD</strong> com a sua senha e faça um novo
                deploy.
              </p>
            </div>
          )}

          {!isLoading && mode !== null && !isUnconfigured && (
            <form
              onSubmit={isSetup ? handleSetupSubmit : handleLoginSubmit}
              className="mt-6 space-y-4"
              noValidate
            >
              <label className="block">
                <span className="block text-[12px] text-[#3B3732] mb-1.5">
                  {isSetup ? 'Nova senha (mín. 6 caracteres)' : 'Senha'}
                </span>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    autoFocus
                    autoComplete={isSetup ? 'new-password' : 'current-password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={isSetup ? 'Crie uma senha forte' : '••••••••'}
                    className="w-full h-11 pl-3.5 pr-11 bg-[#EDE9E3]/75 border border-[#1F1D1A]/20 text-[14px] text-[#1F1D1A] placeholder:text-[#5C564E]/60 focus:outline-none focus:border-[#1F1D1A] transition-colors"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
                    className="absolute right-0 top-0 h-11 w-11 inline-flex items-center justify-center text-[#5C564E] hover:text-[#1F1D1A] cursor-pointer"
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" aria-hidden="true" />
                    ) : (
                      <Eye className="w-4 h-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
              </label>

              {isSetup && (
                <label className="block">
                  <span className="block text-[12px] text-[#3B3732] mb-1.5">
                    Confirmar senha
                  </span>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Repita a senha"
                    className="w-full h-11 px-3.5 bg-[#EDE9E3]/75 border border-[#1F1D1A]/20 text-[14px] text-[#1F1D1A] placeholder:text-[#5C564E]/60 focus:outline-none focus:border-[#1F1D1A] transition-colors"
                  />
                </label>
              )}

              {errorMsg && (
                <p role="alert" className="text-[13px] text-[#8B2E24]">
                  {errorMsg}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full h-11 bg-[#1F1D1A] text-[#F4F1EC] text-[12px] font-medium tracking-[0.1em] hover:bg-[#34302B] disabled:opacity-60 transition-colors cursor-pointer"
              >
                {submitting
                  ? 'Verificando...'
                  : isSetup
                    ? 'Definir senha e entrar'
                    : 'Entrar no painel'}
              </button>
            </form>
          )}

          {!isLoading && mode === null && errorMsg && (
            <div className="mt-6 space-y-3">
              <p role="alert" className="text-[13px] text-[#8B2E24]">
                {errorMsg}
              </p>
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="px-4 py-2 text-[12px] border border-[#1F1D1A]/20 text-[#1F1D1A] hover:bg-[#1F1D1A]/6 cursor-pointer"
              >
                Tentar novamente
              </button>
            </div>
          )}
        </div>
      </div>

      <p className="text-center text-[11px] text-[#5C564E]">
        A sessão expira automaticamente ao fechar a página ou sair do painel.
      </p>
    </div>
  );
}
