import { useParams } from 'react-router-dom'

/** A route parameter the route always defines, e.g. `:id` in /products/:id. */
export function useRequiredParam(name: string): string {
  const value = useParams()[name]
  if (value === undefined) {
    throw new Error(`The route has no :${name} parameter`)
  }
  return value
}
