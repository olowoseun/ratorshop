import React from 'react'
import { Link } from 'react-router-dom'
import { LayoutDashboard, LogOut, Menu, ShoppingCart, User } from 'lucide-react'

import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet'
import { useAppDispatch, useAppSelector } from '../redux/hooks'
import { signout } from '../redux/slices/userSlices'
import SearchBox from './SearchBox'

/** Cart link with the number of items, shown at every width */
const CartLink = () => {
  const { cartItems } = useAppSelector((state) => state.cart)
  const count = cartItems.reduce((sum, item) => sum + item.qty, 0)

  return (
    <Button asChild variant="ghost" className="relative">
      <Link to="/cart">
        <ShoppingCart />
        <span className="hidden sm:inline">Cart</span>
        {count > 0 && (
          <span className="absolute -top-1 -right-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 text-[11px] leading-none font-semibold text-primary-foreground sm:static">
            {count}
            <span className="sr-only">{count === 1 ? ' item' : ' items'}</span>
          </span>
        )}
      </Link>
    </Button>
  )
}

const Header = () => {
  const dispatch = useAppDispatch()
  const { userInfo } = useAppSelector((state) => state.userSignin)

  const signoutHandler = () => {
    dispatch(signout())
  }

  return (
    <header className="sticky top-0 z-40 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80">
      <div className="flex w-full flex-wrap items-center gap-x-4 gap-y-3 px-4 py-3 sm:px-6 lg:px-8">
        <Link
          to="/"
          className="text-lg font-bold tracking-tight text-foreground no-underline hover:text-foreground hover:no-underline"
        >
          Rator Shop
        </Link>

        {/* Its own row on phones, between the brand and the links from md up */}
        <div className="order-last w-full md:order-none md:mx-auto md:w-auto md:max-w-xl md:flex-1">
          <SearchBox />
        </div>

        <nav aria-label="Main" className="ml-auto flex items-center gap-1 md:ml-0">
          <CartLink />

          {/* md and up: account menu and admin link */}
          <div className="hidden items-center gap-1 md:flex">
            {userInfo ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost">
                    <User />
                    {userInfo.name}
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48">
                  <DropdownMenuLabel className="truncate">{userInfo.email}</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild>
                    <Link to="/profile">
                      <User />
                      Profile
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem onSelect={signoutHandler}>
                    <LogOut />
                    Sign out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Button asChild variant="ghost">
                <Link to="/signin">
                  <User />
                  Sign in
                </Link>
              </Button>
            )}
            {userInfo?.isAdmin && (
              <Button asChild variant="outline">
                <Link to="/admin/users">
                  <LayoutDashboard />
                  Admin
                </Link>
              </Button>
            )}
          </div>

          {/* Phones: the same links in a sheet */}
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="md:hidden" aria-label="Open menu">
                <Menu />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-72">
              <SheetHeader>
                <SheetTitle>{userInfo ? userInfo.name : 'Menu'}</SheetTitle>
                <SheetDescription className={userInfo ? undefined : 'sr-only'}>
                  {userInfo ? userInfo.email : 'Site navigation'}
                </SheetDescription>
              </SheetHeader>
              <div className="flex flex-col gap-1 px-2">
                {userInfo ? (
                  <>
                    <SheetClose asChild>
                      <Button asChild variant="ghost" className="justify-start">
                        <Link to="/profile">
                          <User />
                          Profile
                        </Link>
                      </Button>
                    </SheetClose>
                    {userInfo.isAdmin && (
                      <SheetClose asChild>
                        <Button asChild variant="ghost" className="justify-start">
                          <Link to="/admin/users">
                            <LayoutDashboard />
                            Admin
                          </Link>
                        </Button>
                      </SheetClose>
                    )}
                    <SheetClose asChild>
                      <Button variant="ghost" className="justify-start" onClick={signoutHandler}>
                        <LogOut />
                        Sign out
                      </Button>
                    </SheetClose>
                  </>
                ) : (
                  <SheetClose asChild>
                    <Button asChild variant="ghost" className="justify-start">
                      <Link to="/signin">
                        <User />
                        Sign in
                      </Link>
                    </Button>
                  </SheetClose>
                )}
              </div>
            </SheetContent>
          </Sheet>
        </nav>
      </div>
    </header>
  )
}

export default Header
