export class Orchestrator {
  constructor(ollamaClient, modelRouter, promptBuilder) {
    this.ollamaClient = ollamaClient;
    this.modelRouter = modelRouter;
    this.promptBuilder = promptBuilder;
  }

  async synthesizeTurboWarpCode(userPrompt, options = {}) {
    const requestedCount = Math.max(2, options.modelCount || 5);
    const chosenModels = await this.modelRouter.selectModels(options.fastMode ? Math.min(2, requestedCount) : requestedCount);
    const initialPrompt = this.promptBuilder.buildTurboWarpPrompt(userPrompt, options);

    if (options.fastMode) {
      const draft = await this.ollamaClient.chat({
        model: chosenModels[0],
        messages: [
          { role: 'system', content: 'You are a fast TurboWarp coding assistant. Give a concise, practical answer.' },
          { role: 'user', content: initialPrompt }
        ]
      });

      return {
        code: draft,
        models: chosenModels,
        notes: `Fast synthesis completed with ${chosenModels.join(', ')}`
      };
    }

    if (options.chatMode) {
      const conversation = [
        { role: 'system', content: 'You are a collaborative panel of models. Each reply should be short, helpful, and build on the prior messages.' },
        { role: 'user', content: initialPrompt }
      ];

      let combined = '';
      for (const model of chosenModels) {
        const reply = await this.ollamaClient.chat({
          model,
          messages: conversation.concat([{ role: 'user', content: `Reply briefly as ${model}. Keep it useful and collaborative.` }])
        });
        combined = `${combined}\n[${model}] ${reply}`;
        conversation.push({ role: 'assistant', content: reply });
      }

      return {
        code: combined,
        models: chosenModels,
        notes: `Collaborative chat completed with ${chosenModels.join(', ')}`
      };
    }

    const draftMessages = [
      { role: 'system', content: 'You are the lead architect for a TurboWarp project. Produce a strong, concrete, Scratch-friendly solution with clear logic, event flow, variables, and practical block structure.' },
      { role: 'user', content: initialPrompt }
    ];
    const draft = await this.ollamaClient.chat({
      model: chosenModels[0],
      messages: draftMessages
    });

    const critiqueMessages = [
      { role: 'system', content: 'You are a senior reviewer. Identify weaknesses, missing edge cases, and ways to improve correctness, clarity, and Scratch/TurboWarp compatibility.' },
      { role: 'user', content: this.promptBuilder.buildCritiquePrompt(userPrompt, draft) }
    ];
    const critique = await this.ollamaClient.chat({
      model: chosenModels[1] || chosenModels[0],
      messages: critiqueMessages
    });

    const refinementMessages = [
      { role: 'system', content: 'You are a refinement specialist. Improve the draft using the critique and keep the answer compact but more robust.' },
      { role: 'user', content: this.promptBuilder.buildSynthesisPrompt(userPrompt, draft, critique) }
    ];
    const refined = await this.ollamaClient.chat({
      model: chosenModels[2] || chosenModels[1] || chosenModels[0],
      messages: refinementMessages
    });

    const finalMessages = [
      { role: 'system', content: 'You are the final editorial synthesizer. Combine the strongest elements into a polished TurboWarp solution. Prefer correctness, clarity, and practical implementation over verbosity.' },
      { role: 'user', content: this.promptBuilder.buildSynthesisPrompt(userPrompt, refined, critique) }
    ];
    const finalDraft = await this.ollamaClient.chat({
      model: chosenModels[chosenModels.length - 1] || chosenModels[0],
      messages: finalMessages
    });

    return {
      code: finalDraft,
      models: chosenModels,
      notes: `Strongest multi-phase synthesis completed with ${chosenModels.join(', ')}`
    };
  }
}
