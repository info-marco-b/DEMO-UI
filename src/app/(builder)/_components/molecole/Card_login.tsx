import Image from "next/image"

import {
  Example,
  ExampleWrapper,
} from '@/app/(builder)/_components/example'
import {
  Avatar,
  AvatarFallback,
  AvatarGroup,
  AvatarGroupCount,
  AvatarImage,
} from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Field, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { CaptionsIcon, PlusIcon } from "lucide-react"

const defaultTextSettings = {
  "m_example_com": "m@example.com",
  "login_to_your_account": "Login to your account",
  "enter_your_email_below_to_login_to_your_": "Enter your email below to login to your account",
  "email": "Email",
  "password": "Password",
  "forgot_your_password": "Forgot your password?",
  "login": "Login",
  "login_with_google": "Login with Google",
  "sign_up": "Sign up"
} as const

type TextSettingKey = keyof typeof defaultTextSettings

type CardLoginProps = {
  textOverrides?: Partial<Record<TextSettingKey, string>>
}

// Renders the generated CardLogin molecule extracted from source examples.
export function CardLogin({ textOverrides = {} }: CardLoginProps) {
  const resolveText = (key: TextSettingKey, fallbackValue: string) =>
    textOverrides[key] ?? defaultTextSettings[key] ?? fallbackValue

  // Keep defaults from source example by reusing the exact extracted JSX tree.
  return (
    <>
      <Card className="mx-auto w-full max-w-sm">
              <CardHeader>
                <CardTitle>{resolveText("login_to_your_account", "Login to your account")}</CardTitle>
                <CardDescription>{resolveText("enter_your_email_below_to_login_to_your_", "Enter your email below to login to your account")}</CardDescription>
              </CardHeader>
              <CardContent>
                <form>
                  <FieldGroup>
                    <Field>
                      <FieldLabel htmlFor="email">{resolveText("email", "Email")}</FieldLabel>
                      <Input
                        id="email"
                        type="email"
                        placeholder={resolveText("m_example_com", "m@example.com")}
                        required
                      />
                    </Field>
                    <Field>
                      <div className="flex items-center">
                        <FieldLabel htmlFor="password">{resolveText("password", "Password")}</FieldLabel>
                        <a
                          href="#"
                          className="ml-auto inline-block underline-offset-4 hover:underline"
                        >{resolveText("forgot_your_password", "Forgot your password?")}</a>
                      </div>
                      <Input id="password" type="password" required />
                    </Field>
                  </FieldGroup>
                </form>
              </CardContent>
              <CardFooter className="flex-col gap-2">
                <Button type="submit" className="w-full">{resolveText("login", "Login")}</Button>
                <Button variant="outline" className="w-full">{resolveText("login_with_google", "Login with Google")}</Button>
                <div className="style-nova:mt-2 mt-4 text-center">
                  Don&apos;t have an account?{" "}
                  <a href="#" className="underline underline-offset-4">{resolveText("sign_up", "Sign up")}</a>
                </div>
              </CardFooter>
            </Card>
    </>
  )
}
