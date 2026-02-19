export interface LLMPredictionResult {
    winner: string;
    method: string;
    confidence: number;
    reasoning: string;
}

export class LLMService {
    /**
     * Generates a prediction for a single fight.
     * Currently uses a mock implementation.
     */
    static async predict(
        fighterA: any,
        fighterB: any,
        promptTemplate: string,
        modelKey: string
    ): Promise<LLMPredictionResult> {

        // TODO: Integrate actual LLM providers (OpenAI, Anthropic) here.
        // For now, return a mock response after a simulated delay.

        const delay = Math.floor(Math.random() * 1000) + 500; // 500-1500ms
        await new Promise(resolve => setTimeout(resolve, delay));

        const winner = Math.random() > 0.5 ? fighterA.name : fighterB.name;
        const confidence = Math.floor(Math.random() * 30) + 60; // 60-90%

        return {
            winner,
            method: Math.random() > 0.7 ? 'KO/TKO' : 'Decision',
            confidence,
            reasoning: `Mock reasoning for ${winner}. Fighter has better simulated stats in this random execution.`,
        };
    }
}
