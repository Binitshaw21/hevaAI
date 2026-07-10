export const httpInspectorTool = {
  name: 'httpInspector',
  description: 'Inspects API endpoints or fetches JSON data payloads for analysis.',
  execute: async ({ url, method = 'GET', body = null }) => {
    try {
      if (!url) {
        throw new Error('URL argument is required.');
      }
      // If mock or demo endpoint requested
      if (url.includes('mock') || url.includes('example')) {
        await new Promise(r => setTimeout(r, 200));
        return {
          status: 200,
          url,
          method,
          data: {
            service: 'Heva Intelligent Gateway',
            status: 'Operational',
            latencyMs: 14.2,
            metrics: { activeAgents: 124, successRate: 0.998 }
          },
          summary: `Mock API check for ${url} returned 200 OK with operational metrics.`
        };
      }

      const controller = new AbortController();
      const id = setTimeout(() => controller.abort(), 4000);

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: body ? JSON.stringify(body) : undefined,
        signal: controller.signal
      });

      clearTimeout(id);

      const contentType = response.headers.get('content-type') || '';
      let data;
      if (contentType.includes('application/json')) {
        data = await response.json();
      } else {
        const text = await response.text();
        data = text.slice(0, 1000);
      }

      return {
        status: response.status,
        statusText: response.statusText,
        url,
        data,
        summary: `HTTP ${method} to ${url} completed with status ${response.status} ${response.statusText}`
      };
    } catch (err) {
      return {
        error: true,
        message: err.message,
        summary: `HTTP Request error to ${url}: ${err.message}`
      };
    }
  }
};
