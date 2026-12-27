import { useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { Check, Download, KeyRound, RotateCcw, Upload } from 'lucide-react';
import type { AlbumItem } from '../../data/studio';
import { changeAdminPassword, type AdminAuthMode } from '../../lib/adminAuth';
import {
  downloadBackupJson,
  type InquiryRecord,
  type SiteConfig,
  type StudioBackup,
} from '../../lib/siteStore';

interface AdminSettingsTabProps {
  config: SiteConfig;
  albums: AlbumItem[];
  inquiries: InquiryRecord[];
  authToken: string;
  authMode: AdminAuthMode;
  onTokenChange: (token: string) => void;
  onSaveConfig: (config: SiteConfig) => void;
  onImportBackup: (backup: StudioBackup) => Promise<void>;
  onResetAll: () => Promise<void>;
}

export function AdminSettingsTab({
  config,
  albums,
  inquiries,
  authToken,
  authMode,
  onTokenChange,
  onSaveConfig,
  onImportBackup,
  onResetAll,
}: AdminSettingsTabProps) {
  const [draft, setDraft] = useState<SiteConfig>(config);
  const [savedFlag, setSavedFlag] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [pwdSaving, setPwdSaving] = useState(false);
  const [pwdMsg, setPwdMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(
    null
  );
  const importRef = useRef<HTMLInputElement>(null);

  const handleChangePassword = async (event: FormEvent) => {
    event.preventDefault();
    setPwdMsg(null);
    if (!currentPassword.trim()) {
      setPwdMsg({ type: 'err', text: 'Informe a senha atual.' });
      return;
    }
    if (newPassword.trim().length < 6) {
      setPwdMsg({
        type: 'err',
        text: 'A nova senha deve ter pelo menos 6 caracteres.',
      });
      return;
    }
    if (newPassword.trim() !== confirmNewPassword.trim()) {
      setPwdMsg({ type: 'err', text: 'As novas senhas não coincidem.' });
      return;
    }

    setPwdSaving(true);
    try {
      const result = await changeAdminPassword(
        authToken,
        currentPassword.trim(),
        newPassword.trim()
      );
      onTokenChange(result.token);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmNewPassword('');
      setPwdMsg({ type: 'ok', text: 'Senha alterada com sucesso.' });
    } catch (err: unknown) {
      setPwdMsg({
        type: 'err',
        text:
          err instanceof Error
            ? err.message
            : 'Não foi possível alterar a senha.',
      });
    } finally {
      setPwdSaving(false);
    }
  };

  const handleSave = () => {
    const digitsOnly = draft.phoneDisplay.replace(/\D/g, '');
    const wa = digitsOnly.startsWith('55') ? digitsOnly : `55${digitsOnly}`;
    const updated: SiteConfig = {
      ...draft,
      whatsappNumber: digitsOnly.length >= 10 ? wa : draft.whatsappNumber,
      phoneRaw: digitsOnly.length >= 10 ? `+${wa}` : draft.phoneRaw,
    };
    setDraft(updated);
    onSaveConfig(updated);
    setSavedFlag(true);
    window.setTimeout(() => setSavedFlag(false), 1800);
  };

  const handleImportFile = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const parsed = JSON.parse(reader.result as string) as StudioBackup;
        if (!parsed.config || !Array.isArray(parsed.albums)) {
          setStatusMsg('Arquivo de backup inválido.');
          return;
        }
        await onImportBackup(parsed);
        setDraft(parsed.config);
        setStatusMsg('Backup restaurado com sucesso.');
      } catch {
        setStatusMsg('Erro ao ler o arquivo JSON.');
      }
    };
    reader.readAsText(file);
    event.target.value = '';
  };

  return (
    <div className="space-y-6">
      <div className="bg-[#F4F1EC] border border-[#1F1D1A]/12 p-6 space-y-5">
        <div className="flex items-center justify-between gap-4 border-b border-[#1F1D1A]/10 pb-4">
          <h3 className="font-serif text-[25px] text-[#1F1D1A]">
            Contato & Identidade
          </h3>
          <button
            type="button"
            onClick={handleSave}
            className="inline-flex items-center gap-1.5 px-5 py-2 text-[12px] font-medium tracking-[0.06em] bg-[#1F1D1A] text-[#F4F1EC] hover:bg-[#34302B] transition-colors whitespace-nowrap cursor-pointer"
          >
            {savedFlag && <Check className="w-3.5 h-3.5" aria-hidden="true" />}
            <span>{savedFlag ? 'Salvo' : 'Salvar'}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="block">
            <span className="block text-[12px] text-[#3B3732] mb-1.5">
              Nome do estúdio
            </span>
            <input
              type="text"
              value={draft.brandName}
              onChange={(e) => setDraft({ ...draft, brandName: e.target.value })}
              className="w-full h-11 px-3.5 bg-[#EDE9E3]/70 border border-[#1F1D1A]/18 text-[14px]"
            />
          </label>

          <label className="block">
            <span className="block text-[12px] text-[#3B3732] mb-1.5">
              E-mail de contato / LGPD
            </span>
            <input
              type="email"
              value={draft.email}
              onChange={(e) => setDraft({ ...draft, email: e.target.value })}
              className="w-full h-11 px-3.5 bg-[#EDE9E3]/70 border border-[#1F1D1A]/18 text-[14px]"
            />
          </label>

          <label className="block">
            <span className="block text-[12px] text-[#3B3732] mb-1.5">
              Telefone / WhatsApp
            </span>
            <input
              type="tel"
              value={draft.phoneDisplay}
              onChange={(e) =>
                setDraft({ ...draft, phoneDisplay: e.target.value })
              }
              className="w-full h-11 px-3.5 bg-[#EDE9E3]/70 border border-[#1F1D1A]/18 text-[14px] tabular-nums"
            />
          </label>

          <label className="block">
            <span className="block text-[12px] text-[#3B3732] mb-1.5">
              Instagram (@)
            </span>
            <input
              type="text"
              value={draft.handle}
              onChange={(e) => setDraft({ ...draft, handle: e.target.value })}
              className="w-full h-11 px-3.5 bg-[#EDE9E3]/70 border border-[#1F1D1A]/18 text-[14px]"
            />
          </label>

          <label className="block sm:col-span-2">
            <span className="block text-[12px] text-[#3B3732] mb-1.5">
              Link completo do Instagram
            </span>
            <input
              type="url"
              value={draft.instagramUrl}
              onChange={(e) =>
                setDraft({ ...draft, instagramUrl: e.target.value })
              }
              className="w-full h-11 px-3.5 bg-[#EDE9E3]/70 border border-[#1F1D1A]/18 text-[13px]"
            />
          </label>

          <label className="block sm:col-span-2">
            <span className="block text-[12px] text-[#3B3732] mb-1.5">
              Região de atendimento
            </span>
            <input
              type="text"
              value={draft.region}
              onChange={(e) => setDraft({ ...draft, region: e.target.value })}
              className="w-full h-11 px-3.5 bg-[#EDE9E3]/70 border border-[#1F1D1A]/18 text-[14px]"
            />
          </label>
        </div>
      </div>

      {/* Dados Legais (Decreto nº 7.962/2013) */}
      <div className="bg-[#F4F1EC] border border-[#1F1D1A]/12 p-6 space-y-4">
        <div className="border-b border-[#1F1D1A]/10 pb-3">
          <h3 className="font-serif text-[25px] text-[#1F1D1A]">
            Dados Empresariais (opcional)
          </h3>
          <p className="text-[12.5px] text-[#5C564E] mt-1">
            Quando preenchidos, aparecem automaticamente no rodapé e nos Termos de Uso.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="block">
            <span className="block text-[12px] text-[#3B3732] mb-1.5">
              Razão social / Nome
            </span>
            <input
              type="text"
              value={draft.legalName}
              onChange={(e) => setDraft({ ...draft, legalName: e.target.value })}
              placeholder="Opcional"
              className="w-full h-11 px-3.5 bg-[#EDE9E3]/70 border border-[#1F1D1A]/18 text-[14px]"
            />
          </label>

          <label className="block">
            <span className="block text-[12px] text-[#3B3732] mb-1.5">
              CNPJ / CPF
            </span>
            <input
              type="text"
              value={draft.cnpj}
              onChange={(e) => setDraft({ ...draft, cnpj: e.target.value })}
              placeholder="00.000.000/0001-00"
              className="w-full h-11 px-3.5 bg-[#EDE9E3]/70 border border-[#1F1D1A]/18 text-[14px] tabular-nums"
            />
          </label>

          <label className="block sm:col-span-2">
            <span className="block text-[12px] text-[#3B3732] mb-1.5">
              Endereço comercial
            </span>
            <input
              type="text"
              value={draft.businessAddress}
              onChange={(e) =>
                setDraft({ ...draft, businessAddress: e.target.value })
              }
              placeholder="Opcional"
              className="w-full h-11 px-3.5 bg-[#EDE9E3]/70 border border-[#1F1D1A]/18 text-[14px]"
            />
          </label>
        </div>
      </div>

      {/* Backup & Reset */}
      <div className="bg-[#F4F1EC] border border-[#1F1D1A]/12 p-6 space-y-4">
        <div className="border-b border-[#1F1D1A]/10 pb-3">
          <h3 className="font-serif text-[25px] text-[#1F1D1A]">
            Backup dos Dados
          </h3>
          <p className="text-[12.5px] text-[#5C564E] mt-1">
            Exporte ou importe configurações, álbuns e mensagens em arquivo JSON.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => downloadBackupJson({ config, albums, inquiries })}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-[12px] bg-[#1F1D1A] text-[#F4F1EC] hover:bg-[#34302B] cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Exportar backup</span>
          </button>

          <input
            ref={importRef}
            type="file"
            accept="application/json"
            className="hidden"
            onChange={handleImportFile}
          />
          <button
            type="button"
            onClick={() => importRef.current?.click()}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-[12px] border border-[#1F1D1A]/20 text-[#1F1D1A] hover:bg-[#1F1D1A]/6 cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Importar backup</span>
          </button>

          <button
            type="button"
            onClick={() => {
              void onResetAll();
              setStatusMsg('Site restaurado para os valores padrão.');
            }}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-[12px] border border-[#8B2E24]/40 text-[#8B2E24] hover:bg-[#8B2E24]/8 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Restaurar tudo</span>
          </button>
        </div>

        {statusMsg && (
          <p className="text-[13px] text-[#3B3732]">{statusMsg}</p>
        )}
      </div>

      {/* Segurança & Senha de Acesso */}
      <div className="bg-[#F4F1EC] border border-[#1F1D1A]/12 p-6 space-y-4">
        <div className="border-b border-[#1F1D1A]/10 pb-3 flex items-center gap-2.5">
          <KeyRound className="w-4 h-4 text-[#5C564E]" aria-hidden="true" />
          <div>
            <h3 className="font-serif text-[25px] text-[#1F1D1A] leading-tight">
              Senha do Painel Administrativo
            </h3>
            <p className="text-[12.5px] text-[#5C564E] mt-0.5">
              {authMode === 'env'
                ? 'A senha atual é controlada pela variável de ambiente ADMIN_PASSWORD do servidor.'
                : 'Altere a senha usada para desbloquear o painel. Ela é armazenada criptografada no servidor.'}
            </p>
          </div>
        </div>

        {authMode !== 'env' && (
          <form onSubmit={handleChangePassword} className="space-y-4" noValidate>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <label className="block">
                <span className="block text-[12px] text-[#3B3732] mb-1.5">
                  Senha atual
                </span>
                <input
                  type="password"
                  autoComplete="current-password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className="w-full h-11 px-3.5 bg-[#EDE9E3]/70 border border-[#1F1D1A]/18 text-[14px]"
                />
              </label>

              <label className="block">
                <span className="block text-[12px] text-[#3B3732] mb-1.5">
                  Nova senha
                </span>
                <input
                  type="password"
                  autoComplete="new-password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full h-11 px-3.5 bg-[#EDE9E3]/70 border border-[#1F1D1A]/18 text-[14px]"
                />
              </label>

              <label className="block">
                <span className="block text-[12px] text-[#3B3732] mb-1.5">
                  Confirmar nova senha
                </span>
                <input
                  type="password"
                  autoComplete="new-password"
                  value={confirmNewPassword}
                  onChange={(e) => setConfirmNewPassword(e.target.value)}
                  className="w-full h-11 px-3.5 bg-[#EDE9E3]/70 border border-[#1F1D1A]/18 text-[14px]"
                />
              </label>
            </div>

            {pwdMsg && (
              <p
                role="alert"
                className={`text-[13px] ${
                  pwdMsg.type === 'err' ? 'text-[#8B2E24]' : 'text-[#2D5A3D]'
                }`}
              >
                {pwdMsg.text}
              </p>
            )}

            <button
              type="submit"
              disabled={pwdSaving}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-[12px] font-medium tracking-[0.06em] bg-[#1F1D1A] text-[#F4F1EC] hover:bg-[#34302B] disabled:opacity-60 transition-colors cursor-pointer"
            >
              <span>{pwdSaving ? 'Atualizando...' : 'Atualizar senha'}</span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
