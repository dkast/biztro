"use client"

import { useState } from "react"
import { Controller, useForm } from "react-hook-form"
import toast from "react-hot-toast"
import { zodResolver } from "@hookform/resolvers/zod"
import { Ring } from "loading-dev"
import { motion } from "motion/react"
import { useAction } from "next-safe-action/hooks"
import { TextMorph } from "torph/react"
import { z } from "zod/v4"

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Field } from "@/components/ui/field"
import { Form } from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { joinWaitlist } from "@/server/actions/organization/mutations"
import { cn } from "@/lib/utils"

const emailSchema = z.object({
  email: z.email({
    error: "Por favor, ingresa un correo electrónico válido"
  })
})

export default function Waitlist({ light = false }: { light?: boolean }) {
  const form = useForm<z.infer<typeof emailSchema>>({
    resolver: zodResolver(emailSchema),
    defaultValues: {
      email: ""
    }
  })
  const [isSubmitted, setIsSubmitted] = useState(false)
  const { execute, status, reset } = useAction(joinWaitlist, {
    onSuccess: ({ data }) => {
      if (data?.success) {
        setIsSubmitted(true)
      } else if (data?.failure.reason) {
        toast(data.failure.reason)
      }
      reset()
    }
  })

  const onSubmit = async (data: z.infer<typeof emailSchema>) => {
    await execute(data)
  }
  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        className="flex w-full max-w-md flex-col items-center space-y-4"
      >
        {!isSubmitted ? (
          <div
            className={cn(
              `flex w-full items-center rounded-full p-1.5 ring-1
                focus-within:ring-2`,
              light
                ? `bg-white/70 shadow-sm ring-stone-300
                  focus-within:ring-orange-600 dark:bg-taupe-950
                  dark:ring-stone-500 dark:focus-within:ring-orange-300`
                : `bg-taupe-950 shadow-lg ring-orange-100/50
                  focus-within:ring-orange-200`
            )}
          >
            <Controller
              name="email"
              control={form.control}
              render={({ field }) => (
                <Field className="min-w-0">
                  <Input
                    type="email"
                    required
                    autoComplete="email"
                    aria-label="Correo electrónico"
                    placeholder="tu@correo.com"
                    className={cn(
                      `h-11 rounded-full border-0 bg-transparent
                        focus-visible:ring-0 focus-visible:ring-offset-0
                        dark:bg-transparent`,
                      light
                        ? `text-stone-950 shadow-none placeholder:text-stone-600
                          max-sm:px-1.5 dark:text-white
                          dark:placeholder:text-taupe-400`
                        : "text-white placeholder:text-taupe-400"
                    )}
                    {...field}
                  />
                </Field>
              )}
            />
            <Button
              disabled={status === "executing"}
              type="submit"
              size="xs"
              className={cn(
                `h-11 rounded-full bg-orange-700 px-4 text-sm text-white
                  hover:bg-orange-800 focus-visible:ring-2
                  focus-visible:ring-white`,
                light &&
                  `font-semibold shadow-sm focus-visible:ring-stone-900
                    max-sm:px-2 dark:focus-visible:ring-orange-300`
              )}
            >
              {status === "executing" && <Ring className="mr-2" size={16} />}
              <TextMorph>
                {status === "executing" ? "Enviando..." : "Solicitar acceso"}
              </TextMorph>
            </Button>
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <Alert
              className="max-w-xl space-y-2 border-taupe-200 bg-taupe-50
                dark:border-taupe-700/30 dark:bg-taupe-900/20"
            >
              <AlertTitle className="text-taupe-950 dark:text-taupe-50">
                Ya estás en la lista
              </AlertTitle>
              <AlertDescription className="text-taupe-700 dark:text-taupe-300">
                Te avisaremos por correo cuando abramos nuevos accesos a la
                beta.
              </AlertDescription>
            </Alert>
          </motion.div>
        )}
      </form>
    </Form>
  )
}
