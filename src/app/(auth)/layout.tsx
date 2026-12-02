import Link from "next/link";

const POINTS = [
  ["01", "HTTP-only session cookies"],
  ["02", "Automatic access-token refresh"],
  ["03", "Admin-verified doctors and organizations"],
];

function Brand() {
  return (
    <Link href="/" className="inline-flex items-center gap-3" aria-label="DocDuniya home">
      <span className="grid h-12 w-12 place-items-center rounded-2xl bg-brand-600 text-2xl text-white">✚</span>
      <span>
        <span className="block text-xl font-black tracking-[-0.04em] text-white">Doc<span className="text-brand-300">Duniya</span></span>
        <span className="mt-1 block text-[9px] tracking-[0.22em] text-brand-300/60 uppercase">Care you can trust</span>
      </span>
    </Link>
  );
}

export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="dd-theme dd-auth relative min-h-screen flex-1 overflow-hidden px-4 py-8 sm:px-7 lg:px-10" data-theme="dark">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute top-[-12rem] left-[-10rem] h-[30rem] w-[30rem] rounded-full bg-brand-400/10 blur-[120px]" />
        <div className="absolute right-[-10rem] bottom-[-16rem] h-[36rem] w-[36rem] rounded-full bg-accent-500/10 blur-[130px]" />
        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.016)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.016)_1px,transparent_1px)] [mask-image:linear-gradient(to_bottom,black,transparent_96%)] bg-[size:56px_56px]" />
      </div>

      <div className="relative mx-auto flex min-h-[calc(100vh-4rem)] w-full max-w-[1240px] items-center justify-center">
        <div className="grid w-full overflow-hidden rounded-[2rem] border border-white/10 bg-[#0a1510]/85 shadow-2xl shadow-black/40 backdrop-blur-xl lg:grid-cols-[0.85fr_1.15fr]">
          <section className="relative hidden min-h-[720px] overflow-hidden border-r border-white/10 p-10 lg:flex lg:flex-col">
            <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-brand-300/60 to-transparent" />
            <Brand />
            <div className="my-auto max-w-md">
              <p className="text-[10px] font-semibold tracking-[0.22em] text-brand-300/70 uppercase">Secure account access</p>
              <h2 className="mt-5 text-5xl leading-[0.98] font-black tracking-[-0.055em] text-white">
                Find care.
                <span className="block text-brand-300">Build your practice.</span>
              </h2>
              <p className="mt-6 text-sm leading-7 text-slate-300/80">
                Patients, doctors and the DocDuniya team each sign in here and land in their own protected workspace.
              </p>
              <ul className="mt-10 grid gap-4">
                {POINTS.map(([number, text]) => (
                  <li key={number} className="flex items-center gap-4 border-t border-white/10 pt-4">
                    <span className="font-mono text-[9px] tracking-[0.2em] text-brand-300/60">{number}</span>
                    <span className="text-sm text-slate-300/80">{text}</span>
                  </li>
                ))}
              </ul>
            </div>
            <p className="text-[10px] tracking-[0.16em] text-white/30 uppercase">Protected by DocDuniya account security</p>
          </section>

          <main className="flex min-h-[680px] min-w-0 items-center justify-center p-5 sm:p-8 lg:p-12">
            <div className="flex w-full max-w-2xl flex-col items-center">
              <div className="mb-8 self-start lg:hidden"><Brand /></div>
              {children}
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}
