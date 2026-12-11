export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}
export async function api<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`/api${path}`, {
      ...options,
      credentials: "include",
      headers: { "Content-Type": "application/json", ...options.headers },
    });
  } catch {
    throw new ApiError(
      0,
      "Sem conexão com o servidor. Confira a internet e tente novamente.",
    );
  }
  if (response.status === 204) return undefined as T;
  // Proxies (nginx, túnel) podem responder erros com HTML em vez de JSON.
  const body = await response.json().catch(() => null);
  if (!response.ok) {
    if (
      response.status === 401 &&
      path !== "/auth/login" &&
      path !== "/auth/me"
    )
      window.dispatchEvent(new Event("session-expired"));
    const details = body?.error?.details
      ?.map((d: { path: string; message: string }) => `${d.path}: ${d.message}`)
      .join("; ");
    const fallback =
      response.status >= 500
        ? "O servidor está indisponível no momento. Tente novamente em instantes."
        : "Não foi possível concluir a operação.";
    throw new ApiError(
      response.status,
      [body?.error?.message || fallback, details].filter(Boolean).join(" "),
    );
  }
  if (body === null)
    throw new ApiError(response.status, "Resposta inválida do servidor.");
  return body;
}
export const jsonBody = (body: unknown) => JSON.stringify(body);
