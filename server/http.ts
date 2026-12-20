import { createServer } from 'node:http';
import { analysisRequest } from '../src/contracts';
import { type createProvider } from './providers';

type Authorize = (token: string) => Promise<number | null>;
export function analysisServer(authorize: Authorize, provider: ReturnType<typeof createProvider>) {
  return createServer(async (request, response) => {
    function finish(status: number, data: object = {}) {
      response.writeHead(status, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
      response.end(JSON.stringify(data));
    }
    if (request.method !== 'POST' || request.url !== '/analysis') return finish(404);
    const token = /^Bearer (\S+)$/.exec(request.headers.authorization ?? '')?.[1];
    if (!token) return finish(401);
    try {
      const grade = await authorize(token);
      if (!grade) return finish(403);
      request.setEncoding('utf8');
      let body = '';
      for await (const chunk of request) {
        body += chunk;
        if (body.length > 12_500_000) return finish(413);
      }
      let value: unknown;
      try { value = JSON.parse(body); } catch { return finish(400); }
      const parsed = analysisRequest.safeParse(value);
      if (!parsed.success) return finish(422);
      const input = parsed.data;
      if (input.action === 'detect') return finish(200, await provider.detect(input.image));
      if (grade !== input.grade) return finish(409);
      return finish(200, await provider.solve(input));
    } catch (error) {
      finish(error instanceof Error && error.name === 'TimeoutError' ? 504 : 502);
    }
  });
}
