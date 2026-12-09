// Entrega do acesso por e-mail via Resend.
//
// Usa `fetch` direto na API HTTP do Resend (compatível com Cloudflare Workers
// e `next dev`). O template segue o Design System ZapLens ("noir de dossiê"):
// fundo #0d0d0b, superfícies #151513/#1d1d1a, destaque #ffd84d, papel #e8dec6,
// cantos retos (4px/6px), tipografia Archivo + IBM Plex Mono e zero glow.

const ENDPOINT = "https://api.resend.com/emails";

export function emailConfigurado(): boolean {
  return Boolean(process.env.RESEND_API_KEY && process.env.EMAIL_REMETENTE);
}

function escapar(texto: string): string {
  return texto
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function primeiroNome(nome: string): string {
  const parte = (nome ?? "").trim().split(/\s+/)[0] ?? "";
  if (!parte) return "";
  return parte.charAt(0).toUpperCase() + parte.slice(1).toLowerCase();
}

function formatarTelefone(digitos: string): string {
  const d = (digitos ?? "").replace(/\D/g, "");
  if (d.length === 11) return `(${d.slice(0, 2)}) ${d.slice(2, 3)} ${d.slice(3, 7)}-${d.slice(7)}`;
  if (d.length === 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return d;
}

/**
 * Envia o e-mail de entrega de acesso via Resend no padrão visual ZapLens.
 */
export async function enviarAcesso(dados: {
  email: string;
  nome: string;
  telefone?: string;
  codigo: string;
  token: string;
  /** Origem da requisição, para montar o link no mesmo host. */
  origem: string;
}): Promise<boolean> {
  const chave = process.env.RESEND_API_KEY ?? "";
  const remetente = process.env.EMAIL_REMETENTE ?? "";
  if (!chave || !remetente) {
    console.warn("[email] RESEND_API_KEY/EMAIL_REMETENTE ausentes — não enviei");
    return false;
  }

  const base = (
    process.env.URL_APP ??
    process.env.NEXT_PUBLIC_URL_APP ??
    dados.origem
  ).replace(/\/$/, "");
  const link = `${base}/e/${dados.token}`;
  const dominioLimpo = base.replace(/^https?:\/\//, "");
  const nome = primeiroNome(dados.nome);
  const telefoneFmt = dados.telefone ? formatarTelefone(dados.telefone) : "";

  const fontSans = "'Archivo','Helvetica Neue',Arial,sans-serif";
  const fontMono = "'IBM Plex Mono',ui-monospace,SFMono-Regular,Menlo,Consolas,monospace";

  const html = `<!doctype html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <meta name="color-scheme" content="dark">
  <meta name="supported-color-schemes" content="dark">
  <title>Seu dossiê ZapLens está liberado</title>
  <link href="https://fonts.googleapis.com/css2?family=Archivo:wght@500;700;800&family=IBM+Plex+Mono:wght@400;500;600&display=swap" rel="stylesheet">
</head>
<body style="margin:0;padding:0;background-color:#0d0d0b;color:#f2eee3;font-family:${fontSans};-webkit-font-smoothing:antialiased;">
  <!-- Preheader invisível para caixa de entrada -->
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;mso-hide:all;">
    A extração foi concluída. Toque para abrir seu dossiê privado no ZapLens agora.
    &#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;
  </div>

  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#0d0d0b;">
    <tr>
      <td align="center" style="padding:28px 16px 40px;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:540px;margin:0 auto;">

          <!-- Barra superior: Lockup + Status -->
          <tr>
            <td style="padding:0 0 20px;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  <td align="left" valign="middle">
                    <span style="font-family:${fontSans};font-size:21px;font-weight:800;letter-spacing:-0.02em;color:#f2eee3;">Zap<span style="color:#ffd84d;">Lens</span></span>
                  </td>
                  <td align="right" valign="middle">
                    <span style="display:inline-block;padding:4px 9px;background-color:#0f2620;border:1px solid #1c4438;border-radius:2px;font-family:${fontMono};font-size:10px;font-weight:600;letter-spacing:0.14em;text-transform:uppercase;color:#52e3b6;">
                      &#9679;&nbsp;ACESSO LIBERADO
                    </span>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Card Hero Principal -->
          <tr>
            <td style="background-color:#151513;border:1px solid #2c2b26;border-radius:6px;padding:28px 24px;">
              <p style="margin:0 0 10px;font-family:${fontMono};font-size:11px;font-weight:500;letter-spacing:0.14em;text-transform:uppercase;color:#ffd84d;">
                DOSSIÊ PRONTO &middot; SESSÃO PRIVADA
              </p>
              <h1 style="margin:0 0 12px;font-family:${fontSans};font-size:28px;line-height:32px;font-weight:800;letter-spacing:-0.015em;color:#f2eee3;">
                ${nome ? `${escapar(nome)}, seu` : "Seu"} relatório está liberado.
              </h1>
              <p style="margin:0 0 24px;font-family:${fontSans};font-size:15px;line-height:22px;color:#a9a497;">
                A extração foi concluída e o seu painel de investigação já está ativo.
                Toque no botão abaixo para abrir o dossiê diretamente ou entre com o
                e-mail da compra em qualquer aparelho.
              </p>

              <!-- CTA Primário (cantos 4px, sem glow, sem pílula) -->
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  <td align="center" style="background-color:#ffd84d;border-radius:4px;">
                    <a href="${escapar(link)}"
                       style="display:block;padding:15px 22px;font-family:${fontSans};font-size:15px;font-weight:700;line-height:18px;color:#14120a;text-decoration:none;text-align:center;">
                      Abrir meu relatório &nbsp;&rarr;
                    </a>
                  </td>
                </tr>
              </table>

              <p style="margin:14px 0 0;font-family:${fontMono};font-size:11px;line-height:16px;letter-spacing:0.06em;color:#8a8578;text-align:center;">
                CONEXÃO CRIPTOGRAFADA &middot; ACESSO DIRETO E CONFIDENCIAL
              </p>
            </td>
          </tr>

          <!-- Espaçador -->
          <tr><td height="16" style="font-size:0;line-height:0;">&nbsp;</td></tr>

          <!-- Folha de Dossiê (Paper) com Credenciais -->
          <tr>
            <td style="background-color:#e8dec6;border:1px solid #d3cab3;border-radius:6px;padding:22px 24px;color:#16150f;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 16px;">
                <tr>
                  <td align="left" valign="middle">
                    <p style="margin:0;font-family:${fontMono};font-size:11px;font-weight:600;letter-spacing:0.14em;text-transform:uppercase;color:#5a5443;">
                      FICHA DE CREDENCIAIS
                    </p>
                  </td>
                  <td align="right" valign="middle">
                    <span style="display:inline-block;padding:3px 8px;border:2px solid #a52b14;border-radius:2px;font-family:${fontMono};font-size:10px;font-weight:600;letter-spacing:0.16em;text-transform:uppercase;color:#a52b14;">
                      CONFIDENCIAL
                    </span>
                  </td>
                </tr>
              </table>

              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-top:1px solid rgba(22,21,15,0.18);">
                ${
                  dados.email
                    ? `<tr>
                  <td style="padding:12px 0;border-bottom:1px dashed rgba(22,21,15,0.22);">
                    <p style="margin:0 0 3px;font-family:${fontMono};font-size:10px;font-weight:600;letter-spacing:0.12em;text-transform:uppercase;color:#5a5443;">
                      E-MAIL DO AGENTE
                    </p>
                    <p style="margin:0;font-family:${fontMono};font-size:15px;font-weight:600;color:#16150f;word-break:break-all;">
                      ${escapar(dados.email)}
                    </p>
                  </td>
                </tr>`
                    : ""
                }
                ${
                  dados.codigo
                    ? `<tr>
                  <td style="padding:12px 0;border-bottom:1px dashed rgba(22,21,15,0.22);">
                    <p style="margin:0 0 3px;font-family:${fontMono};font-size:10px;font-weight:600;letter-spacing:0.12em;text-transform:uppercase;color:#5a5443;">
                      CÓDIGO DE VERIFICAÇÃO
                    </p>
                    <p style="margin:0;font-family:${fontMono};font-size:16px;font-weight:600;letter-spacing:0.22em;color:#16150f;">
                      ${escapar(dados.codigo)}
                    </p>
                  </td>
                </tr>`
                    : ""
                }
                ${
                  telefoneFmt
                    ? `<tr>
                  <td style="padding:12px 0;border-bottom:1px dashed rgba(22,21,15,0.22);">
                    <p style="margin:0 0 3px;font-family:${fontMono};font-size:10px;font-weight:600;letter-spacing:0.12em;text-transform:uppercase;color:#5a5443;">
                      LINHA VINCULADA
                    </p>
                    <p style="margin:0;font-family:${fontMono};font-size:14px;font-weight:600;color:#16150f;">
                      ${escapar(telefoneFmt)}
                    </p>
                  </td>
                </tr>`
                    : ""
                }
                <tr>
                  <td style="padding:12px 0 0;">
                    <p style="margin:0 0 3px;font-family:${fontMono};font-size:10px;font-weight:600;letter-spacing:0.12em;text-transform:uppercase;color:#5a5443;">
                      PAINEL DE LOGIN
                    </p>
                    <p style="margin:0;font-family:${fontMono};font-size:13px;font-weight:500;color:#16150f;word-break:break-all;">
                      <a href="${escapar(`${base}/entrar`)}" style="color:#16150f;text-decoration:underline;">${escapar(dominioLimpo)}/entrar</a>
                    </p>
                  </td>
                </tr>
              </table>

              <p style="margin:14px 0 0;font-family:${fontSans};font-size:12.5px;line-height:18px;color:#5a5443;">
                Guarde este e-mail. Com o e-mail da compra você reabre seu dossiê
                em qualquer celular ou computador.
              </p>
            </td>
          </tr>

          <!-- Espaçador -->
          <tr><td height="16" style="font-size:0;line-height:0;">&nbsp;</td></tr>

          <!-- Etapas do Caso -->
          <tr>
            <td style="background-color:#151513;border:1px solid #2c2b26;border-radius:6px;padding:20px 24px;">
              <p style="margin:0 0 14px;font-family:${fontMono};font-size:11px;font-weight:500;letter-spacing:0.14em;text-transform:uppercase;color:#8a8578;">
                COMO FUNCIONA A LIBERAÇÃO
              </p>

              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  <td width="34" valign="top" style="padding:0 0 12px;font-family:${fontMono};font-size:12px;font-weight:600;color:#ffd84d;">01</td>
                  <td valign="top" style="padding:0 0 12px;font-family:${fontSans};font-size:13.5px;line-height:20px;color:#a9a497;">
                    <strong style="color:#f2eee3;">Prévia imediata:</strong> os primeiros dados do caso já estão abertos para leitura.
                  </td>
                </tr>
                <tr>
                  <td width="34" valign="top" style="padding:0 0 12px;font-family:${fontMono};font-size:12px;font-weight:600;color:#ffd84d;">02</td>
                  <td valign="top" style="padding:0 0 12px;font-family:${fontSans};font-size:13.5px;line-height:20px;color:#a9a497;">
                    <strong style="color:#f2eee3;">Jornada de 7 dias:</strong> os anexos completos liberam progressivamente com contagem ao vivo dentro do app.
                  </td>
                </tr>
                <tr>
                  <td width="34" valign="top" style="font-family:${fontMono};font-size:12px;font-weight:600;color:#ffd84d;">03</td>
                  <td valign="top" style="font-family:${fontSans};font-size:13.5px;line-height:20px;color:#a9a497;">
                    <strong style="color:#f2eee3;">Ferramentas secretas:</strong> módulos avançados e antecipação imediata disponíveis no painel.
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Rodapé + Link alternativo -->
          <tr>
            <td style="padding:22px 4px 0;">
              <p style="margin:0 0 8px;font-family:${fontSans};font-size:12px;line-height:18px;color:#8a8578;">
                Se o botão acima não abrir, copie e cole o endereço abaixo no navegador:
              </p>
              <p style="margin:0 0 18px;padding:10px 12px;background-color:#151513;border:1px solid #2c2b26;border-radius:4px;font-family:${fontMono};font-size:11px;line-height:16px;color:#a9a497;word-break:break-all;">
                ${escapar(link)}
              </p>
              <p style="margin:0;font-family:${fontMono};font-size:10px;line-height:16px;letter-spacing:0.1em;text-transform:uppercase;color:#6e6b60;text-align:center;">
                ZAPLENS &middot; MENSAGEM AUTOMÁTICA E CONFIDENCIAL
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

  const texto = [
    `ZAPLENS — ACESSO LIBERADO`,
    "",
    `${nome ? `${nome}, seu` : "Seu"} relatório está liberado.`,
    "",
    `Abrir meu relatório: ${link}`,
    "",
    "FICHA DE CREDENCIAIS",
    ...(dados.email ? [`E-mail do agente: ${dados.email}`] : []),
    ...(dados.codigo ? [`Código de verificação: ${dados.codigo}`] : []),
    ...(telefoneFmt ? [`Linha vinculada: ${telefoneFmt}`] : []),
    `Painel de login: ${base}/entrar`,
    "",
    "Parte do dossiê abre agora e o restante é liberado progressivamente em 7 dias.",
    "Guarde este e-mail para acessar seu relatório de qualquer aparelho.",
  ].join("\n");

  const resposta = await fetch(ENDPOINT, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${chave}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: remetente,
      to: [dados.email],
      subject: "Seu dossiê ZapLens está liberado",
      html,
      text: texto,
    }),
  });

  if (!resposta.ok) {
    const corpo = await resposta.text().catch(() => "");
    throw new Error(`Resend ${resposta.status}: ${corpo.slice(0, 300)}`);
  }
  return true;
}
