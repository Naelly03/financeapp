function Logo({ className = '' }: { className?: string }) {
  return (
    <div className={`flex items-center gap-2.5 ${className}`}>
      <div className="w-9 h-9 rounded-xl bg-emerald-500 flex items-center justify-center shadow-lg shadow-emerald-500/30">
        <svg width="18" height="18" viewBox="0 0 16 16" fill="none">
          <path d="M2 10L6 6L9 9L14 4" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M11 4H14V7" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
      <span className="text-lg font-semibold tracking-tight">FinanceApp</span>
    </div>
  );
}

const features = [
  'Acompanhe receitas e despesas em um só lugar',
  'Organize seus gastos por categorias',
  'Defina metas e veja seu progresso',
];

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-zinc-50 dark:bg-zinc-950">
      {/* Painel da marca */}
      <aside className="relative hidden lg:flex flex-col justify-between overflow-hidden bg-zinc-900 text-white p-12">
        <div className="absolute -top-32 -left-32 w-96 h-96 rounded-full bg-emerald-500/30 blur-3xl" />
        <div className="absolute -bottom-40 -right-24 w-[28rem] h-[28rem] rounded-full bg-emerald-600/20 blur-3xl" />
        <div
          className="absolute inset-0 opacity-40"
          style={{
            backgroundImage: 'radial-gradient(circle at 1px 1px, rgb(255 255 255 / 0.12) 1px, transparent 0)',
            backgroundSize: '24px 24px',
          }}
        />

        <Logo className="relative" />

        <div className="relative max-w-md">
          <h2 className="text-4xl font-semibold tracking-tight leading-tight">
            Suas finanças,
            <br />
            <span className="text-emerald-400">sob controle.</span>
          </h2>
          <p className="mt-4 text-zinc-400 leading-relaxed">
            Uma forma simples de entender para onde vai o seu dinheiro e chegar mais rápido nos seus objetivos.
          </p>

          <ul className="mt-8 flex flex-col gap-3">
            {features.map((f) => (
              <li key={f} className="flex items-center gap-3 text-sm text-zinc-300">
                <span className="w-5 h-5 shrink-0 rounded-full bg-emerald-500/20 flex items-center justify-center">
                  <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                    <path d="M2.5 6.5L5 9L9.5 3.5" stroke="#34d399" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </span>
                {f}
              </li>
            ))}
          </ul>
        </div>

        <p className="relative text-xs text-zinc-500">© {new Date().getFullYear()} FinanceApp</p>
      </aside>

      {/* Formulário */}
      <main className="flex flex-col items-center justify-center px-4 py-12">
        <Logo className="lg:hidden mb-8 text-zinc-900 dark:text-zinc-50" />
        <div className="w-full max-w-sm">{children}</div>
      </main>
    </div>
  );
}
