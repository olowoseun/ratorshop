/** The message to show for a failed API call: the server's `message` if it sent one. */
export const getErrorMessage = (err) =>
  err?.response?.data?.message ? err.response.data.message : err?.message ?? String(err)
