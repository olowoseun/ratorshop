import React, { useEffect, useState, type FormEvent } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { Search } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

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
    <form onSubmit={submitHandler} role="search" className="m-0 flex w-full items-center gap-2">
      <div className="relative flex-1">
        <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          type="search"
          name="q"
          value={keyword}
          placeholder="Search products..."
          aria-label="Search products"
          onChange={(e) => setKeyword(e.target.value)}
          className="pl-9"
        />
      </div>
      <Button type="submit" variant="secondary">
        Search
      </Button>
    </form>
  )
}

export default SearchBox
