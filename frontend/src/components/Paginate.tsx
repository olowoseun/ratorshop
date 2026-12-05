import React from 'react'
import { Link, useSearchParams, type To } from 'react-router-dom'
import { ChevronLeft, ChevronRight } from 'lucide-react'

import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
} from '@/components/ui/pagination'
import { parseFilters, toSearchParams } from '../utils/productFilters'

interface PaginateProps {
  pages?: number
  page?: number
  /** The admin product list pages by path; the shop keeps its filters in the query string */
  isAdmin?: boolean
}

/**
 * The page numbers to show: the first, the last, and the current one with its neighbours;
 * `null` marks a gap. E.g. page 6 of 12: 1 … 5 6 7 … 12
 */
export const pageItems = (page: number, pages: number): (number | null)[] => {
  const shown = new Set([1, pages, page - 1, page, page + 1])
  const items: (number | null)[] = []
  for (let n = 1; n <= pages; n++) {
    if (shown.has(n)) items.push(n)
    // A gap of one page shows the page instead of "…"
    else if (shown.has(n - 1) && shown.has(n + 1)) items.push(n)
    else if (items[items.length - 1] !== null) items.push(null)
  }
  return items
}

const Paginate = ({ pages = 0, page = 1, isAdmin = false }: PaginateProps) => {
  const [params] = useSearchParams()
  if (pages <= 1) return null

  // A string `to` is a bare path, so the query string goes in `search`
  const pageLink = (pageNumber: number): To => {
    if (isAdmin) return `/admin/products/${String(pageNumber)}`
    const query = toSearchParams({ ...parseFilters(params), page: pageNumber }).toString()
    return { pathname: '/', search: query ? `?${query}` : '' }
  }

  return (
    <Pagination className="mt-6">
      <PaginationContent>
        {page > 1 && (
          <PaginationItem>
            <PaginationLink asChild size="default" className="gap-1 px-2.5">
              <Link to={pageLink(page - 1)} aria-label="Go to previous page">
                <ChevronLeft />
                <span className="hidden sm:block">Previous</span>
              </Link>
            </PaginationLink>
          </PaginationItem>
        )}
        {pageItems(page, pages).map((n, index) =>
          n === null ? (
            <PaginationItem key={`gap-${String(index)}`}>
              <PaginationEllipsis />
            </PaginationItem>
          ) : (
            <PaginationItem key={n}>
              <PaginationLink asChild isActive={n === page}>
                <Link to={pageLink(n)}>{n}</Link>
              </PaginationLink>
            </PaginationItem>
          ),
        )}
        {page < pages && (
          <PaginationItem>
            <PaginationLink asChild size="default" className="gap-1 px-2.5">
              <Link to={pageLink(page + 1)} aria-label="Go to next page">
                <span className="hidden sm:block">Next</span>
                <ChevronRight />
              </Link>
            </PaginationLink>
          </PaginationItem>
        )}
      </PaginationContent>
    </Pagination>
  )
}

export default Paginate
