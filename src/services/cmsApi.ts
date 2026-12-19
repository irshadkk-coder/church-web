export interface IsrConfigOverview {
  source: 'external-wordpress' | 'local-wordpress-demo';
  activeEndpoint: string;
  intervals: {
    pages: number;
    news: number;
    media: number;
    downloads: number;
    settings: number;
  };
  webhookConfigured: boolean;
  cacheTags: string[];
}

export class CmsApiError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'CmsApiError';
    this.status = status;
  }
}

async function fetchJson<T>(url: string, signal?: AbortSignal): Promise<T> {
  const response = await fetch(url, {
    headers: { Accept: 'application/json' },
    signal,
  });

  if (!response.ok) {
    let errorMessage = `Unable to load parish configuration (${response.status}).`;
    try {
      const body = (await response.json()) as { error?: string };
      if (body?.error) {
        errorMessage = body.error;
      }
    } catch {
      // keep default message
    }
    throw new CmsApiError(errorMessage, response.status);
  }

  return (await response.json()) as T;
}

export const cmsApi = {
  getIsrConfig: (signal?: AbortSignal) =>
    fetchJson<IsrConfigOverview>('/api/cms/isr-config', signal),

  submitContactForm: async (payload: {
    name: string;
    email: string;
    subject: string;
    message: string;
  }): Promise<{ received: boolean; referenceId: string; message: string }> => {
    const response = await fetch('/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(payload),
    });

    const data = (await response.json()) as {
      received?: boolean;
      referenceId?: string;
      message?: string;
      error?: string;
    };

    if (!response.ok || !data.received) {
      throw new CmsApiError(
        data.error ?? 'Unable to send your message at this time.',
        response.status
      );
    }

    return {
      received: true,
      referenceId: data.referenceId ?? 'PAR-CONFIRMED',
      message: data.message ?? 'Message received.',
    };
  },
};
