import React from 'react'
import { Outlet } from 'react-router-dom'

import Header from '../Header'
import Footer from '../Footer'

/** The shop's pages: header, full-width content, footer */
const ShopLayout = () => {
  return (
    <div className="flex min-h-svh flex-col">
      <Header />
      <main className="w-full flex-1 px-4 py-6 sm:px-6 lg:px-8">
        <Outlet />
      </main>
      <Footer />
    </div>
  )
}

export default ShopLayout
