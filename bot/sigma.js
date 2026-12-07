// Chamadas à API do painel Sigma (GLOBAL-PLAY).
// Base: /api/integration/v1 — autenticação: Authorization: Bearer <token>.
// O token é de super-admin: só vai no .env, nunca no código nem no GitHub.
const SIGMA_API_URL = process.env.SIGMA_API_URL;
const SIGMA_API_TOKEN = process.env.SIGMA_API_TOKEN;
const TRIAL_PACKAGE_ID = process.env.SIGMA_TRIAL_PACKAGE_ID;

async function sigma(path, { method = "GET", body } = {}) {
  const res = await fetch(`${SIGMA_API_URL}${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${SIGMA_API_TOKEN}`,
      "Content-Type": "application/json",
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) throw new Error(`Sigma ${res.status}: ${await res.text()}`);
  return res.json();
}

// Cria o cliente de teste no Sigma e devolve usuário, senha e validade.
// Não há endpoint "criar teste": o teste é um cliente com plano de teste.
export async function createSigmaTrial({ whatsapp }) {
  const username = `teste-${whatsapp}-${Date.now().toString(36)}`;
  const password = Math.random().toString(36).slice(2, 10);
  const trial = await sigma("/customers", {
    method: "POST",
    body: {
      packageId: TRIAL_PACKAGE_ID,
      username,
      password,
      whatsapp,
    },
  });
  return {
    username: trial.username || trial.user || username,
    password: trial.password || password,
    expiresAt: trial.expiresAt || trial.expiration || trial.expires_at,
  };
}

// Lista os planos de teste do Sigma (para descobrir o TRIAL_PACKAGE_ID).
export async function listTrialPackages() {
  return sigma("/packages?isTrial=true");
}
