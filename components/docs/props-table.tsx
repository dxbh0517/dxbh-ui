import type { PropDoc } from "@/content/types";

export function PropsTable({ props }: { props: PropDoc[] }) {
  if (props.length === 0) return <p className="text-sm text-muted-foreground">No props.</p>;
  return (
    <div className="overflow-x-auto rounded-xl border">
      <table className="w-full min-w-[36rem] text-left text-sm">
        <thead className="border-b text-xs text-muted-foreground">
          <tr>
            <th className="px-4 py-2.5 font-medium">Prop</th>
            <th className="px-4 py-2.5 font-medium">Type</th>
            <th className="px-4 py-2.5 font-medium">Default</th>
          </tr>
        </thead>
        <tbody>
          {props.map((p) => (
            <tr key={p.name} className="border-b align-top last:border-0">
              <td className="px-4 py-3">
                <code className="font-mono text-[13px]">
                  {p.name}
                  {p.required ? <span className="text-muted-foreground">*</span> : null}
                </code>
                <p className="mt-1 text-[13px] text-muted-foreground">{p.description}</p>
              </td>
              <td className="px-4 py-3">
                <code className="font-mono text-[13px] break-words text-muted-foreground">{p.type}</code>
              </td>
              <td className="px-4 py-3">
                <code className="font-mono text-[13px] text-muted-foreground">{p.default ?? "—"}</code>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
