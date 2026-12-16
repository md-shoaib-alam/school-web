import HomeClient from "../home-client";

export const metadata = { robots: { index: false, follow: false } };

// Static shell only. HomeClient resolves the actual account after hydration.
export default function SessionLoading() {
  return <HomeClient initialHasToken />;
}
