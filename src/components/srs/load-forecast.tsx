const ROTULO_DIA = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"];

export function LoadForecast({ previsao }: { previsao: { data: string; quantidade: number }[] }) {
  const maximo = Math.max(1, ...previsao.map((dia) => dia.quantidade));

  return (
    <div className="space-y-3">
      <h2 className="text-sm font-medium text-fg-muted">Previsão dos próximos 7 dias</h2>
      <div className="flex items-end gap-2">
        {previsao.map((dia) => {
          const data = new Date(`${dia.data}T00:00:00`);
          const altura = Math.max(4, Math.round((dia.quantidade / maximo) * 64));
          return (
            <div key={dia.data} className="flex flex-1 flex-col items-center gap-1.5">
              <span className="text-xs font-medium text-fg-subtle">{dia.quantidade || ""}</span>
              <div className="flex h-16 w-full items-end">
                <div
                  className="w-full rounded-t-md bg-primary-soft-bg"
                  style={{ height: `${altura}px` }}
                  aria-hidden="true"
                />
              </div>
              <span className="text-xs text-fg-subtle">{ROTULO_DIA[data.getDay()]}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
