// Full output shape from the master prompt JSON response.
// Maps directly to Prediction columns in schema.prisma.
export interface LLMPredictionResult {
    winner: string;
    confidence: number;
    method: string;
    round: number | null;
    reasoning: string;
    upset_risk: 'low' | 'medium' | 'high';
    value_bet: 'fighterA' | 'fighterB' | 'none';
    key_factor: string;
}

export class LLMService {
    /**
     * Interpolates all {{variable}} placeholders in the stored prompt template
     * using data from the frozen inputSnapshot produced by PredictionService.
     *
     * snapshot shape (at minimum):
     * {
     *   fighterA: Fighter,
     *   fighterB: Fighter,
     *   fight:    { weightClass, boutOrder, odds: { fighterA, fighterB, overUnder, overUnderLine } }
     *   event:    { name, date, promotion }
     * }
     */
    static buildPrompt(template: string, snapshot: Record<string, any>): string {
        return template.replace(/\{\{([^}]+)\}\}/g, (_, path: string) => {
            const keys = path.trim().split('.');
            let val: any = snapshot;
            for (const key of keys) {
                val = val?.[key];
            }
            const isEmpty = val === '' || val === null || val === undefined;
            const isObject = typeof val === 'object';
            return isEmpty || isObject ? 'N/A' : String(val);
        });
    }

    /**
     * Calls the appropriate LLM provider and returns a structured prediction.
     *
     * @param fighterA  - Full Fighter record from DB
     * @param fighterB  - Full Fighter record from DB
     * @param snapshot  - Frozen inputSnapshot (fighter stats + fight/event context)
     * @param promptTemplate - Raw template string fetched from Prompt table
     * @param modelKey  - AIModel.key e.g. "gpt-4o" or "claude-3-5-sonnet"
     */
    static async predict(
        fighterA: any,
        fighterB: any,
        promptTemplate: string,
        modelKey: string,
        snapshot?: Record<string, any>
    ): Promise<LLMPredictionResult> {

        // Build the filled-in prompt (ready to send to the model)
        const filledPrompt = snapshot
            ? LLMService.buildPrompt(promptTemplate, snapshot)
            : promptTemplate;

        // ── LIVE IMPLEMENTATION HOOK ──────────────────────────────────────────
        const USE_MOCK = process.env.USE_MOCK_LLM === 'true';

        if (!USE_MOCK) {
            if (modelKey.startsWith('gpt')) {
                // Assuming OpenAI is imported in the real implementation. For now just standard Error throwing if missing
                // const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
                throw new Error("OpenAI SDK not initialized in llm.service");
            }

            if (modelKey.startsWith('claude')) {
                // const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
                throw new Error("Anthropic SDK not initialized in llm.service");
            }
        }
        // ─────────────────────────────────────────────────────────────────────
        // if (modelKey.startsWith('gpt')) {
        //     const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
        //     const response = await openai.chat.completions.create({
        //         model: modelKey,          // e.g. "gpt-4o"
        //         messages: [{ role: 'user', content: filledPrompt }],
        //         temperature: 0.3,
        //         response_format: { type: 'json_object' },
        //     });
        //     return JSON.parse(response.choices[0].message.content!) as LLMPredictionResult;
        // }
        //
        // if (modelKey.startsWith('claude')) {
        //     const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
        //     const response = await anthropic.messages.create({
        //         model: modelKey,          // e.g. "claude-3-5-sonnet-20241022"
        //         max_tokens: 1024,
        //         messages: [{ role: 'user', content: filledPrompt }],
        //     });
        //     return JSON.parse((response.content[0] as any).text) as LLMPredictionResult;
        // }
        // Fallback or explicit mock execution
        console.log(`[LLMService] Would send prompt to ${modelKey} (${filledPrompt.length} chars). Using mock.`);

        const delay = Math.floor(Math.random() * 1000) + 500;
        await new Promise(resolve => setTimeout(resolve, delay));

        const winner = Math.random() > 0.5 ? fighterA.name : fighterB.name;
        const confidence = Math.floor(Math.random() * 30) + 60;

        return {
            winner,
            confidence,
            method: Math.random() > 0.7 ? 'KO/TKO' : 'Decision',
            round: null,
            reasoning: `Mock reasoning for ${winner}. Fighter has better simulated stats in this random execution.`,
            upset_risk: 'medium',
            value_bet: 'none',
            key_factor: 'Mock — no real analysis performed',
        };
    }
}
