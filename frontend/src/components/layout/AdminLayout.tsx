import React from 'react'
import { Link, Navigate, Outlet, useLocation } from 'react-router-dom'
import {
  ArrowLeft,
  ChevronsUpDown,
  LogOut,
  Package,
  ShoppingBag,
  Store,
  User,
  Users,
  type LucideIcon,
} from 'lucide-react'

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Separator } from '@/components/ui/separator'
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarRail,
  SidebarTrigger,
  useSidebar,
} from '@/components/ui/sidebar'
import { useAppDispatch, useAppSelector } from '../../redux/hooks'
import { signout } from '../../redux/slices/userSlices'

interface Section {
  title: string
  to: string
  icon: LucideIcon
}

const sections: Section[] = [
  { title: 'Users', to: '/admin/users', icon: Users },
  { title: 'Products', to: '/admin/products', icon: Package },
  { title: 'Orders', to: '/admin/orders', icon: ShoppingBag },
]

const isActive = (pathname: string, to: string) => pathname === to || pathname.startsWith(`${to}/`)

/** A sidebar link; closes the sidebar's sheet on phones after a click */
const NavItem = ({ section, active }: { section: Section; active: boolean }) => {
  const { isMobile, setOpenMobile } = useSidebar()
  const Icon = section.icon
  return (
    <SidebarMenuItem>
      <SidebarMenuButton asChild isActive={active} tooltip={section.title}>
        <Link
          to={section.to}
          onClick={() => {
            if (isMobile) setOpenMobile(false)
          }}
        >
          <Icon />
          <span>{section.title}</span>
        </Link>
      </SidebarMenuButton>
    </SidebarMenuItem>
  )
}

const UserMenu = ({ name, email }: { name: string; email: string }) => {
  const dispatch = useAppDispatch()
  const { isMobile } = useSidebar()
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <SidebarMenuButton size="lg" tooltip={name} className="data-[state=open]:bg-sidebar-accent">
          <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-sidebar-primary text-sm font-semibold text-sidebar-primary-foreground">
            {name.charAt(0).toUpperCase()}
          </span>
          <span className="grid flex-1 text-left leading-tight">
            <span className="truncate font-medium">{name}</span>
            <span className="truncate text-xs text-muted-foreground">{email}</span>
          </span>
          <ChevronsUpDown className="ml-auto" />
        </SidebarMenuButton>
      </DropdownMenuTrigger>
      <DropdownMenuContent side={isMobile ? 'top' : 'right'} align="end" className="w-56">
        <DropdownMenuLabel className="truncate">{email}</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link to="/profile">
            <User />
            Profile
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={() => dispatch(signout())}>
          <LogOut />
          Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

/** The admin area: a sidebar of sections and the full-width page beside it. Admins only. */
const AdminLayout = () => {
  const { pathname, search } = useLocation()
  const { userInfo } = useAppSelector((state) => state.userSignin)

  if (!userInfo?.isAdmin) {
    // Signed-in shoppers have no admin access; anyone else can sign in and come back here
    const to = userInfo ? '/' : `/signin?redirect=${encodeURIComponent(pathname + search)}`
    return <Navigate replace to={to} />
  }

  const current = sections.find((section) => isActive(pathname, section.to))

  return (
    <SidebarProvider>
      <Sidebar collapsible="icon">
        <SidebarHeader>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton asChild size="lg" tooltip="Rator Shop">
                <Link to="/admin/users">
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-sidebar-primary text-sidebar-primary-foreground">
                    <Store className="size-4" />
                  </span>
                  <span className="grid flex-1 text-left leading-tight">
                    <span className="truncate font-semibold">Rator Shop</span>
                    <span className="truncate text-xs text-muted-foreground">Admin</span>
                  </span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarHeader>
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel>Manage</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {sections.map((section) => (
                  <NavItem
                    key={section.to}
                    section={section}
                    active={section === current}
                  />
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>
        <SidebarFooter>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton asChild tooltip="Back to shop">
                <Link to="/">
                  <ArrowLeft />
                  <span>Back to shop</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <UserMenu name={userInfo.name} email={userInfo.email} />
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>
        <SidebarRail />
      </Sidebar>

      <SidebarInset>
        <header className="sticky top-0 z-10 flex h-14 shrink-0 items-center gap-2 border-b bg-background px-4">
          <SidebarTrigger className="-ml-1" />
          <Separator orientation="vertical" className="mr-2 data-[orientation=vertical]:h-4" />
          <span className="text-sm text-muted-foreground">Admin</span>
          {current && (
            <>
              <span className="text-sm text-muted-foreground" aria-hidden="true">
                /
              </span>
              <span className="text-sm font-medium">{current.title}</span>
            </>
          )}
        </header>
        <div className="w-full flex-1 p-4 md:p-6">
          <Outlet />
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}

export default AdminLayout
