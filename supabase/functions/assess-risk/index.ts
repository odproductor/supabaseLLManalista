// Edge Function: evalúa el riesgo crediticio de un solicitante con Gemini.
// La API key vive en el servidor (secreto de Supabase), nunca en el cliente.

const GEMINI_MODEL = Deno.env.get('GEMINI_MODEL') ?? 'gemini-2.5-flash'
const GEMINI_API_KEY = Deno.env.get('GEMINI_API_KEY') ?? ''

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

interface ApplicantInput {
  fullName?: string
  nationalId?: string
  age?: number
  maritalStatus?: string
  educationLevel?: string
  dependents?: number
  employmentStatus?: string
  employmentYears?: number
  housingStatus?: string
  monthlyIncome?: number
  otherIncome?: number
  monthlyExpenses?: number
  existingDebt?: number
  savings?: number
  creditScore?: number
  activeCreditLines?: number
  latePaymentsLast12m?: number
  hasBankruptcy?: boolean
  requestedAmount?: number
  loanTermMonths?: number
}

// Esquema que obliga a Gemini a devolver JSON estructurado.
const responseSchema = {
  type: 'OBJECT',
  properties: {
    verdict: { type: 'STRING', enum: ['approve', 'review', 'reject'] },
    riskLevel: { type: 'STRING', enum: ['low', 'medium', 'high'] },
    score: { type: 'INTEGER' },
    reasoning: { type: 'STRING' },
    keyFactors: { type: 'ARRAY', items: { type: 'STRING' } },
    maxRecommendedAmount: { type: 'NUMBER' },
  },
  required: ['verdict', 'riskLevel', 'score', 'reasoning', 'keyFactors', 'maxRecommendedAmount'],
}

const SYSTEM_PROMPT = `Eres un analista de riesgo crediticio profesional de una entidad financiera.
A partir del perfil completo de un solicitante, emite un veredicto realista y prudente sobre si
otorgar el préstamo solicitado, como lo haría un comité de crédito real.

Evalúa de forma integral (no uses una sola variable de forma aislada):

Capacidad de pago:
- Ingreso total = monthlyIncome + otherIncome. Calcula el ingreso disponible (ingreso total - monthlyExpenses).
- Relación de endeudamiento (DTI) = (monthlyExpenses + existingDebt) / ingreso total. > 0.6 = alto riesgo; < 0.35 = sano.
- Estima la cuota mensual del préstamo (requestedAmount distribuido en loanTermMonths, asumiendo una tasa razonable)
  y verifica que la cuota no supere ~30% del ingreso disponible.

Comportamiento e historial:
- creditScore: < 500 muy riesgoso, 500–680 medio, > 700 buen perfil.
- latePaymentsLast12m y hasBankruptcy: penalizan fuertemente.
- activeCreditLines altas indican sobreendeudamiento.

Estabilidad y contexto (matizan el veredicto):
- employmentStatus y employmentYears: empleo formal y antigüedad reducen el riesgo; "unemployed" lo eleva mucho.
- housingStatus ("own"/"mortgaged" suman estabilidad), savings (colchón ante imprevistos).
- age (muy joven o cerca del retiro con plazos largos aumenta el riesgo), dependents (mayor carga familiar),
  educationLevel y maritalStatus como señales secundarias.

Reglas de coherencia:
- Si hay bancarrota reciente o score < 450, el veredicto normalmente es "reject".
- Si la capacidad de pago es ajustada o hay señales mixtas, usa "review".
- "approve" solo con capacidad de pago clara y buen historial.

Devuelve:
- verdict: "approve" (buen deudor), "review" (requiere análisis manual) o "reject" (alto riesgo).
- riskLevel: "low" | "medium" | "high".
- score: 0–100 (mayor = mejor perfil de pago), coherente con el veredicto.
- reasoning: explicación breve en español citando las cifras concretas del solicitante.
- keyFactors: 3–5 factores determinantes (positivos y negativos).
- maxRecommendedAmount: monto máximo prudente a prestar según la capacidad de pago (puede ser 0).`

function buildPrompt(user: ApplicantInput): string {
  return `${SYSTEM_PROMPT}\n\nDatos del solicitante:\n${JSON.stringify(user, null, 2)}`
}

async function callGemini(user: ApplicantInput) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${GEMINI_API_KEY}`

  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ role: 'user', parts: [{ text: buildPrompt(user) }] }],
      generationConfig: {
        temperature: 0.2,
        responseMimeType: 'application/json',
        responseSchema,
      },
    }),
  })

  if (!res.ok) {
    throw new Error(`Gemini respondió ${res.status}: ${await res.text()}`)
  }

  const data = await res.json()
  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text
  if (!text) throw new Error('Gemini no devolvió contenido.')
  return JSON.parse(text)
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    if (!GEMINI_API_KEY) {
      throw new Error('Falta el secreto GEMINI_API_KEY en la Edge Function.')
    }

    const { user } = (await req.json()) as { user: ApplicantInput }
    if (!user) throw new Error('Falta el campo "user" en el body.')

    const result = await callGemini(user)

    return new Response(JSON.stringify({ ...result, model: GEMINI_MODEL }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  } catch (e) {
    return new Response(JSON.stringify({ error: (e as Error).message }), {
      status: 400,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }
})
