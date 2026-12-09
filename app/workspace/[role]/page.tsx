import { Suspense } from "react";
import { notFound } from "next/navigation";
import WorkspaceSession from "./workspace-session";

export default function WorkspacePage({ params }: PageProps<"/workspace/[role]">) {
  return (
    <main className="workspace-page">
      <Suspense fallback={<p role="status">Checking your session…</p>}>
        <WorkspaceRoute params={params} />
      </Suspense>
    </main>
  );
}

async function WorkspaceRoute({ params }: Pick<PageProps<"/workspace/[role]">, "params">) {
  const { role } = await params;
  if (role !== "customer" && role !== "cleaner") notFound();
  return <WorkspaceSession workspace={role} />;
}
