import React, { useEffect, useState, type FormEvent } from 'react'
import { Button, Form } from 'react-bootstrap'
import { useLocation, useNavigate } from 'react-router-dom'

import { parseFilters, toSearchParams } from '../utils/productFilters'

const SearchBox = () => {
  const navigate = useNavigate()
  const location = useLocation()
  // Only the home page holds a product query; searching elsewhere starts a fresh one
  const onHome = location.pathname === '/'
  const current = onHome ? parseFilters(new URLSearchParams(location.search)) : {}
  const currentKeyword = current.keyword ?? ''

  const [keyword, setKeyword] = useState(currentKeyword)
  // Show the keyword of the list being viewed, e.g. after Back or Clear
  useEffect(() => {
    setKeyword(currentKeyword)
  }, [currentKeyword])

  const submitHandler = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    // Keeps the active filters and sort, and goes back to page 1
    const query = toSearchParams({
      ...current,
      keyword: keyword.trim(),
      page: undefined,
    }).toString()
    navigate(query ? `/?${query}` : '/')
  }

  return (
    <Form onSubmit={submitHandler} inline role="search">
      <Form.Control
        type="text"
        name="q"
        value={keyword}
        placeholder="Search products..."
        aria-label="Search products"
        onChange={(e) => setKeyword(e.target.value)}
        className="mr-sm-2 ml-sm-5"
      />
      <Button type="submit" variant="outline-success" className="p-2">
        Search
      </Button>
    </Form>
  )
}

export default SearchBox
