import React from 'react'
import { Pagination } from 'react-bootstrap'
import { LinkContainer } from 'react-router-bootstrap'
import { useSearchParams, type To } from 'react-router-dom'

import { parseFilters, toSearchParams } from '../utils/productFilters'

interface PaginateProps {
  pages?: number
  page?: number
  /** The admin product list pages by path; the shop keeps its filters in the query string */
  isAdmin?: boolean
}

const Paginate = ({ pages = 0, page, isAdmin = false }: PaginateProps) => {
  const [params] = useSearchParams()
  if (pages <= 1) return null

  // LinkContainer reads a string as a bare path, so the query string goes in `search`
  const pageLink = (pageNumber: number): To => {
    if (isAdmin) return `/admin/products/${String(pageNumber)}`
    const query = toSearchParams({ ...parseFilters(params), page: pageNumber }).toString()
    return { pathname: '/', search: query ? `?${query}` : '' }
  }

  return (
    <Pagination>
      {[...Array(pages).keys()].map((x) => (
        <LinkContainer key={x + 1} to={pageLink(x + 1)}>
          <Pagination.Item active={x + 1 === page}>{x + 1}</Pagination.Item>
        </LinkContainer>
      ))}
    </Pagination>
  )
}

export default Paginate
