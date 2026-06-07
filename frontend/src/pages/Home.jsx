import { useAuth } from '../context/AuthContext';
import WristViewer3D from '../components/WristViewer3D';

export default function Home() {
  const { user, logout } = useAuth();
  const isDoctor = user?.role === 'medecin';

  const scrollToSection = (sectionId) => {
    const target = document.getElementById(sectionId);
    if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <nav className="border-b border-slate-200 bg-white px-6 py-4">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between">
          <div>
            <h1 className="text-lg font-semibold text-slate-900">Wrist Fracture Detection Suite</h1>
            <p className="text-xs text-slate-500">Academic and medical diagnostic workspace</p>
          </div>
          <div className="flex items-center gap-4">
            <span className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-slate-600">
              {user?.role}
            </span>
            <span className="text-sm font-medium text-slate-700">{user?.username}</span>
            <button
              onClick={logout}
              className="rounded-xl bg-rose-500 px-3 py-2 text-sm font-medium text-white transition hover:bg-rose-600"
            >
              Sign out
            </button>
          </div>
        </div>
      </nav>

      <main className="mx-auto w-full max-w-6xl space-y-6 px-4 py-8 sm:px-6">
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="grid gap-6 md:grid-cols-[1.5fr_1fr]">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">
                Dashboard
              </p>
              <h2 className="mt-2 text-2xl font-bold text-slate-900 md:text-3xl">
                Welcome back, Dr. {user?.last_name || user?.username}
              </h2>
              <p className="mt-3 max-w-2xl text-sm text-slate-600">
                Professional clinical workspace with real 3D anatomy visualization and a clean path toward
                fracture model inference.
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Current phase</p>
              <p className="mt-2 text-lg font-semibold text-slate-900">Frontend + 3D Integration</p>
              <p className="mt-2 text-sm text-slate-600">
                Next: connect scan upload to backend AI endpoints and render inference outputs.
              </p>
            </div>
          </div>

          <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <button
              type="button"
              onClick={() => scrollToSection('viewer')}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-100"
            >
              Open 3D Viewer
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('upload')}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-100"
            >
              Go to Upload
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('workflow')}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-100"
            >
              AI Workflow
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('models')}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-100"
            >
              3D Sources
            </button>
          </div>
        </section>

        {isDoctor ? (
          <>
            <div id="viewer">
              <WristViewer3D />
            </div>

            <section className="grid gap-4 lg:grid-cols-2">
              <article id="upload" className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <h3 className="text-lg font-semibold text-slate-900">Upload Wrist Scans (next stage)</h3>
                <p className="mt-1 text-sm text-slate-500">
                  Ready for integration. Connect this section to backend inference APIs when models are available.
                </p>
                <div className="mt-4 rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 p-8 text-center">
                  <p className="text-sm font-medium text-slate-600">Drop scan files here</p>
                  <p className="mt-1 text-xs text-slate-400">Accepted later: DICOM, PNG, JPG</p>
                  <button
                    type="button"
                    disabled
                    className="mt-4 rounded-xl bg-slate-800 px-4 py-2 text-sm font-medium text-white opacity-70"
                  >
                    Upload disabled for now
                  </button>
                </div>
              </article>

              <article id="workflow" className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <h3 className="text-lg font-semibold text-slate-900">Future AI Flow</h3>
                <div className="mt-4 space-y-3">
                  {[
                    '1) Upload radiograph / DICOM',
                    '2) Preprocessing + quality checks',
                    '3) Fracture detection model inference',
                    '4) Bone mapping and heatmap explanation',
                    '5) Structured clinical report export',
                  ].map((step) => (
                    <div key={step} className="rounded-xl border border-slate-100 bg-slate-50 p-3 text-sm text-slate-700">
                      {step}
                    </div>
                  ))}
                </div>
              </article>
            </section>

            <section id="models" className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h3 className="text-lg font-semibold text-slate-900">3D Model Sources (Recommended)</h3>
              <p className="mt-1 text-sm text-slate-500">
                Preferred format for React integration: <strong>.glb</strong> (lightweight and fast loading).
              </p>
              <div className="mt-4 grid gap-3 md:grid-cols-2">
                {[
                  { name: 'Sketchfab', url: 'https://sketchfab.com', tip: 'Use filters: Downloadable + Free + Low poly' },
                  { name: 'NIH 3D Print Exchange', url: 'https://3dprint.nih.gov', tip: 'Strong scientific/anatomical quality' },
                  { name: 'CGTrader', url: 'https://www.cgtrader.com', tip: 'Search for free wrist anatomy assets' },
                  { name: 'BodyParts3D', url: 'https://lifesciencedb.jp/bp3d/', tip: 'Academic anatomical source, often OBJ format' },
                ].map((source) => (
                  <a
                    key={source.name}
                    href={source.url}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-2xl border border-slate-200 p-4 transition hover:border-cyan-300 hover:bg-cyan-50"
                  >
                    <p className="font-semibold text-slate-900">{source.name}</p>
                    <p className="mt-1 text-xs text-slate-500">{source.tip}</p>
                  </a>
                ))}
              </div>
              <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">
                Put your final model file in:
                <code className="ml-2 rounded bg-slate-200 px-2 py-1 text-xs text-slate-700">
                  frontend/public/models/wrist.glb
                </code>
              </div>
            </section>
          </>
        ) : (
          <section className="grid gap-4 md:grid-cols-3">
            <article className="rounded-2xl border border-slate-200 bg-white p-6">
              <p className="text-sm font-semibold text-slate-800">Users</p>
              <p className="mt-2 text-sm text-slate-500">Manage doctors and administrators accounts.</p>
            </article>
            <article className="rounded-2xl border border-slate-200 bg-white p-6">
              <p className="text-sm font-semibold text-slate-800">Access Logs</p>
              <p className="mt-2 text-sm text-slate-500">Review authentication and activity history.</p>
            </article>
            <article className="rounded-2xl border border-slate-200 bg-white p-6">
              <p className="text-sm font-semibold text-slate-800">Model Deployment</p>
              <p className="mt-2 text-sm text-slate-500">
                Configure model versions once fracture inference service is ready.
              </p>
            </article>
          </section>
        )}
      </main>
    </div>
  );
}