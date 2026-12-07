// Nexus Bot — recebe o webhook da Evolution API e cria o teste no Sigma.
// Roda com: node index.js (porta 3000).
// Não envia mensagem em massa e não inicia conversa sozinho: só responde
// quem chama, e só cria teste quando o cliente pede.
import express from "express";
import { createSigmaTrial } from "./sigma.js";

const app = express();
app.use(express.json());

const EVOLUTION_API_URL = process.env.EVOLUTION_API_URL;
const EVOLUTION_API_KEY = process.env.EVOLUTION_API_KEY;
const EVOLUTION_INSTANCE = process.env.EVOLUTION_INSTANCE || "nexus-bot";

// Anti-duplicata: um teste por número, a cada 24h.
const lastTrialByPhone = new Map();

async function sendWhatsApp(to, text) {
  const res = await fetch(
    `${EVOLUTION_API_URL}/message/sendText/${EVOLUTION_INSTANCE}`,
    {
      method: "POST",
      headers: { apikey: EVOLUTION_API_KEY, "Content-Type": "application/json" },
      body: JSON.stringify({ number: to, text }),
    }
  );
  if (!res.ok) throw new Error(`Evolution ${res.status}: ${await res.text()}`);
}

app.get("/health", (_req, res) => res.json({ ok: true }));

app.post("/webhook", async (req, res) => {
  res.status(200).json({ ok: true });
  try {
    const event = req.body?.event;
    if (event !== "messages.upsert") return;
    const msg = req.body?.data?.message;
    const text = msg?.conversation || msg?.extendedTextMessage?.text || "";
    const from = req.body?.data?.key?.remoteJid?.replace(/@.*$/, "");
    if (!text || !from || req.body?.data?.key?.fromMe) return;

    const clean = text.trim();
    if (clean === "1" || clean.toLowerCase() === "teste") {
      const last = lastTrialByPhone.get(from);
      if (last && Date.now() - last < 24 * 60 * 60 * 1000) {
        await sendWhatsApp(from, "Você já tem um teste ativo nas últimas 24h. Assim que ele vencer, chama aqui que eu libero outro.");
        return;
      }
      const trial = await createSigmaTrial({ whatsapp: from });
      lastTrialByPhone.set(from, Date.now());
      await sendWhatsApp(
        from,
        `Seu teste grátis está pronto!\n\nUsuário: ${trial.username}\nSenha: ${trial.password}\nVálido até: ${trial.expiresAt || "ver no painel"}\n\nQualquer dúvida, chama aqui.`
      );
      return;
    }

    if (clean.toLowerCase() === "oi" || clean.toLowerCase() === "olá" || clean.toLowerCase() === "ola") {
      await sendWhatsApp(
        from,
        "Olá! Aqui é o Nexus Bot da Global Play.\n\nDigite 1 para ganhar um teste grátis.\nDigite 2 para ver os planos."
      );
      return;
    }

    if (clean === "2") {
      await sendWhatsApp(
        from,
        "Planos Global Play:\n1 mês — R$ 30\n2 meses — R$ 60\n6 meses — R$ 150\n12 meses — R$ 200\n\nDigite 1 para testar grátis primeiro."
      );
    }
  } catch (err) {
    console.error("webhook:", err.message);
  }
});

app.listen(3000, () => console.log("Nexus Bot na porta 3000"));
