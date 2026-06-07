import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  getAdminStats,
  getAdminUsers,
  getAdminUserDetail,
  patchAdminUser,
  getAdminExamens,
  getAdminDataset,
} from '../api/admin';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import PageScan from '../components/PageScan';
import BracketedCard from '../components/BracketedCard';

const TABS = ['overview', 'doctors', 'activity', 'dataset'];

function formatDate(iso, lang) {
  if (!iso) return '—';
  return new Date(iso).toLocaleString(lang === 'fr' ? 'fr-FR' : 'en-GB', {
    dateStyle: 'short',
    timeStyle: 'short',
  });
}

function StatCard({ label, value, sub, accent }) {
  return (
    <BracketedCard className="admin-stat-card p-4">
      <p className="font-ui text-[9px] uppercase tracking-[0.14em]" style={{ color: 'var(--text-dim)' }}>
        {label}
      </p>
      <p
        className="mt-2 font-display text-[28px] font-bold leading-none"
        style={{ color: accent || 'var(--text-primary)' }}
      >
        {value}
      </p>
      {sub && (
        <p className="mt-1 font-ui text-[10px]" style={{ color: 'var(--text-secondary)' }}>
          {sub}
        </p>
      )}
    </BracketedCard>
  );
}

export default function AdminPage() {
  const { user } = useAuth();
  const { lang, t } = useLanguage();
  const navigate = useNavigate();
  const [tab, setTab] = useState('overview');
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [examens, setExamens] = useState([]);
  const [dataset, setDataset] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [userSearch, setUserSearch] = useState('');
  const [examSearch, setExamSearch] = useState('');
  const [fractureFilter, setFractureFilter] = useState('all');
  const [selectedUserId, setSelectedUserId] = useState(null);
  const [userDetail, setUserDetail] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState(null);

  const loadOverview = useCallback(async () => {
    const data = await getAdminStats();
    setStats(data);
  }, []);

  const loadUsers = useCallback(async (q) => {
    const data = await getAdminUsers(q ? { q } : {});
    setUsers(data);
  }, []);

  const loadExamens = useCallback(async () => {
    const params = {};
    if (examSearch.trim()) params.q = examSearch.trim();
    if (fractureFilter === 'yes') params.fracture = '1';
    if (fractureFilter === 'no') params.fracture = '0';
    if (selectedUserId) params.medecin_id = selectedUserId;
    const data = await getAdminExamens(params);
    setExamens(data);
  }, [examSearch, fractureFilter, selectedUserId]);

  const loadDataset = useCallback(async () => {
    const data = await getAdminDataset({ limit: 40 });
    setDataset(data);
  }, []);

  useEffect(() => {
    if (user?.role !== 'admin') return;
    setLoading(true);
    setError('');
    (async () => {
      try {
        if (tab === 'overview') await loadOverview();
        else if (tab === 'doctors') await loadUsers(userSearch);
        else if (tab === 'activity') await loadExamens();
        else if (tab === 'dataset') await loadDataset();
      } catch {
        setError(t('admin.loadError'));
      } finally {
        setLoading(false);
      }
    })();
  }, [tab, user?.role, loadOverview, loadUsers, loadExamens, loadDataset, userSearch, t]);

  useEffect(() => {
    if (tab !== 'activity' || user?.role !== 'admin') return;
    const timer = setTimeout(() => {
      loadExamens().catch(() => setError(t('admin.loadError')));
    }, 300);
    return () => clearTimeout(timer);
  }, [examSearch, fractureFilter, selectedUserId, tab, loadExamens, user?.role, t]);

  const openUserDetail = async (userId) => {
    setSelectedUserId(userId);
    setDetailLoading(true);
    try {
      const data = await getAdminUserDetail(userId);
      setUserDetail(data);
    } catch {
      setUserDetail(null);
    } finally {
      setDetailLoading(false);
    }
  };

  const toggleUserActive = async (u) => {
    setActionLoading(u.id);
    try {
      await patchAdminUser(u.id, { is_active: !u.is_active });
      await loadUsers(userSearch);
      if (selectedUserId === u.id && userDetail) {
        const refreshed = await getAdminUserDetail(u.id);
        setUserDetail(refreshed);
      }
    } catch (err) {
      const msg = err.response?.data?.is_active?.[0] || err.response?.data?.non_field_errors?.[0];
      setError(msg || t('admin.actionError'));
    } finally {
      setActionLoading(null);
    }
  };

  const tabLabels = useMemo(
    () => ({
      overview: t('admin.tabOverview'),
      doctors: t('admin.tabDoctors'),
      activity: t('admin.tabActivity'),
      dataset: t('admin.tabDataset'),
    }),
    [t]
  );

  if (user?.role !== 'admin') {
    return (
      <PageScan>
        <div className="mx-auto max-w-lg px-4 py-20 text-center">
          <p style={{ color: 'var(--danger)' }}>{t('admin.forbidden')}</p>
          <Link to="/dashboard" className="mt-4 inline-block font-ui text-[12px]" style={{ color: 'var(--accent-cyan)' }}>
            ← {t('nav.dashboard')}
          </Link>
        </div>
      </PageScan>
    );
  }

  return (
    <PageScan>
      <div className="admin-page mx-auto max-w-6xl px-4 py-10 pb-20">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="font-ui text-[10px] uppercase tracking-[0.2em]" style={{ color: 'var(--accent-cyan-dim)' }}>
              {t('admin.badge')}
            </p>
            <h1 className="mt-2 font-display text-[32px] font-extrabold" style={{ color: 'var(--text-primary)' }}>
              {t('admin.title')}
            </h1>
            <p className="mt-2 max-w-xl font-ui text-[12px]" style={{ color: 'var(--text-secondary)' }}>
              {t('admin.subtitle')}
            </p>
          </div>
          <Link
            to="/dashboard"
            className="font-ui text-[11px] no-underline"
            style={{ color: 'var(--text-dim)' }}
            data-cursor-hover
          >
            ← {t('nav.dashboard')}
          </Link>
        </div>

        <div className="glow-rule my-6 w-full" />

        <nav className="admin-tabs mb-8 flex flex-wrap gap-2" aria-label="Admin sections">
          {TABS.map((key) => (
            <button
              key={key}
              type="button"
              data-cursor-hover
              className={`admin-tab ${tab === key ? 'admin-tab--active' : ''}`}
              onClick={() => {
                setTab(key);
                setLoading(true);
                setError('');
              }}
            >
              {tabLabels[key]}
            </button>
          ))}
        </nav>

        {error && (
          <p className="mb-4 font-ui text-[12px]" style={{ color: 'var(--danger)' }}>
            {error}
          </p>
        )}

        {loading && (
          <p className="font-ui text-[12px]" style={{ color: 'var(--text-dim)' }}>
            {t('admin.loading')}
          </p>
        )}

        {!loading && tab === 'overview' && stats && (
          <div className="space-y-8">
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <StatCard label={t('admin.statDoctors')} value={stats.medecins_total} sub={`${stats.medecins_actifs} ${t('admin.active')}`} />
              <StatCard label={t('admin.statExamens')} value={stats.examens_total} sub={`${stats.examens_7j} ${t('admin.last7d')}`} accent="var(--accent-cyan)" />
              <StatCard label={t('admin.statImages')} value={stats.images_total} />
              <StatCard
                label={t('admin.statFractures')}
                value={`${stats.taux_fracture}%`}
                sub={`${stats.fractures_detectees} ${t('admin.detected')}`}
                accent="var(--danger)"
              />
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
              <BracketedCard className="p-4">
                <h2 className="font-ui text-[11px] uppercase tracking-[0.12em]" style={{ color: 'var(--text-dim)' }}>
                  {t('admin.recentActivity')}
                </h2>
                <ul className="admin-list mt-4 space-y-2">
                  {stats.recent_examens?.map((ex) => (
                    <li key={ex.id}>
                      <button
                        type="button"
                        className="admin-list-row w-full text-left"
                        data-cursor-hover
                        onClick={() => navigate(`/results/${ex.id}`)}
                      >
                        <span className="font-data text-[10px]" style={{ color: 'var(--text-dim)' }}>
                          #{ex.id}
                        </span>
                        <span className="font-ui text-[13px]" style={{ color: 'var(--text-primary)' }}>
                          {ex.nom_patient}
                        </span>
                        <span className="font-ui text-[10px]" style={{ color: 'var(--text-secondary)' }}>
                          {ex.medecin?.full_name || '—'} · {formatDate(ex.cree_le, lang)}
                        </span>
                        <span
                          className="font-ui text-[10px]"
                          style={{ color: ex.fracture_detectee ? 'var(--danger)' : 'var(--success)' }}
                        >
                          {ex.fracture_detectee ? t('results.fractureYes') : t('results.fractureNo')}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              </BracketedCard>

              <BracketedCard className="p-4">
                <h2 className="font-ui text-[11px] uppercase tracking-[0.12em]" style={{ color: 'var(--text-dim)' }}>
                  {t('admin.topDoctors')}
                </h2>
                <ul className="admin-list mt-4 space-y-2">
                  {stats.top_medecins?.map((m) => (
                    <li key={m.id}>
                      <button
                        type="button"
                        className="admin-list-row w-full text-left"
                        data-cursor-hover
                        onClick={() => {
                          setTab('doctors');
                          openUserDetail(m.id);
                        }}
                      >
                        <span className="font-ui text-[13px]" style={{ color: 'var(--text-primary)' }}>
                          {m.first_name} {m.last_name}
                        </span>
                        <span className="font-ui text-[10px]" style={{ color: 'var(--text-secondary)' }}>
                          @{m.username}
                        </span>
                        <span className="font-data text-[12px]" style={{ color: 'var(--accent-cyan)' }}>
                          {m.examen_count} {t('admin.examensShort')}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
                <p className="mt-4 font-ui text-[11px]" style={{ color: 'var(--text-dim)' }}>
                  {t('admin.datasetTotal')}: {stats.nv_dataset_total}
                </p>
              </BracketedCard>
            </div>
          </div>
        )}

        {!loading && tab === 'doctors' && (
          <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
            <div>
              <div className="mb-4 flex flex-wrap gap-3">
                <input
                  type="search"
                  className="admin-search flex-1"
                  placeholder={t('admin.searchDoctors')}
                  value={userSearch}
                  onChange={(e) => setUserSearch(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && loadUsers(userSearch)}
                />
                <button
                  type="button"
                  className="btn-outline text-[11px]"
                  data-cursor-hover
                  onClick={() => loadUsers(userSearch)}
                >
                  {t('admin.search')}
                </button>
              </div>

              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>{t('admin.colDoctor')}</th>
                      <th>{t('admin.colEmail')}</th>
                      <th>{t('admin.colExamens')}</th>
                      <th>{t('admin.colLast')}</th>
                      <th>{t('admin.colStatus')}</th>
                      <th />
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((u) => (
                      <tr key={u.id} className={selectedUserId === u.id ? 'admin-table-row--selected' : ''}>
                        <td>
                          <button
                            type="button"
                            className="admin-link"
                            data-cursor-hover
                            onClick={() => openUserDetail(u.id)}
                          >
                            {u.full_name}
                            <span className="block font-ui text-[10px]" style={{ color: 'var(--text-dim)' }}>
                              @{u.username}
                            </span>
                          </button>
                        </td>
                        <td className="font-ui text-[11px]">{u.email}</td>
                        <td className="font-data text-[12px]" style={{ color: 'var(--accent-cyan)' }}>
                          {u.examen_count}
                          {u.fracture_examens > 0 && (
                            <span className="ml-1 text-[10px]" style={{ color: 'var(--danger)' }}>
                              ({u.fracture_examens} {t('admin.fractureShort')})
                            </span>
                          )}
                        </td>
                        <td className="font-ui text-[10px]">{formatDate(u.last_examen_at, lang)}</td>
                        <td>
                          <span className={`admin-badge ${u.is_active ? 'admin-badge--ok' : 'admin-badge--off'}`}>
                            {u.is_active ? t('admin.active') : t('admin.suspended')}
                          </span>
                        </td>
                        <td>
                          <button
                            type="button"
                            className="btn-ghost text-[10px]"
                            data-cursor-hover
                            disabled={actionLoading === u.id}
                            onClick={() => toggleUserActive(u)}
                          >
                            {u.is_active ? t('admin.suspend') : t('admin.activate')}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {users.length === 0 && (
                  <p className="p-6 text-center font-ui text-[12px]" style={{ color: 'var(--text-dim)' }}>
                    {t('admin.noDoctors')}
                  </p>
                )}
              </div>
            </div>

            <BracketedCard className="p-4 lg:sticky lg:top-20 lg:self-start">
              {!selectedUserId && (
                <p className="font-ui text-[12px]" style={{ color: 'var(--text-dim)' }}>
                  {t('admin.selectDoctor')}
                </p>
              )}
              {detailLoading && (
                <p className="font-ui text-[12px]" style={{ color: 'var(--text-dim)' }}>
                  {t('admin.loading')}
                </p>
              )}
              {!detailLoading && userDetail?.user && (
                <div>
                  <h3 className="font-display text-[20px] font-bold" style={{ color: 'var(--text-primary)' }}>
                    {userDetail.user.full_name}
                  </h3>
                  <p className="font-ui text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                    {userDetail.user.email}
                  </p>
                  <p className="mt-2 font-ui text-[10px]" style={{ color: 'var(--text-dim)' }}>
                    {t('auth.specialty')}: {userDetail.user.specialite || '—'}
                  </p>
                  <p className="font-ui text-[10px]" style={{ color: 'var(--text-dim)' }}>
                    {t('admin.joined')}: {formatDate(userDetail.user.date_joined, lang)}
                  </p>
                  <div className="glow-rule my-4" />
                  <p className="font-ui text-[10px] uppercase tracking-[0.12em]" style={{ color: 'var(--text-dim)' }}>
                    {t('admin.userHistory')}
                  </p>
                  <ul className="mt-3 max-h-[320px] space-y-2 overflow-y-auto">
                    {userDetail.examens?.map((ex) => (
                      <li key={ex.id}>
                        <button
                          type="button"
                          className="admin-list-row w-full text-left"
                          data-cursor-hover
                          onClick={() => navigate(`/results/${ex.id}`)}
                        >
                          <span className="font-ui text-[12px]" style={{ color: 'var(--text-primary)' }}>
                            {ex.nom_patient}
                          </span>
                          <span className="font-ui text-[10px]" style={{ color: 'var(--text-dim)' }}>
                            {formatDate(ex.cree_le, lang)} · {ex.images?.length || 0} img
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                  {userDetail.examens?.length === 0 && (
                    <p className="mt-2 font-ui text-[11px]" style={{ color: 'var(--text-dim)' }}>
                      {t('admin.noExamens')}
                    </p>
                  )}
                  <button
                    type="button"
                    className="btn-outline mt-4 w-full text-[11px]"
                    data-cursor-hover
                    onClick={() => {
                      setTab('activity');
                      setSelectedUserId(userDetail.user.id);
                      setLoading(true);
                    }}
                  >
                    {t('admin.filterByDoctor')}
                  </button>
                </div>
              )}
            </BracketedCard>
          </div>
        )}

        {!loading && tab === 'activity' && (
          <div>
            <div className="mb-4 flex flex-wrap gap-3">
              <input
                type="search"
                className="admin-search min-w-[200px] flex-1"
                placeholder={t('admin.searchExamens')}
                value={examSearch}
                onChange={(e) => setExamSearch(e.target.value)}
              />
              <select
                className="admin-select"
                value={fractureFilter}
                onChange={(e) => setFractureFilter(e.target.value)}
              >
                <option value="all">{t('admin.filterAll')}</option>
                <option value="yes">{t('admin.filterFracture')}</option>
                <option value="no">{t('admin.filterNormal')}</option>
              </select>
              {selectedUserId && (
                <button
                  type="button"
                  className="btn-ghost text-[10px]"
                  onClick={() => setSelectedUserId(null)}
                >
                  {t('admin.clearFilter')}
                </button>
              )}
            </div>

            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>{t('admin.colPatient')}</th>
                    <th>{t('admin.colDoctor')}</th>
                    <th>{t('admin.colDate')}</th>
                    <th>{t('admin.colImages')}</th>
                    <th>{t('admin.colResult')}</th>
                  </tr>
                </thead>
                <tbody>
                  {examens.map((ex) => (
                    <tr key={ex.id}>
                      <td className="font-data text-[11px]" style={{ color: 'var(--text-dim)' }}>
                        {ex.id}
                      </td>
                      <td>
                        <button
                          type="button"
                          className="admin-link font-ui text-[13px]"
                          data-cursor-hover
                          onClick={() => navigate(`/results/${ex.id}`)}
                        >
                          {ex.nom_patient}
                        </button>
                      </td>
                      <td className="font-ui text-[11px]">
                        {ex.medecin?.full_name || '—'}
                        {ex.medecin?.username && (
                          <span className="block text-[10px]" style={{ color: 'var(--text-dim)' }}>
                            @{ex.medecin.username}
                          </span>
                        )}
                      </td>
                      <td className="font-ui text-[10px]">{formatDate(ex.cree_le, lang)}</td>
                      <td className="font-data text-[12px]">{ex.images_count}</td>
                      <td>
                        <span style={{ color: ex.fracture_detectee ? 'var(--danger)' : 'var(--success)' }}>
                          {ex.fracture_detectee ? t('results.fractureYes') : t('results.fractureNo')}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {examens.length === 0 && (
                <p className="p-6 text-center font-ui text-[12px]" style={{ color: 'var(--text-dim)' }}>
                  {t('admin.noExamens')}
                </p>
              )}
            </div>
          </div>
        )}

        {!loading && tab === 'dataset' && dataset && (
          <div className="space-y-6">
            <div className="grid gap-3 sm:grid-cols-3">
              <StatCard label={t('admin.datasetTotal')} value={dataset.total} accent="var(--accent-cyan)" />
              <StatCard
                label={t('admin.datasetFracture')}
                value={dataset.fracture_entries}
                accent="var(--warning)"
              />
            </div>
            <p className="font-ui text-[11px]" style={{ color: 'var(--text-dim)' }}>
              {t('admin.datasetHint')}
            </p>
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>{t('admin.colPatient')}</th>
                    <th>{t('analyze.laterality')}</th>
                    <th>{t('admin.colResult')}</th>
                    <th>{t('admin.colDate')}</th>
                  </tr>
                </thead>
                <tbody>
                  {dataset.entries?.map((row) => (
                    <tr key={row.id_patient}>
                      <td className="font-data text-[11px]">{row.id_patient}</td>
                      <td className="font-ui text-[12px]">{row.nom_patient}</td>
                      <td className="font-ui text-[11px]">{row.lateralite_display}</td>
                      <td style={{ color: row.est_fracture ? 'var(--danger)' : 'var(--success)' }}>
                        {row.est_fracture ? t('results.fractureYes') : t('results.fractureNo')}
                      </td>
                      <td className="font-ui text-[10px]">{formatDate(row.cree_le, lang)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </PageScan>
  );
}
