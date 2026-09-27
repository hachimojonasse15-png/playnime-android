import { createFileRoute } from "@tanstack/react-router";
import { AuthForm } from "@/components/AuthForm";

export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [
      { title: "Login — PlayNime" },
      { name: "description", content: "Log in to your PlayNime account." },
      { property: "og:title", content: "Login — PlayNime" },
      { property: "og:description", content: "Log in to your PlayNime account." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => <AuthForm mode="login" />,
});
