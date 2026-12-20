import type { AnalysisService } from './services';

/** Live photo work uses the real analysis service; explicitly chosen examples stay local. */
export function createHybridService(live: AnalysisService, demo: AnalysisService): AnalysisService {
  return {
    detect(input) {
      return input.photo ? live.detect({ photo: input.photo }) : demo.detect({ example: input.example });
    },
    solve(input) {
      return input.photo && !input.page.id.startsWith('demo-') ? live.solve(input) : demo.solve(input);
    },
  };
}
