"use client";
import Link from "next/link";
import { Bar, BarChart, CartesianGrid, Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { bdt, date, label } from "@/lib/format";
import type { Booking } from "@/lib/types";
import { Empty, Payment, Status } from "./ui";

export const StatGrid = ({ items }: { items: [string, string | number][] }) => (
  <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
    {items.map(([title, value]) => (
      <div key={title} className="panel border-l-4 border-l-accent"><p className="text-sm text-base-content/70">{title}</p><p className="mt-1 font-display text-3xl font-semibold text-primary">{value}</p></div>
    ))}
  </div>
);
const Box = ({ title, empty, children }: { title: string; empty: boolean; children: React.ReactElement }) => (
  <section className="panel min-w-0"><h2 className="mb-4 text-lg font-semibold">{title}</h2>
    {empty ? <p className="grid h-64 place-items-center text-sm text-base-content/60">No data yet</p> : <ResponsiveContainer width="100%" height={260}>{children}</ResponsiveContainer>}
  </section>
);
const colors = ["#e8a317", "#2563a8", "#14432f", "#a83c25", "#1f7a4a", "#8a6d3b", "#6b7280"];

export const Bars = ({ title, data, x, y, money }: { title: string; data: object[]; x: string; y: string; money?: boolean }) => (
  <Box title={title} empty={!data.length}>
    <BarChart data={data}>
      <CartesianGrid strokeDasharray="3 3" vertical={false} />
      <XAxis dataKey={x} fontSize={11} tickFormatter={(v: string) => (v.length > 12 ? `${v.slice(0, 11)}…` : v)} />
      <YAxis fontSize={11} allowDecimals={false} />
      <Tooltip formatter={(v) => (money ? bdt(Number(v)) : String(v))} />
      <Bar dataKey={y} name={label(y)} fill="#14432f" radius={[6, 6, 0, 0]} maxBarSize={48} />
    </BarChart>
  </Box>
);
export const Statuses = ({ data }: { data: { _id?: string; status?: string; count: number }[] }) => {
  const rows = data.map((d) => ({ name: label(d.status ?? d._id ?? ""), value: d.count }));
  return (
    <Box title="Booking status distribution" empty={!rows.length}>
      <PieChart>
        <Pie data={rows} dataKey="value" nameKey="name" innerRadius={55} outerRadius={90}>{rows.map((r, i) => <Cell key={r.name} fill={colors[i % colors.length]} />)}</Pie>
        <Tooltip /><Legend />
      </PieChart>
    </Box>
  );
};
export const Recent = ({ items, base }: { items: Booking[]; base: string }) => (
  <section className="panel"><h2 className="mb-3 text-lg font-semibold">Recent bookings</h2>
    {!items.length ? <Empty title="No bookings yet" /> : (
      <div className="overflow-x-auto"><table className="table"><thead><tr><th>Reference</th><th>Package</th><th>Event date</th><th>Total</th><th>Status</th><th>Payment</th></tr></thead>
        <tbody>{items.map((b) => <tr key={b._id}><td><Link className="link link-primary" href={`${base}/${b._id}`}>{b.code}</Link></td><td>{b.packageSnapshot.name}</td><td className="whitespace-nowrap">{date(b.eventDate)}</td><td>{bdt(b.totalAmount)}</td><td><Status value={b.status} /></td><td><Payment booking={b} /></td></tr>)}</tbody>
      </table></div>
    )}
  </section>
);
