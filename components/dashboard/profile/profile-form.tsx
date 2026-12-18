"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import {
  BadgeCheck,
  Loader2,
  LockKeyhole,
  Mail,
  MapPin,
  Phone,
  Save,
  ShieldCheck,
  Sparkles,
  UserRound,
} from "lucide-react"
import { toast } from "sonner"

import ImageUpload from "@/components/shared/ImageUpload"
import { RoleBadge } from "@/components/site/role-badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { authClient } from "@/lib/auth-client"
import { getRoleMeta, normalizeRole, type UserRole } from "@/lib/roles"

export type ProfileFormUser = {
  id: string
  name: string
  email: string
  image: string
  phone: string
  area: string
  bio: string
  role: UserRole
  joinedAt: string
}

const joinedFormatter = new Intl.DateTimeFormat("en-US", {
  timeZone: "Asia/Dhaka",
  month: "short",
  day: "numeric",
  year: "numeric",
})

function formatJoined(value: string) {
  if (!value) {
    return "Recently joined"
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

export function ProfileForm({ user }: { user: ProfileFormUser }) {
  const router = useRouter()
  const role = normalizeRole(user.role)
  const roleMeta = getRoleMeta(role)

  const [name, setName] = useState(user.name)
  const [phone, setPhone] = useState(user.phone)
  const [area, setArea] = useState(user.area)
  const [bio, setBio] = useState(user.bio)
  const [image, setImage] = useState(user.image)
  const [saving, setSaving] = useState(false)

  function resetChanges() {
    setName(user.name)
    setPhone(user.phone)
    setArea(user.area)
    setBio(user.bio)
    setImage(user.image)
  }

  async function handleSubmit(event: React.SyntheticEvent<HTMLFormElement>) {
    event.preventDefault()

    const trimmedName = name.trim()
    const trimmedPhone = phone.trim()
    const trimmedArea = area.trim()
    const trimmedBio = bio.trim()

    if (trimmedName.length < 2) {
      toast.error("Please enter a name with at least 2 characters.")
      return
    }

    if (trimmedName.length > 80) {
      toast.error("Keep your name under 80 characters.")
      return
    }

    if (trimmedPhone.length > 30) {
      toast.error("Keep your phone number under 30 characters.")
      return
    }

    if (trimmedArea.length > 80) {
      toast.error("Keep your area under 80 characters.")
      return
    }

    if (trimmedBio.length > 500) {
      toast.error("Keep your bio under 500 characters.")
      return
    }

    setSaving(true)

    try {
      const { error } = await authClient.updateUser({
        name: trimmedName,
        phone: trimmedPhone,
        area: trimmedArea,
        bio: trimmedBio,
        image,
      })

      if (error) {
        toast.error(
          error.message || "Could not save your profile. Please try again."
        )
        return
      }

      setName(trimmedName)
      setPhone(trimmedPhone)
      setArea(trimmedArea)
      setBio(trimmedBio)

      toast.success("Profile updated", {
        description:
          "Your new name and photo now appear in the navbar and dashboard.",
      })
      router.refresh()
    } catch (error) {
      console.error("Unable to update profile", error)
      toast.error("Could not save your profile. Please try again.")
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start">
      <form onSubmit={handleSubmit} aria-busy={saving} className="space-y-5">
        <Card className="rounded-2xl bg-card/95 shadow-[0_24px_60px_-50px_rgba(7,26,51,0.65)]">
          <CardHeader>
            <div className="flex items-start gap-3">
              <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary ring-1 ring-primary/10">
                <UserRound className="size-4" />
              </span>
              <div>
                <CardTitle className="text-[15px]">Public profile</CardTitle>
                <CardDescription className="mt-1 text-[11.5px] leading-relaxed">
                  This is how customers and technicians see you across HandiGo!.
                </CardDescription>
              </div>
            </div>
          </CardHeader>

          <CardContent className="space-y-5">
            <ImageUpload
              key={image}
              variant="avatar"
              defaultImage={user.image}
              onUpload={setImage}
              label="Profile photo"
              title="Add a profile photo"
              hint="Upload a square photo to ImgBB. JPG, PNG or WebP, max 5MB."
            />

            <Field className="gap-2">
              <FieldLabel
                htmlFor="profile-name"
                className="text-[12.5px] font-semibold"
              >
                Full name <span className="text-destructive">*</span>
              </FieldLabel>
              <div className="relative">
                <UserRound className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground/70" />
                <Input
                  id="profile-name"
                  name="name"
                  type="text"
                  required
                  minLength={2}
                  maxLength={80}
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="Your full name"
                  className="h-11 rounded-xl pl-9"
                />
              </div>
              <FieldDescription className="text-[11px]">
                Shown on your dashboard and in the navbar.
              </FieldDescription>
            </Field>

            <div className="grid gap-5 sm:grid-cols-2">
              <Field className="gap-2">
                <FieldLabel
                  htmlFor="profile-phone"
                  className="text-[12.5px] font-semibold"
                >
                  Phone
                </FieldLabel>
                <div className="relative">
                  <Phone className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground/70" />
                  <Input
                    id="profile-phone"
                    name="phone"
                    type="tel"
                    maxLength={30}
                    value={phone}
                    onChange={(event) => setPhone(event.target.value)}
                    placeholder="+880 1XXX XXXXXX"
                    className="h-11 rounded-xl pl-9"
                  />
                </div>
                <FieldDescription className="text-[11px]">
                  Used for booking updates and technician contact.
                </FieldDescription>
              </Field>

              <Field className="gap-2">
                <FieldLabel
                  htmlFor="profile-area"
                  className="text-[12.5px] font-semibold"
                >
                  Area
                </FieldLabel>
                <div className="relative">
                  <MapPin className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground/70" />
                  <Input
                    id="profile-area"
                    name="area"
                    type="text"
                    maxLength={80}
                    value={area}
                    onChange={(event) => setArea(event.target.value)}
                    placeholder="e.g. Dhanmondi, Dhaka"
                    className="h-11 rounded-xl pl-9"
                  />
                </div>
                <FieldDescription className="text-[11px]">
                  Helps customers know where you are based.
                </FieldDescription>
              </Field>
            </div>

            <Field className="gap-2">
              <FieldLabel
                htmlFor="profile-bio"
                className="text-[12.5px] font-semibold"
              >
                Bio
              </FieldLabel>
              <Textarea
                id="profile-bio"
                name="bio"
                rows={4}
                maxLength={500}
                value={bio}
                onChange={(event) => setBio(event.target.value)}
                placeholder="Tell customers about your experience, specialties and how you work."
                className="min-h-24 rounded-xl"
              />
              <div className="flex items-center justify-between gap-2">
                <FieldDescription className="text-[11px]">
                  A short introduction shown on your public profile.
                </FieldDescription>
                <span className="text-[10px] text-muted-foreground tabular-nums">
                  {bio.length}/500
                </span>
              </div>
            </Field>
          </CardContent>
        </Card>

        <Card className="rounded-2xl bg-card/95 shadow-[0_24px_60px_-50px_rgba(7,26,51,0.65)]">
          <CardHeader>
            <div className="flex items-start gap-3">
              <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-muted text-muted-foreground ring-1 ring-border/70">
                <LockKeyhole className="size-4" />
              </span>
              <div>
                <CardTitle className="text-[15px]">Account access</CardTitle>
                <CardDescription className="mt-1 text-[11.5px] leading-relaxed">
                  These details are managed by HandiGo! and cannot be edited
                  here.
                </CardDescription>
              </div>
            </div>
          </CardHeader>

          <CardContent className="grid gap-5 sm:grid-cols-2">
            <Field className="gap-2">
              <FieldLabel
                htmlFor="profile-email"
                className="text-[12.5px] font-semibold"
              >
                Email
              </FieldLabel>
              <div className="relative">
                <Mail className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground/70" />
                <Input
                  id="profile-email"
                  type="email"
                  value={user.email}
                  readOnly
                  aria-readonly="true"
                  className="h-11 rounded-xl bg-muted/40 pl-9"
                />
              </div>
              <FieldDescription className="text-[11px]">
                Contact support if you need to change your sign-in email.
              </FieldDescription>
            </Field>

            <Field className="gap-2">
              <FieldLabel
                htmlFor="profile-role"
                className="text-[12.5px] font-semibold"
              >
                Role
              </FieldLabel>
              <div className="relative">
                <ShieldCheck className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground/70" />
                <Input
                  id="profile-role"
                  type="text"
                  value={roleMeta.label}
                  readOnly
                  aria-readonly="true"
                  className="h-11 rounded-xl bg-muted/40 pl-9"
                />
              </div>
              <div className="flex items-center gap-2">
                <RoleBadge role={role} />
                <span className="text-[10px] text-muted-foreground">
                  Joined {formatJoined(user.joinedAt)}
                </span>
              </div>
            </Field>
          </CardContent>

          <CardFooter className="text-[11px] leading-relaxed text-muted-foreground">
            <LockKeyhole className="size-3.5 shrink-0 text-primary" />
            Email and role are read-only. Ask an admin if your role needs to
            change.
          </CardFooter>
        </Card>

        <div className="flex flex-col gap-3 rounded-2xl border border-border bg-card/85 p-4 shadow-[0_18px_45px_-42px_rgba(7,26,51,0.6)] sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-2 text-[11px] leading-relaxed text-muted-foreground">
            <Sparkles className="mt-0.5 size-3.5 shrink-0 text-primary" />
            <p>
              Saving updates your account immediately — no need to sign out and
              back in.
            </p>
          </div>

          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:items-center">
            <Button
              type="button"
              variant="outline"
              onClick={resetChanges}
              disabled={saving}
              className="h-10 rounded-xl px-4 text-[12px]"
            >
              Reset changes
            </Button>

            <Button
              type="submit"
              disabled={saving}
              className="h-10 rounded-xl bg-[linear-gradient(135deg,#2f6df6_0%,#1e56e0_56%,#173fb8_100%)] px-5 text-[12px] font-semibold text-white shadow-[0_14px_28px_-14px_rgba(37,99,235,0.9)] transition-all hover:brightness-110 focus-visible:ring-3 focus-visible:ring-primary/35 disabled:cursor-not-allowed disabled:opacity-70"
            >
              {saving ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <Save className="size-4" />
              )}
              {saving ? "Saving…" : "Save changes"}
            </Button>
          </div>
        </div>
      </form>

      <aside className="space-y-4 lg:sticky lg:top-20">
        <Card className="overflow-hidden rounded-2xl">
          <div className="relative h-20 bg-[linear-gradient(135deg,#1d4ed8_0%,#2563eb_48%,#38bdf8_100%)]">
            <div
              aria-hidden="true"
              className="absolute inset-0 [background-image:radial-gradient(circle_at_1px_1px,rgba(255,255,255,0.55)_1px,transparent_0)] [background-size:14px_14px] opacity-30"
            />
          </div>

          <CardContent className="-mt-10 pb-4">
            <span className="relative grid size-20 place-items-center overflow-hidden rounded-full border-4 border-card bg-brand-deep font-display text-lg font-bold tracking-[0.04em] text-white shadow-[0_16px_36px_-18px_rgba(7,26,51,0.7)]">
              {getInitials(name, user.email)}
              {image ? (
                <span
                  role="img"
                  aria-label={`${name || "Your"} profile photo`}
                  className="absolute inset-0 bg-cover bg-center"
                  style={{ backgroundImage: `url(${JSON.stringify(image)})` }}
                />
              ) : null}
            </span>

            <div className="mt-3">
              <p className="truncate font-display text-[15px] font-semibold">
                {name.trim() || "HandiGo! member"}
              </p>
              <p className="mt-0.5 flex items-center gap-1 truncate text-[10.5px] text-muted-foreground">
                <MapPin className="size-3 shrink-0 text-primary/70" />
                {area.trim() || "Area not set"}
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <RoleBadge role={role} />
                <span className="text-[10px] text-muted-foreground">
                  Joined {formatJoined(user.joinedAt)}
                </span>
              </div>
            </div>

            <p className="mt-3 line-clamp-4 text-[11px] leading-relaxed text-muted-foreground">
              {bio.trim() ||
                "Add a short bio so customers know what you do and how you can help."}
            </p>

            <div className="mt-3 flex items-center gap-1.5 border-t border-border/60 pt-3 text-[10px] text-muted-foreground">
              <Mail className="size-3 shrink-0 text-primary/70" />
              <span className="truncate">{user.email}</span>
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-2xl">
          <CardHeader>
            <div className="flex items-center gap-2">
              <BadgeCheck className="size-4 text-emerald-600 dark:text-emerald-400" />
              <CardTitle className="text-[14px]">
                Why keep this updated?
              </CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-3 text-[11px] leading-relaxed text-muted-foreground">
            <p>
              A clear name, photo and bio help customers recognise you and build
              trust before a booking.
            </p>
            <p>
              Technicians with complete profiles are easier to find and look
              more professional on service listings.
            </p>
            <div className="flex items-center gap-2 rounded-xl bg-primary/5 px-3 py-2 text-[10.5px] font-medium text-primary ring-1 ring-primary/10">
              <Sparkles className="size-3.5 shrink-0" />
              Changes appear in the navbar and dashboard instantly.
            </div>
          </CardContent>
        </Card>
      </aside>
    </div>
  )
}
