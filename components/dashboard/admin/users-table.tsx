"use client"

import { useMemo, useState } from "react"
import { useRouter } from "next/navigation"
import {
  Loader2,
  LockKeyhole,
  Search,
  SearchX,
  ShieldCheck,
  Users,
  X,
} from "lucide-react"
import { toast } from "sonner"

import { RoleBadge } from "@/components/site/role-badge"
import { Button } from "@/components/ui/button"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { updateUserRole } from "@/lib/actions/AdminUser"
import type { DashboardUserRecord } from "@/lib/dashboard-types"
import { ROLE_META, type UserRole } from "@/lib/roles"

const ROLE_OPTIONS: { value: UserRole; label: string }[] = [
  { value: "customer", label: "Customer" },
  { value: "technician", label: "Technician" },
  { value: "admin", label: "Admin" },
]

const joinedFormatter = new Intl.DateTimeFormat("en-US", {
  timeZone: "Asia/Dhaka",
  month: "short",
  day: "numeric",
  year: "numeric",
})

function formatJoined(value: string) {
  if (!value) {
    return "Not recorded"
  }

  const date = new Date(value)

  return Number.isNaN(date.getTime()) ? value : joinedFormatter.format(date)
}

function getInitials(name: string, email: string) {
  const source = name.trim() || email.split("@")[0] || "HG"
  const parts = source.split(/\s+/).filter(Boolean)

  if (parts.length > 1) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase()
  }

  return source.slice(0, 2).toUpperCase()
}

function UserAvatar({ user }: { user: DashboardUserRecord }) {
  return (
    <span className="relative grid size-9 shrink-0 place-items-center overflow-hidden rounded-full bg-brand-deep font-display text-[9px] font-bold tracking-[0.05em] text-white ring-1 ring-black/10 dark:ring-white/15">
      {getInitials(user.name, user.email)}
      {user.image ? (
        <span
          role="img"
          aria-label={`${user.name} profile photo`}
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url(${JSON.stringify(user.image)})` }}
        />
      ) : null}
    </span>
  )
}

function RoleSelector({
  user,
  role,
  isSelf,
  busy,
  disabled,
  onChange,
}: {
  user: DashboardUserRecord
  role: UserRole
  isSelf: boolean
  busy: boolean
  disabled: boolean
  onChange: (role: UserRole) => void
}) {
  if (isSelf) {
    return (
      <div className="flex items-center gap-2">
        <Select value={role} disabled>
          <SelectTrigger
            aria-label={`Role for ${user.name} (your account)`}
            className="h-9 w-[8.5rem] rounded-xl border-border/70 bg-muted/40 text-[11.5px]"
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {ROLE_OPTIONS.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <span className="inline-flex items-center gap-1 text-[9.5px] font-semibold text-muted-foreground">
          <LockKeyhole className="size-3" />
          You
        </span>
      </div>
    )
  }

  return (
    <div className="flex items-center gap-2">
      <Select
        value={role}
        disabled={disabled}
        onValueChange={(value) => onChange(String(value) as UserRole)}
      >
        <SelectTrigger
          aria-label={`Change role for ${user.name}`}
          className="h-9 w-[8.5rem] rounded-xl border-border/70 bg-card text-[11.5px]"
        >
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {ROLE_OPTIONS.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {busy ? (
        <Loader2 className="size-3.5 shrink-0 animate-spin text-primary" />
      ) : null}
    </div>
  )
}

export function AdminUsersTable({
  users,
  currentUserId,
}: {
  users: DashboardUserRecord[]
  currentUserId: string
}) {
  const router = useRouter()
  const [query, setQuery] = useState("")
  const [roleOverrides, setRoleOverrides] = useState<Record<string, UserRole>>(
    {}
  )
  const [pendingId, setPendingId] = useState<string | null>(null)

  const normalizedQuery = query.trim().toLowerCase()

  const filtered = useMemo(() => {
    if (!normalizedQuery) {
      return users
    }

    return users.filter((user) =>
      [user.name, user.email, ROLE_META[user.role].label].some((value) =>
        value.toLowerCase().includes(normalizedQuery)
      )
    )
  }, [users, normalizedQuery])

  async function handleRoleChange(user: DashboardUserRecord, role: UserRole) {
    const currentRole = roleOverrides[user.id] ?? user.role

    if (role === currentRole || pendingId !== null) {
      return
    }

    setPendingId(user.id)

    try {
      const result = await updateUserRole(user.id, role)

      if (!result.success) {
        toast.error(result.message)
        return
      }

      setRoleOverrides((previous) => ({ ...previous, [user.id]: role }))
      toast.success(result.message, {
        description: `${user.name || user.email} now has ${ROLE_META[role].label.toLowerCase()} access.`,
      })
      router.refresh()
    } catch (error) {
      console.error("Unable to update user role", error)
      toast.error("Could not update this user's role. Please try again.")
    } finally {
      setPendingId(null)
    }
  }

  if (users.length === 0) {
    return (
      <Empty className="border border-dashed border-border bg-card/70 py-14">
        <EmptyHeader>
          <EmptyMedia
            variant="icon"
            className="size-12 rounded-2xl bg-primary/10 text-primary"
          >
            <Users className="size-5" />
          </EmptyMedia>
          <EmptyTitle className="text-base">No users yet</EmptyTitle>
          <EmptyDescription className="text-[11.5px] leading-relaxed">
            Registered customers, technicians and admins will appear here.
          </EmptyDescription>
        </EmptyHeader>
      </Empty>
    )
  }

  return (
    <div className="w-full space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[10px] font-bold tracking-[0.16em] text-primary uppercase">
            Accounts
          </p>
          <h2 className="display-title mt-1 text-xl sm:text-2xl">
            Everyone on HandiGo!
          </h2>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="text"
              inputMode="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search name, email or role"
              aria-label="Search users"
              className="h-10 rounded-xl border-border/70 bg-card pr-9 pl-9 text-[11.5px] shadow-[0_10px_30px_-26px_rgba(7,26,51,0.5)] focus-visible:border-primary/40 focus-visible:ring-primary/15"
            />
            {query ? (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Clear search"
                className="absolute top-1/2 right-2.5 grid size-6 -translate-y-1/2 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                <X className="size-3.5" />
              </button>
            ) : null}
          </div>

          <p className="text-[10.5px] text-muted-foreground">
            {filtered.length} of {users.length} user
            {users.length === 1 ? "" : "s"} · newest first
          </p>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-card/60 px-6 py-12 text-center">
          <span className="mx-auto grid size-11 place-items-center rounded-2xl bg-muted text-muted-foreground">
            <SearchX className="size-5" />
          </span>
          <p className="mt-3 text-[13px] font-semibold">No matching users</p>
          <p className="mx-auto mt-1 max-w-sm text-[11px] leading-relaxed text-muted-foreground">
            Nothing matches “{query.trim()}”. Try a name, email address or role.
          </p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setQuery("")}
            className="mt-4 h-8 rounded-lg px-3 text-[11px] font-semibold"
          >
            Clear search
          </Button>
        </div>
      ) : (
        <>
          <div className="hidden overflow-hidden rounded-2xl border border-border/70 bg-card shadow-[0_24px_60px_-50px_rgba(7,26,51,0.65)] xl:block">
            <Table className="min-w-[58rem] table-fixed">
              <colgroup>
                <col className="w-[40%]" />
                <col className="w-[18%]" />
                <col className="w-[18%]" />
                <col className="w-[24%]" />
              </colgroup>
              <TableHeader>
                <TableRow className="border-border/70 bg-muted/30 hover:bg-muted/30">
                  {["User", "Role", "Joined", "Update role"].map((heading) => (
                    <TableHead
                      key={heading}
                      scope="col"
                      className="px-4 py-2.5 text-[9.5px] font-bold tracking-[0.13em] text-muted-foreground/70 uppercase"
                    >
                      {heading}
                    </TableHead>
                  ))}
                </TableRow>
              </TableHeader>

              <TableBody>
                {filtered.map((user) => {
                  const displayRole = roleOverrides[user.id] ?? user.role
                  const isSelf = user.id === currentUserId

                  return (
                    <TableRow
                      key={user.id}
                      className="border-border/60 hover:bg-muted/20"
                    >
                      <TableCell className="px-4 py-3">
                        <div className="flex items-center gap-2.5">
                          <UserAvatar user={user} />
                          <div className="min-w-0">
                            <p className="flex items-center gap-1.5 truncate text-[12px] font-semibold">
                              {user.name}
                              {isSelf ? (
                                <span className="rounded-full bg-primary/10 px-1.5 py-0.5 text-[8px] font-bold tracking-[0.08em] text-primary uppercase">
                                  You
                                </span>
                              ) : null}
                            </p>
                            <p className="truncate text-[10.5px] text-muted-foreground">
                              {user.email}
                            </p>
                          </div>
                        </div>
                      </TableCell>

                      <TableCell className="px-4 py-3">
                        <RoleBadge role={displayRole} />
                      </TableCell>

                      <TableCell className="px-4 py-3">
                        <p className="text-[11.5px] font-medium whitespace-nowrap">
                          {formatJoined(user.joinedAt)}
                        </p>
                      </TableCell>

                      <TableCell className="px-4 py-3">
                        <RoleSelector
                          user={user}
                          role={displayRole}
                          isSelf={isSelf}
                          busy={pendingId === user.id}
                          disabled={pendingId !== null}
                          onChange={(role) => handleRoleChange(user, role)}
                        />
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </div>

          <div className="grid gap-3 xl:hidden">
            {filtered.map((user) => {
              const displayRole = roleOverrides[user.id] ?? user.role
              const isSelf = user.id === currentUserId

              return (
                <article
                  key={user.id}
                  className="overflow-hidden rounded-2xl border border-border/70 bg-card shadow-[0_18px_45px_-42px_rgba(7,26,51,0.6)]"
                >
                  <div className="flex items-start gap-3 p-3.5">
                    <UserAvatar user={user} />

                    <div className="min-w-0 flex-1">
                      <p className="flex items-center gap-1.5 text-[13px] leading-snug font-semibold">
                        <span className="truncate">{user.name}</span>
                        {isSelf ? (
                          <span className="shrink-0 rounded-full bg-primary/10 px-1.5 py-0.5 text-[8px] font-bold tracking-[0.08em] text-primary uppercase">
                            You
                          </span>
                        ) : null}
                      </p>
                      <p className="truncate text-[10.5px] text-muted-foreground">
                        {user.email}
                      </p>

                      <div className="mt-2 flex flex-wrap items-center gap-2">
                        <RoleBadge role={displayRole} />
                        <span className="text-[10px] text-muted-foreground">
                          Joined {formatJoined(user.joinedAt)}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 border-t border-border/60 bg-muted/15 px-3.5 py-2.5">
                    <p className="text-[8.5px] font-bold tracking-[0.12em] text-muted-foreground/60 uppercase">
                      Update role
                    </p>
                    <RoleSelector
                      user={user}
                      role={displayRole}
                      isSelf={isSelf}
                      busy={pendingId === user.id}
                      disabled={pendingId !== null}
                      onChange={(role) => handleRoleChange(user, role)}
                    />
                  </div>
                </article>
              )
            })}
          </div>
        </>
      )}

      <p className="flex items-start gap-1.5 text-[10.5px] leading-relaxed text-muted-foreground">
        <ShieldCheck className="mt-0.5 size-3.5 shrink-0 text-primary" />
        Role changes take effect the next time the user loads a dashboard page.
        Admin accounts cannot change their own role.
      </p>
    </div>
  )
}
