const baseUrl = (process.env.REACT_APP_API_URL?.trim() || '/api/v1').replace(/\/+$/, '');

export function apiUrl(path) {
  return baseUrl + '/' + path.replace(/^\/+/, '');
}
