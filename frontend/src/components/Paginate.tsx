import React from 'react'
import { Pagination } from 'react-bootstrap'
import { LinkContainer } from 'react-router-bootstrap'

interface PaginateProps {
  pages?: number
  page?: number
  isAdmin?: boolean
  keyword?: string
}

const pageLink = (pageNumber: number, isAdmin: boolean, keyword: string): string => {
  if (isAdmin) return `/admin/products/${pageNumber}`
  return keyword ? `/search/${keyword}/page/${pageNumber}` : `/page/${pageNumber}`
}

const Paginate = ({ pages = 0, page, isAdmin = false, keyword = '' }: PaginateProps) => {
  if (pages <= 1) return null
  return (
    <Pagination>
      {[...Array(pages).keys()].map((x) => (
        <LinkContainer key={x + 1} to={pageLink(x + 1, isAdmin, keyword)}>
          <Pagination.Item active={x + 1 === page}>{x + 1}</Pagination.Item>
        </LinkContainer>
      ))}
    </Pagination>
  )
}

export default Paginate
