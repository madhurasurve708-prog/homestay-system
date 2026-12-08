import React, { useState } from 'react';
import { KeyRound, ShieldAlert, UserCheck, UserPlus, UserX } from 'lucide-react';
import { useHms } from '../context/HmsContext';
import { useTranslation } from '../i18n/LanguageContext';
import type { AuditLogItem, StaffAccount } from '../types/hms';

interface AdminStaffSectionProps {
  users: StaffAccount[];
  auditLogs: AuditLogItem[];
}

export const AdminStaffSection: React.FC<AdminStaffSectionProps> = ({ users, auditLogs }) => {
  const { createDemoStaffAccount, resetDemoStaffPassword, toggleStaffActive } = useHms();
  const { language, t } = useTranslation();

  const [name, setName] = useState('');
  const [role, setRole] = useState<'kitchen' | 'checkout'>('kitchen');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [generatedCreds, setGeneratedCreds] = useState<{
    username: string;
    temporaryPassword: string;
  } | null>(null);
  const [error, setError] = useState('');

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setGeneratedCreds(null);
    try {
      const res = createDemoStaffAccount({ name, role, email, phone });
      setGeneratedCreds({
        username: res.staff.username,
        temporaryPassword: res.temporaryPassword,
      });
      setName('');
      setEmail('');
      setPhone('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create staff account.');
    }
  };

  const handleReset = (id: string) => {
    setError('');
    try {
      const res = resetDemoStaffPassword(id);
      setGeneratedCreds(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not reset password.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-[1fr_1.3fr]">
        <form
          onSubmit={handleCreate}
          className="space-y-4 rounded-2xl border border-[#e6dfd2] bg-white p-6 shadow-xs"
        >
          <div className="flex items-center gap-2 border-b border-[#f0eae0] pb-3">
            <UserPlus className="h-5 w-5 text-[#b58b4c]" />
            <h3 className="font-display text-2xl text-[#18362e]">
              {language === 'mr' ? 'नवीन डेमो स्टाफ खाते तयार करा' : 'Add Demo Staff Account'}
            </h3>
          </div>
          <p className="text-xs text-stone-500">
            {language === 'mr'
              ? 'ब्राउझरच्या localStorage मध्ये नवीन स्टाफ लॉगिन खाते तयार करते.'
              : 'Creates an additional browser-local demo staff login stored in localStorage.'}
          </p>

          <label className="block text-xs font-bold text-stone-700">
            {t('common.name')} *
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Suresh Sawant"
              className="mt-1 h-10 w-full rounded-lg border border-stone-300 px-3 text-sm"
            />
          </label>

          <label className="block text-xs font-bold text-stone-700">
            Dashboard Role *
            <select
              value={role}
              onChange={(e) => setRole(e.target.value as 'kitchen' | 'checkout')}
              className="mt-1 h-10 w-full rounded-lg border border-stone-300 px-3 text-sm font-semibold"
            >
              <option value="kitchen">Kitchen Staff (Orders &amp; Prep)</option>
              <option value="checkout">Checkout Staff (Front Desk &amp; Billing)</option>
            </select>
          </label>

          <div className="grid grid-cols-2 gap-3">
            <label className="block text-xs font-bold text-stone-700">
              Email (optional)
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1 h-10 w-full rounded-lg border border-stone-300 px-3 text-xs"
              />
            </label>
            <label className="block text-xs font-bold text-stone-700">
              Phone (optional)
              <input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="mt-1 h-10 w-full rounded-lg border border-stone-300 px-3 text-xs"
              />
            </label>
          </div>

          {error && <p className="rounded-lg bg-rose-50 px-3 py-2 text-xs text-rose-800">{error}</p>}

          <button
            type="submit"
            className="w-full rounded-xl bg-[#183a31] py-3 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#245247]"
          >
            Create Demo Account
          </button>

          {generatedCreds && (
            <div className="rounded-xl border-2 border-emerald-400 bg-emerald-50 p-4 text-xs">
              <p className="font-black uppercase tracking-wider text-emerald-900">
                Generated Demo Credentials
              </p>
              <p className="mt-2">
                <strong>Login ID:</strong>{' '}
                <code className="rounded bg-white px-2 py-0.5 font-mono text-sm font-bold">
                  {generatedCreds.username}
                </code>
              </p>
              <p className="mt-1.5">
                <strong>Password:</strong>{' '}
                <code className="rounded bg-white px-2 py-0.5 font-mono text-sm font-bold">
                  {generatedCreds.temporaryPassword}
                </code>
              </p>
            </div>
          )}
        </form>

        <section className="rounded-2xl border border-[#e6dfd2] bg-white p-6 shadow-xs">
          <h3 className="font-display text-2xl text-[#18362e]">
            {t('admin.nav.staff')} ({users.length})
          </h3>
          <div className="mt-4 divide-y divide-stone-100">
            {users.map((u) => {
              const isCore = ['admin', 'kitchen01', 'checkout01'].includes(u.username);
              return (
                <div key={u.id} className="flex flex-wrap items-center justify-between gap-3 py-3.5 text-xs">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-[#18362e]">{u.name}</span>
                      <span className="rounded-full bg-[#f4efe4] px-2.5 py-0.5 text-[10px] font-bold uppercase text-[#9b763f]">
                        {u.role}
                      </span>
                      {!u.isActive && (
                        <span className="rounded-full bg-rose-100 px-2 py-0.5 text-[10px] font-bold text-rose-800">
                          Disabled
                        </span>
                      )}
                    </div>
                    <p className="mt-1 font-mono text-[11px] text-stone-500">ID: {u.username}</p>
                  </div>

                  {!isCore ? (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleReset(u.id)}
                        className="inline-flex items-center gap-1 rounded-lg border border-stone-300 px-2.5 py-1.5 font-bold hover:bg-stone-50"
                      >
                        <KeyRound className="h-3.5 w-3.5" /> Reset Password
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleStaffActive(u.id)}
                        className="inline-flex items-center gap-1 rounded-lg border border-stone-300 px-2.5 py-1.5 font-bold hover:bg-stone-50"
                      >
                        {u.isActive ? (
                          <>
                            <UserX className="h-3.5 w-3.5 text-rose-600" /> Disable
                          </>
                        ) : (
                          <>
                            <UserCheck className="h-3.5 w-3.5 text-emerald-600" /> Enable
                          </>
                        )}
                      </button>
                    </div>
                  ) : (
                    <span className="rounded-full bg-stone-100 px-2.5 py-1 text-[10px] font-semibold text-stone-500">
                      Core Demo Account
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </div>

      <section className="rounded-2xl border border-[#e6dfd2] bg-white p-6 shadow-xs">
        <div className="flex items-center gap-2 border-b border-[#f0eae0] pb-3">
          <ShieldAlert className="h-5 w-5 text-[#b58b4c]" />
          <h3 className="font-display text-2xl text-[#18362e]">
            {t('admin.overview.staffActivityLog')}
          </h3>
        </div>
        <div className="mt-4 max-h-96 overflow-y-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-stone-200 bg-[#faf7f1] text-[10px] font-bold uppercase text-stone-500">
                <th className="p-2.5">Time</th>
                <th className="p-2.5">User</th>
                <th className="p-2.5">Role</th>
                <th className="p-2.5">Action</th>
                <th className="p-2.5">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {auditLogs.map((log) => (
                <tr key={log.id}>
                  <td className="whitespace-nowrap p-2.5 text-stone-500">
                    {new Date(log.createdAt).toLocaleString('en-IN', {
                      dateStyle: 'short',
                      timeStyle: 'short',
                    })}
                  </td>
                  <td className="p-2.5 font-mono font-bold text-[#18362e]">{log.actorUsername}</td>
                  <td className="p-2.5 uppercase">{log.actorRole}</td>
                  <td className="p-2.5 font-semibold">{log.action}</td>
                  <td className="p-2.5 text-stone-600">{log.details}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
