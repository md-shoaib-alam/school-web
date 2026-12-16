import { CheckCheck, ScanLine, ShieldCheck, CircleAlert, Landmark, RefreshCw } from "lucide-react";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Fee verification",
  robots: { index:false, follow:false, noarchive:true },
  referrer:"no-referrer",
};
export const dynamic = "force-dynamic";

type RecordData = {
  kind:"Invoice"|"Receipt"; student:string; className:string; school:string; reference:string;
  issued:string; paidDate?:string; dueDate?:string; checkedAt:string; status:string;
  total?:number; paid?:number; outstanding?:number; amount?:number; method?:string;
};
const money = (n?:number) => n == null ? null : new Intl.NumberFormat("en-IN",{style:"currency",currency:"INR"}).format(n);
const date = (d?:string) => d ? new Date(d.slice(0,10)+"T00:00:00Z").toLocaleDateString("en-IN",{
  day:"numeric",month:"short",year:"numeric",timeZone:"UTC",
}) : null;

function Details({title,rows}:{title:string;rows:[string,string|null|undefined][]}) {
  return <section className="mt-4 rounded-2xl border border-slate-200 bg-slate-50 p-5 text-left">
    <h3 className="mb-3 text-xs font-bold uppercase tracking-widest text-slate-500">{title}</h3>
    <dl className="space-y-4 text-sm">{rows.map(([label,value])=>value && (
      <div key={label} className="flex justify-between gap-4"><dt className="text-slate-500">{label}</dt>
        <dd className="text-right font-semibold break-words min-w-0 tabular-nums">{value}</dd></div>
    ))}</dl>
  </section>;
}

async function lookup(token:string):Promise<RecordData | "invalid" | "offline"> {
  if (!/^[a-f0-9]{64}\.[\w-]{43}$/.test(token)) return "invalid";
  try {
    const base = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/,"");
    const res = await fetch(`${base}/verify-fees/${token}`, {cache:"no-store",signal:AbortSignal.timeout(8000)});
    if (res.status === 404) return "invalid";
    if (!res.ok) return "offline";
    const data = await res.json();
    return data?.reference && ["Invoice","Receipt"].includes(data.kind) ? data : "offline";
  } catch { return "offline"; }
}

export default async function VerifyFees({params}:{params:Promise<{token:string}>}) {
  const {token}=await params;
  const result=await lookup(token);
  const doc=typeof result==="string" ? null : result;
  const reversed=doc && ["Refunded","Cancelled"].includes(doc.status);
  const warning=!doc || reversed;
  const partial=doc && ["Unpaid","Part paid"].includes(doc.status);
  const accent=warning ? "border-t-rose-600" : partial ? "border-t-amber-500" : "border-t-emerald-600";
  const badge=warning ? "bg-rose-50 text-rose-800" : partial ? "bg-amber-50 text-amber-800" : "bg-emerald-100 text-emerald-800";
  const Icon=warning ? CircleAlert : CheckCheck;
  return <main className="min-h-dvh bg-[#f7f9fc] text-slate-900 pb-14">
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 p-5">
        <span className="flex items-center gap-2 text-lg font-bold"><Landmark className="text-teal-700"/>SchoolConnect</span>
        <span className="text-right text-xs uppercase tracking-widest text-slate-500">Fee verification</span>
      </div>
    </header>
    <div className="mx-auto max-w-2xl px-4 py-10 text-center">
      <span className="rounded-full bg-teal-100 px-3 py-1 text-xs font-bold tracking-widest text-teal-800">SECURE VERIFICATION</span>
      <h1 className="mt-5 text-3xl font-bold tracking-tight">Fee {doc?.kind.toLowerCase() ?? "document"} authenticity check</h1>
      <p className="mt-3 text-slate-600">Compare the reference and amounts on your copy with the school’s records below.</p>
      <article className={`mt-8 rounded-3xl border border-slate-200 border-t-4 bg-white p-5 shadow-sm sm:p-9 ${accent}`}>
        <Icon className={`mx-auto mb-5 size-16 rounded-full p-4 ${badge}`}/>
        {doc ? <>
          <span className={`rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wider ${badge}`}>{reversed?"Reversed":"Authentic"} · {doc.status}</span>
          <h2 className="mt-4 text-2xl font-bold">{doc.kind} {reversed ? doc.status.toLowerCase() : "verified"}</h2>
          <p className="mt-2 text-sm text-slate-600">{reversed ? "This receipt is no longer proof of payment." :
            doc.kind==="Invoice" ? "The school issued this invoice. The amounts below reflect the latest payments." :
            "This payment is recorded by the school. Balances reflect the linked fees today."}</p>
          <div className="my-6 inline-flex max-w-full items-center gap-2 rounded-full bg-teal-50 px-4 py-2 font-mono text-sm text-teal-800">
            <ShieldCheck className="size-4 shrink-0"/><span className="break-all">{doc.reference}</span>
          </div>
          <Details title="Student" rows={[["Student",doc.student],["Class",doc.className],["School",doc.school]]}/>
          <Details title="Amounts" rows={[[reversed?"Original payment":"This receipt",money(doc.amount)],["Payment method",doc.method?.toUpperCase()],["Total fees",money(doc.total)],["Paid",money(doc.paid)],["Outstanding",money(doc.outstanding)],["Status",doc.status]]}/>
          <Details title="Dates" rows={[["Issue date",date(doc.issued)],["First due date",date(doc.dueDate)],[doc.kind==="Receipt"?"Payment date":"Latest payment",date(doc.paidDate)]]}/>
          <p className="mt-6 text-xs text-slate-500">Checked {new Date(doc.checkedAt).toLocaleString("en-IN",{timeZone:"Asia/Kolkata"})} IST</p>
        </> : <>
          <h2 className="text-xl font-bold">{result==="offline"?"Verification temporarily unavailable":"Document could not be verified"}</h2>
          <p className="mt-3 text-sm text-slate-600">{result==="offline"?"Please try again in a moment.":"The code is invalid or the original record has changed. Contact the school office before relying on this document."}</p>
          {result==="offline" && <a className="mt-4 inline-flex gap-2 text-teal-700" href={`/verify/fees/${token}`}><RefreshCw className="size-4"/>Try again</a>}
        </>}
      </article>
    </div>
    <aside className="mx-auto grid max-w-4xl gap-4 px-4 sm:grid-cols-3">
      {([[ScanLine,"Scan the QR","Open the link printed on the document."],[ShieldCheck,"Check the record","The school’s system checks the signed link against its records."],[RefreshCw,"Check current status","Refresh to see new payments or refunds. A copied QR can still open a valid record."]] as const).map(([Symbol,title,text])=>
        <div key={title} className="rounded-2xl border border-slate-200 bg-white p-5"><Symbol className="mb-3 text-teal-700"/><h3 className="font-bold">{title}</h3><p className="mt-1 text-sm text-slate-600">{text}</p></div>)}
    </aside>
  </main>;
}
