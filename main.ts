function createMessage(): Uint8Array {
  const text = `it is ${new Date().toISOString()}\n`;
  return new TextEncoder().encode(text);
}

class TimerSource implements UnderlyingSource<Uint8Array> {
  private timerId?: number;

  constructor(private intervalMs: number) {}

  start(controller: ReadableStreamDefaultController) {
    this.timerId = setInterval(() => {
      controller.enqueue(createMessage())
    }, this.intervalMs);
  }

  cancel() {
    if (this.timerId)
      clearInterval(this.timerId);
  }
}

function handler(_req: Request): Response {
  const body = new ReadableStream(new TimerSource(1000));
  return new Response(body, {
    headers: {
      "content-type": "text/plain",
      "x-content-type-options": "nosniff",
    },
  });
}

Deno.serve(handler);