import { createFileRoute } from "@tanstack/react-router";
import { AuthForm } from "@/components/AuthForm";

export const Route = createFileRoute("/register")({
  head: () => ({
    meta: [
      { title: "Register — PlayNime" },
      { name: "description", content: "Create your free PlayNime account." },
      { property: "og:title", content: "Register — PlayNime" },
      { property: "og:description", content: "Create your free PlayNime account." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => <AuthForm mode="register" />,
});
