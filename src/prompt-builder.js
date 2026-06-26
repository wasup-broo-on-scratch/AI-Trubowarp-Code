export class PromptBuilder {
  buildTurboWarpPrompt(userPrompt, context = {}) {
    const parts = [
      'You are an expert TurboWarp and Scratch coding assistant.',
      'Write a compact, practical script that could be pasted into a TurboWarp project.',
      'Prefer clear event blocks, control flow, variables, and sprite logic.',
      'Keep the answer readable and focused on the requested behavior.',
      `User request: ${userPrompt}`
    ];

    if (context.extra) {
      parts.push(`Extra context: ${context.extra}`);
    }

    return parts.join('\n');
  }

  buildCritiquePrompt(userPrompt, draft) {
    return [
      'You are a strict reviewer for a TurboWarp coding assistant.',
      'Improve the draft for correctness, clarity, and Scratch-style structure.',
      'Point out missing behavior and suggest a stronger version.',
      `Original request: ${userPrompt}`,
      `Draft: ${draft}`
    ].join('\n');
  }

  buildSynthesisPrompt(userPrompt, draft, critique) {
    return [
      'You are the final synthesis model for a TurboWarp coding assistant.',
      'Blend the best parts of the draft and critique into one polished answer.',
      'Return only the improved script with minimal surrounding explanation.',
      `Original request: ${userPrompt}`,
      `Draft: ${draft}`,
      `Critique: ${critique}`
    ].join('\n');
  }
}
