import { notFound } from "next/navigation";
import PreviewClient from "./PreviewClient";

export const metadata = {
  title: "Design preview",
  robots: { index: false, follow: false },
};

// Dev-only: renders the real screens with fixture data, so every state can be
// reviewed and screenshotted without signing in. Choose with
// ?screen=&state=&theme= (theme is read by the no-flash script).
export default async function PreviewPage({ searchParams }) {
  if (process.env.NODE_ENV === "production") notFound();

  const params = await searchParams;
  const screen = typeof params.screen === "string" ? params.screen : "index";
  const state = typeof params.state === "string" ? params.state : "default";

  return <PreviewClient screen={screen} state={state} />;
}
