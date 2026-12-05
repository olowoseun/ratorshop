import React from 'react'
import { Loader2 } from 'lucide-react'

const Loader = () => {
  return (
    <div role="status" className="flex w-full justify-center py-10">
      <Loader2 className="size-10 animate-spin text-muted-foreground" aria-hidden="true" />
      <span className="sr-only">Loading...</span>
    </div>
  )
}

export default Loader
