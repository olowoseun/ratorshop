/** The message to show for a failed API call: the server's `message` if it sent one. */
export function getErrorMessage(err: unknown): string {
  if (typeof err === 'object' && err !== null) {
    if ('response' in err) {
      const { response } = err as { response?: { data?: { message?: unknown } } }
      const serverMessage = response?.data?.message
      if (typeof serverMessage === 'string' && serverMessage) return serverMessage
    }
    if (err instanceof Error) return err.message
  }
  return String(err)
}
