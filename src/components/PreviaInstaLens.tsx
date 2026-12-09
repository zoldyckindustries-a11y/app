"use client";

import { useState } from "react";
import type { PerfilInstagram } from "@/app/api/instalens/buscar/route";
import { Button, Card, Icon, Redacted, Tag } from "@/components/zl/ZapLensDS";

function formatarNumeroIG(n: number): string {
  if (n >= 1_000_000) {
    return `${(n / 1_000_000).toFixed(1).replace(".", ",").replace(",0", "")} mi`;
  }
  if (n >= 10_000) {
    return `${(n / 1_000).toFixed(1).replace(".", ",").replace(",0", "")} mil`;
  }
  return n.toLocaleString("pt-BR");
}

export default function PreviaInstaLens({
  adquirido,
}: {
  adquirido: boolean;
}) {
  const [input, setInput] = useState("");
  const [buscando, setBuscando] = useState(false);
  const [erro, setErro] = useState("");
  const [perfil, setPerfil] = useState<PerfilInstagram | null>(null);
  const [abaIG, setAbaIG] = useState<"posts" | "directs" | "visitas">("posts");

  async function buscar(e: React.FormEvent) {
    e.preventDefault();
    const limpo = input.trim().replace(/^@+/, "");
    if (!limpo || buscando) return;
    setBuscando(true);
    setErro("");

    try {
      const r = await fetch("/api/instalens/buscar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: limpo }),
      });
      const j = await r.json();
      if (!r.ok || !j.perfil) {
        setErro(j.erro ?? "Não foi possível consultar esse perfil.");
        return;
      }
      setPerfil(j.perfil as PerfilInstagram);
    } catch {
      setErro("Falha de conexão. Tente novamente.");
    } finally {
      setBuscando(false);
    }
  }

  return (
    <div className="zl-stack">
      {/* Formulário de busca */}
      <Card
        eyebrow="INSTALENS · CONSULTA EM TEMPO REAL"
        title="Consultar perfil do Instagram"
        subtitle="Informe o @usuário para carregar o perfil real e inspecionar a prévia."
      >
        <form onSubmit={buscar} className="zl-stack" style={{ gap: "var(--space-3)" }} noValidate>
          <div className="zl-row" style={{ gap: "var(--space-2)" }}>
            <input
              id="ig-username"
              type="text"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              placeholder="@nome_do_perfil"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              className="zl-input"
              style={{ flex: 1 }}
            />
            <Button
              type="submit"
              variant="primary"
              size="lg"
              icon="lupa"
              disabled={buscando || !input.trim()}
            >
              {buscando ? "Buscando..." : "Buscar"}
            </Button>
          </div>

          {erro ? (
            <div
              className="small"
              style={{
                padding: "8px 10px",
                borderRadius: "var(--radius-sm)",
                background: "var(--stamp-soft)",
                border: "1px solid var(--stamp)",
                color: "var(--stamp)",
              }}
            >
              {erro}
            </div>
          ) : null}
        </form>
      </Card>

      {/* Prévia no padrão Instagram dentro do Design System */}
      {perfil ? (
        <div
          style={{
            overflow: "hidden",
            borderRadius: "var(--radius-md)",
            border: "1px solid var(--line-strong)",
            background: "var(--surface-1)",
          }}
        >
          {/* Barra superior do perfil */}
          <div
            className="zl-row-between"
            style={{
              padding: "12px var(--space-4)",
              borderBottom: "1px solid var(--line)",
              background: "var(--surface-2)",
            }}
          >
            <div className="zl-row" style={{ minWidth: 0 }}>
              {perfil.isPrivate ? (
                <Icon name="cadeado" size={14} color="var(--ink-muted)" />
              ) : null}
              <span
                className="body-strong zl-mono"
                style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}
              >
                @{perfil.username}
              </span>
              {perfil.verified ? (
                <Icon name="check" size={14} color="var(--trace)" />
              ) : null}
            </div>
            <Tag tone="trace" dot>
              Perfil encontrado
            </Tag>
          </div>

          {/* Cabeçalho estilo Instagram (Avatar + 3 contadores + Bio) */}
          <div style={{ padding: "var(--space-4)", display: "grid", gap: "var(--space-4)" }}>
            <div className="zl-row" style={{ gap: "var(--space-5)" }}>
              <div
                style={{
                  width: 72,
                  height: 72,
                  borderRadius: "var(--radius-full)",
                  padding: 2,
                  border: "2px solid var(--signal-ink)",
                  background: "var(--surface-2)",
                  flexShrink: 0,
                  overflow: "hidden",
                }}
              >
                {perfil.profilePicUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={perfil.profilePicUrl}
                    alt={perfil.username}
                    style={{
                      width: "100%",
                      height: "100%",
                      objectFit: "cover",
                      borderRadius: "var(--radius-full)",
                      display: "block",
                    }}
                  />
                ) : (
                  <div
                    style={{
                      width: "100%",
                      height: "100%",
                      display: "grid",
                      placeItems: "center",
                    }}
                  >
                    <Icon name="perfil" size={28} color="var(--ink-faint)" />
                  </div>
                )}
              </div>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(3, 1fr)",
                  flex: 1,
                  textAlign: "center",
                  gap: 6,
                }}
              >
                <div>
                  <div className="data-lg">{formatarNumeroIG(perfil.postsCount)}</div>
                  <div className="eyebrow zl-faint" style={{ fontSize: 9.5 }}>
                    POSTS
                  </div>
                </div>
                <div>
                  <div className="data-lg">{formatarNumeroIG(perfil.followersCount)}</div>
                  <div className="eyebrow zl-faint" style={{ fontSize: 9.5 }}>
                    SEGUIDORES
                  </div>
                </div>
                <div>
                  <div className="data-lg">{formatarNumeroIG(perfil.followsCount)}</div>
                  <div className="eyebrow zl-faint" style={{ fontSize: 9.5 }}>
                    SEGUINDO
                  </div>
                </div>
              </div>
            </div>

            {/* Nome + Bio */}
            <div style={{ display: "grid", gap: 4 }}>
              {perfil.fullName ? (
                <div className="body-strong">{perfil.fullName}</div>
              ) : null}
              {perfil.biography ? (
                <p
                  className="small zl-muted"
                  style={{ margin: 0, whiteSpace: "pre-line" }}
                >
                  {perfil.biography}
                </p>
              ) : null}
              {perfil.externalUrl ? (
                <div
                  className="data"
                  style={{
                    color: "var(--signal-ink)",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                  }}
                >
                  {perfil.externalUrl.replace(/^https?:\/\//, "")}
                </div>
              ) : null}
            </div>

            {/* Ações rápidas */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "var(--space-2)" }}>
              <Button
                variant="secondary"
                size="sm"
                icon={adquirido ? "relatorio" : "cadeado"}
                onClick={() => setAbaIG("directs")}
              >
                Directs ocultos
              </Button>
              <Button
                variant="secondary"
                size="sm"
                icon={adquirido ? "foco" : "cadeado"}
                onClick={() => setAbaIG("visitas")}
              >
                Quem mais visita
              </Button>
            </div>

            {/* Perfis com maior interação */}
            {perfil.relatedProfiles.length > 0 ? (
              <div style={{ display: "grid", gap: 8 }}>
                <div className="eyebrow zl-faint">
                  INTERAÇÕES RECENTES DETECTADAS
                </div>
                <div
                  style={{
                    display: "flex",
                    gap: 10,
                    overflowX: "auto",
                    paddingBottom: 2,
                  }}
                >
                  {perfil.relatedProfiles.map((rp) => (
                    <div
                      key={rp.username}
                      style={{
                        width: 56,
                        flexShrink: 0,
                        display: "grid",
                        justifyItems: "center",
                        gap: 4,
                      }}
                    >
                      <div
                        style={{
                          width: 46,
                          height: 46,
                          borderRadius: "var(--radius-full)",
                          border: "1px solid var(--line-strong)",
                          overflow: "hidden",
                          background: "var(--surface-2)",
                        }}
                      >
                        {rp.profilePicUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={rp.profilePicUrl}
                            alt=""
                            style={{
                              width: "100%",
                              height: "100%",
                              objectFit: "cover",
                              filter: adquirido ? "none" : "blur(4px)",
                            }}
                          />
                        ) : null}
                      </div>
                      <span
                        className="data zl-faint"
                        style={{
                          fontSize: 10,
                          maxWidth: 56,
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {adquirido ? rp.username : "••••••"}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ) : null}
          </div>

          {/* Abas do perfil (Posts / Directs / Visitas) */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(3, 1fr)",
              borderTop: "1px solid var(--line)",
              borderBottom: "1px solid var(--line)",
              background: "var(--surface-2)",
            }}
          >
            {(
              [
                { id: "posts", rotulo: "POSTS" },
                { id: "directs", rotulo: "DIRECTS" },
                { id: "visitas", rotulo: "VISITAS" },
              ] as const
            ).map((tab) => {
              const ativa = abaIG === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setAbaIG(tab.id)}
                  className="eyebrow"
                  style={{
                    padding: "10px 8px",
                    border: 0,
                    borderBottom: ativa
                      ? "2px solid var(--signal-ink)"
                      : "2px solid transparent",
                    background: "transparent",
                    color: ativa ? "var(--ink)" : "var(--ink-faint)",
                    cursor: "pointer",
                  }}
                >
                  {tab.rotulo}
                </button>
              );
            })}
          </div>

          {/* Conteúdo das abas */}
          <div style={{ padding: "var(--space-4)" }}>
            {!adquirido ? (
              <Redacted
                lines={4}
                label={
                  abaIG === "posts"
                    ? perfil.isPrivate
                      ? "Conta privada · posts e stories censurados"
                      : "Mídia oculta e interações censuradas · libere InstaLens"
                    : abaIG === "directs"
                      ? "Directs arquivados e modo temporário censurados"
                      : "Histórico de visitas e stories censurado"
                }
              />
            ) : abaIG === "posts" ? (
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(3, 1fr)",
                  gap: 4,
                }}
              >
                {perfil.posts.map((post) => (
                  <div
                    key={post.id}
                    style={{
                      aspectRatio: "1 / 1",
                      background: "var(--surface-2)",
                      borderRadius: "var(--radius-xs)",
                      overflow: "hidden",
                    }}
                  >
                    {post.imageUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={post.imageUrl}
                        alt=""
                        style={{
                          width: "100%",
                          height: "100%",
                          objectFit: "cover",
                          display: "block",
                        }}
                      />
                    ) : null}
                  </div>
                ))}
              </div>
            ) : (
              <p className="small zl-muted" style={{ margin: 0 }}>
                Dados sincronizados para @{perfil.username}.
              </p>
            )}
          </div>
        </div>
      ) : (
        <Card
          eyebrow="AGUARDANDO CONSULTA"
          title="Pronto para escanear um perfil"
          subtitle="Digite qualquer @usuário acima para puxar os dados reais no padrão do Instagram."
        />
      )}
    </div>
  );
}
