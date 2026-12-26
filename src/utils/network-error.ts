export function isNetworkError(error: any): boolean {
  return Boolean(error.message?.includes('net::') || error.message?.includes('NS_ERROR_'));
}
