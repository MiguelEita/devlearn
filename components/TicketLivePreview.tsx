"use client";

import { useMemo, useState } from "react";
import { Heart, Minus, Plus, Search, ShieldCheck, Tag } from "lucide-react";
import { compileUserFunction } from "@/lib/office-tickets";

interface TicketLivePreviewProps {
  ticketCode: string;
  functionName: string;
  code: string;
}

const SAMPLE_PRODUCTS = [
  { id: "p1", name: "Teclado Mecânico 75%", category: "hardware", price: 349 },
  { id: "p2", name: "Clean Architecture", category: "livros", price: 89 },
  { id: "p3", name: "Mouse Ergonômico", category: "hardware", price: 199 },
  { id: "p4", name: "Workshop TypeScript", category: "cursos", price: 149 },
];

const SAMPLE_BOARD_TICKETS = [
  { id: "1", title: "Ajustar botão de login", priority: "P3" },
  { id: "2", title: "Corrigir login OAuth", priority: "P1" },
  { id: "3", title: "Beta login cache", priority: "P1" },
  { id: "4", title: "Atualizar rodapé institucional", priority: "P2" },
];

export function TicketLivePreview({
  ticketCode,
  functionName,
  code,
}: TicketLivePreviewProps) {
  // Estados dos mini-simuladores
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [favorites, setFavorites] = useState<string[]>(["p1"]);
  const [couponInput, setCouponInput] = useState("DEV10");
  const [cartItems, setCartItems] = useState([
    { id: "c1", name: "Café Especial DevCorp", qty: 1, price: 38 },
    { id: "c2", name: "Caneca Térmica", qty: 2, price: 54 },
  ]);
  const [boardQuery, setBoardQuery] = useState("");
  const [passwordInput, setPasswordInput] = useState("DevLearn#9");

  const compiled = useMemo(
    () => compileUserFunction(code, functionName),
    [code, functionName]
  );

  if (compiled.error || !compiled.fn) {
    return (
      <div className="rounded-lg border border-ember/35 bg-[#1B1413] p-4 font-mono text-xs text-ember">
        Erro no código para pré-visualização: {compiled.error}
      </div>
    );
  }

  const userFn = compiled.fn;

  // TK-101: Filtro de catálogo
  if (ticketCode === "TK-101") {
    let displayed = SAMPLE_PRODUCTS;
    let runtimeError: string | null = null;
    try {
      const out = userFn(SAMPLE_PRODUCTS, selectedCategory);
      if (Array.isArray(out)) displayed = out as typeof SAMPLE_PRODUCTS;
    } catch (e) {
      runtimeError = e instanceof Error ? e.message : String(e);
    }

    return (
      <div className="space-y-3 rounded-lg border border-line bg-canvas p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-mono text-[11px] font-semibold text-ink-muted">
            PREVIEW: CATÁLOGO DEVCORP
          </span>
          <div className="flex flex-wrap gap-1">
            {["all", "hardware", "livros", "cursos"].map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`rounded px-2 py-1 font-mono text-[11px] transition ${
                  selectedCategory === cat
                    ? "bg-ember font-bold text-[#100F0E]"
                    : "border border-line bg-surface text-ink-muted hover:text-ink"
                }`}
              >
                {cat === "all" ? "Todos" : cat}
              </button>
            ))}
          </div>
        </div>
        {runtimeError ? (
          <p className="font-mono text-xs text-ember">{runtimeError}</p>
        ) : (
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {displayed.map((p) => (
              <div
                key={p.id}
                className="flex items-center justify-between rounded border border-line bg-surface px-3 py-2 text-xs"
              >
                <div>
                  <p className="font-semibold text-ink">{p.name}</p>
                  <p className="font-mono text-[10px] text-ink-subtle">{p.category}</p>
                </div>
                <span className="font-mono font-bold text-sage">R$ {p.price}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  // TK-102: Favoritar item
  if (ticketCode === "TK-102") {
    const handleToggle = (id: string) => {
      try {
        const next = userFn(favorites, id);
        if (Array.isArray(next)) setFavorites(next as string[]);
      } catch {
        // ignore preview error
      }
    };

    return (
      <div className="space-y-3 rounded-lg border border-line bg-canvas p-4">
        <div className="flex items-center justify-between">
          <span className="font-mono text-[11px] font-semibold text-ink-muted">
            PREVIEW: CARDS COM FAVORITAR
          </span>
          <span className="font-mono text-[11px] text-ember">
            Favoritos: [{favorites.join(", ")}]
          </span>
        </div>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {SAMPLE_PRODUCTS.slice(0, 4).map((p) => {
            const isFav = favorites.includes(p.id);
            return (
              <div
                key={p.id}
                className="flex items-center justify-between rounded border border-line bg-surface px-3 py-2 text-xs"
              >
                <span className="font-medium text-ink">{p.name}</span>
                <button
                  type="button"
                  onClick={() => handleToggle(p.id)}
                  className={`rounded-md border p-1.5 transition ${
                    isFav
                      ? "border-ember bg-ember/15 text-ember"
                      : "border-line bg-canvas text-ink-subtle hover:text-ink"
                  }`}
                >
                  <Heart className={`h-3.5 w-3.5 ${isFav ? "fill-ember" : ""}`} />
                </button>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // TK-201: Cupom de desconto
  if (ticketCode === "TK-201") {
    const subtotal = 200;
    let finalValue: unknown = subtotal;
    try {
      finalValue = userFn(subtotal, couponInput);
    } catch {
      finalValue = "Erro";
    }

    return (
      <div className="space-y-3 rounded-lg border border-line bg-canvas p-4">
        <span className="block font-mono text-[11px] font-semibold text-ink-muted">
          PREVIEW: CHECKOUT COM CUPOM (Subtotal R$ 200,00)
        </span>
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative flex-1">
            <Tag className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-subtle" />
            <input
              type="text"
              value={couponInput}
              onChange={(e) => setCouponInput(e.target.value)}
              placeholder="DEV10, EMBER25 ou FRETE0"
              className="w-full rounded-md border border-line-active bg-surface py-1.5 pl-8 pr-3 font-mono text-xs text-ink outline-none"
            />
          </div>
          <div className="rounded-md border border-sage/35 bg-sage/10 px-3 py-1.5 font-mono text-xs font-bold text-sage">
            Total: R$ {String(finalValue)}
          </div>
        </div>
      </div>
    );
  }

  // TK-202: Carrinho sem quantidade negativa
  if (ticketCode === "TK-202") {
    const handleQty = (id: string, delta: number) => {
      try {
        const next = userFn(cartItems, id, delta);
        if (Array.isArray(next)) setCartItems(next as typeof cartItems);
      } catch {
        // ignore preview error
      }
    };

    return (
      <div className="space-y-3 rounded-lg border border-line bg-canvas p-4">
        <div className="flex items-center justify-between">
          <span className="font-mono text-[11px] font-semibold text-ink-muted">
            PREVIEW: CARRINHO DE COMPRAS
          </span>
          <button
            type="button"
            onClick={() =>
              setCartItems([
                { id: "c1", name: "Café Especial DevCorp", qty: 1, price: 38 },
                { id: "c2", name: "Caneca Térmica", qty: 2, price: 54 },
              ])
            }
            className="font-mono text-[10px] text-ink-subtle underline hover:text-ink"
          >
            Resetar carrinho
          </button>
        </div>
        {cartItems.length === 0 ? (
          <p className="text-center font-mono text-xs text-ink-subtle">Carrinho vazio.</p>
        ) : (
          <div className="space-y-2">
            {cartItems.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between rounded border border-line bg-surface px-3 py-2 text-xs"
              >
                <span className="font-medium text-ink">{item.name}</span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleQty(item.id, -1)}
                    className="rounded border border-line bg-canvas p-1 text-ink-muted hover:text-ember"
                  >
                    <Minus className="h-3 w-3" />
                  </button>
                  <span className="w-5 text-center font-mono font-bold text-ink">
                    {item.qty}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleQty(item.id, 1)}
                    className="rounded border border-line bg-canvas p-1 text-ink-muted hover:text-sage"
                  >
                    <Plus className="h-3 w-3" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  // TK-301: Board P1/P2/P3
  if (ticketCode === "TK-301") {
    let displayed = SAMPLE_BOARD_TICKETS;
    try {
      const out = userFn(SAMPLE_BOARD_TICKETS, boardQuery);
      if (Array.isArray(out)) displayed = out as typeof SAMPLE_BOARD_TICKETS;
    } catch {
      // ignore
    }

    return (
      <div className="space-y-3 rounded-lg border border-line bg-canvas p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-mono text-[11px] font-semibold text-ink-muted">
            PREVIEW: BOARD DE INCIDENTES
          </span>
          <div className="relative w-44">
            <Search className="pointer-events-none absolute left-2 top-1/2 h-3 w-3 -translate-y-1/2 text-ink-subtle" />
            <input
              type="text"
              value={boardQuery}
              onChange={(e) => setBoardQuery(e.target.value)}
              placeholder="Buscar (ex: login)"
              className="w-full rounded border border-line-active bg-surface py-1 pl-6 pr-2 font-mono text-[11px] text-ink outline-none"
            />
          </div>
        </div>
        <div className="space-y-1.5">
          {displayed.map((t) => (
            <div
              key={t.id}
              className="flex items-center justify-between rounded border border-line bg-surface px-3 py-1.5 text-xs"
            >
              <span className="text-ink">{t.title}</span>
              <span
                className={`rounded px-1.5 py-0.5 font-mono text-[10px] font-bold ${
                  t.priority === "P1"
                    ? "bg-ember/20 text-ember"
                    : t.priority === "P2"
                      ? "bg-ochre/20 text-ochre"
                      : "bg-sage/20 text-sage"
                }`}
              >
                {t.priority}
              </span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // TK-302: Medidor de Senha Forte
  let evalResult: { valid?: boolean; score?: number; missing?: string[] } = {
    valid: false,
    score: 0,
    missing: [],
  };
  try {
    const out = userFn(passwordInput);
    if (out && typeof out === "object") {
      evalResult = out as typeof evalResult;
    }
  } catch {
    // ignore
  }
  const score = Math.max(0, Math.min(4, Number(evalResult.score ?? 0)));

  return (
    <div className="space-y-3 rounded-lg border border-line bg-canvas p-4">
      <div className="flex items-center justify-between">
        <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold text-ink-muted">
          <ShieldCheck className="h-3.5 w-3.5 text-sage" />
          PREVIEW: AUDITORIA DE SENHA
        </span>
        <span
          className={`font-mono text-[11px] font-bold ${
            evalResult.valid ? "text-sage" : "text-ember"
          }`}
        >
          Score {score}/4 • {evalResult.valid ? "APROVADA" : "FRACA"}
        </span>
      </div>
      <input
        type="text"
        value={passwordInput}
        onChange={(e) => setPasswordInput(e.target.value)}
        placeholder="Digite uma senha para testar..."
        className="w-full rounded-md border border-line-active bg-surface px-3 py-1.5 font-mono text-xs text-ink outline-none"
      />
      <div className="grid grid-cols-4 gap-1.5">
        {[1, 2, 3, 4].map((bar) => (
          <div
            key={bar}
            className={`h-1.5 rounded-full ${
              bar <= score ? (score === 4 ? "bg-sage" : "bg-ochre") : "bg-elevated"
            }`}
          />
        ))}
      </div>
      {Array.isArray(evalResult.missing) && evalResult.missing.length > 0 && (
        <p className="font-mono text-[11px] text-ink-subtle">
          Faltando: {evalResult.missing.join(", ")}
        </p>
      )}
    </div>
  );
}
