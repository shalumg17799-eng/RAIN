import { Bar, BarChart, CartesianGrid, Cell, ComposedChart, Legend, Line, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { CABLE_OFFER, FWA, MARKETS, OVERBUILD, PRICE_PER_MBPS, REFRESH, num } from '@/data/lyte-fiber/_shared/constants';
import { BEEVILLE_TIMELINE } from '@/data/lyte-fiber/_shared/datasets';
import { OFFER_CAPTURE } from '@/data/lyte-fiber/_shared/geo';
import CoverageMap from '@/components/network-intelligence/map/CoverageMap';
import { AddressRead, GroupLabel, CardShell, Pill, SourceRow } from '@/components/network-intelligence/shared/kit';

/**
 * Rowan's cards. Step 6 "How did cable respond?" (the Beeville timeline with
 * cable's two moves over Lyte gross adds and cable-attributed disconnects, the
 * price-per-Mbps comparison, and the map of addresses where the offer was
 * captured) and Step 7 "Fixed wireless and overbuild risk" (fixed wireless
 * share by market, the Uvalde block-group map, and the overbuild overlap).
 */

const axis = { fontSize: 11, fill: 'var(--color-chart-axis)' };

export function CompetitorTimeline() {
  const events = BEEVILLE_TIMELINE.filter((p) => p.event);
  return (
    <figure>
      <div className="h-56 w-full" role="img" aria-label={`Beeville since launch: gross adds per two weeks rose to 82, then fell to 64 after cable's ${CABLE_OFFER.since} retention offer, while disconnects naming cable jumped from about 2 per period to ${CABLE_OFFER.cableDisconnects}.`}>
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={BEEVILLE_TIMELINE} margin={{ top: 16, right: 8, bottom: 0, left: -14 }}>
            <CartesianGrid vertical={false} stroke="var(--color-chart-grid)" strokeDasharray="3 3" />
            <XAxis dataKey="period" tick={axis} axisLine={false} tickLine={false} interval={0} angle={-30} textAnchor="end" height={42} />
            <YAxis tick={axis} axisLine={false} tickLine={false} allowDecimals={false} />
            <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8 }} formatter={(v, name) => [v as number, name === 'adds' ? 'Lyte gross adds' : 'Disconnects naming cable']} />
            <Legend formatter={(v) => <span className="text-[11px] text-text-muted">{v === 'adds' ? 'Lyte gross adds, per two weeks' : 'Disconnects naming a switch to cable'}</span>} iconSize={9} />
            {events.map((e) => (
              <ReferenceLine key={e.period} x={e.period} stroke={e.period === CABLE_OFFER.since ? 'var(--color-critical)' : 'var(--color-text-subtle)'} strokeDasharray="4 3" />
            ))}
            <Bar dataKey="cableLosses" fill="var(--color-critical)" fillOpacity={0.75} isAnimationActive={false} barSize={14} />
            <Line type="monotone" dataKey="adds" stroke="var(--color-chart-1)" strokeWidth={2.5} dot={{ r: 2.5 }} isAnimationActive={false} />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
      <figcaption className="mt-1 space-y-0.5 text-[11.5px] text-text-muted">
        {events.map((e) => (
          <p key={e.period}>
            <span className="font-semibold text-text">{e.period}:</span> {e.event}
          </p>
        ))}
      </figcaption>
    </figure>
  );
}

export function PricePerMbps({ perHousehold = false, note = true }: { perHousehold?: boolean; note?: boolean }) {
  const data = PRICE_PER_MBPS.map((t) => ({
    tier: t.tier,
    Lyte: perHousehold ? t.lytePrice : t.lyte,
    'Cable standard': perHousehold ? t.cableStandardPrice : t.cableStandard,
    'Cable 12-month promo': perHousehold ? t.cablePromoPrice : t.cablePromo,
  }));
  const fmt = (v: number) => (perHousehold ? `$${v}` : `$${v.toFixed(2)}`);
  return (
    <figure>
      <div className="h-48 w-full" role="img" aria-label={`Price per ${perHousehold ? 'household a month' : 'Mbps'}. 500 Mbps: Lyte ${fmt(data[0].Lyte)}, cable standard ${fmt(data[0]['Cable standard'])}, cable promo ${fmt(data[0]['Cable 12-month promo'] as number)}. 1 Gig: Lyte ${fmt(data[1].Lyte)}, cable standard ${fmt(data[1]['Cable standard'])}.`}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: -6 }}>
            <CartesianGrid vertical={false} stroke="var(--color-chart-grid)" strokeDasharray="3 3" />
            <XAxis dataKey="tier" tick={axis} axisLine={false} tickLine={false} />
            <YAxis tick={axis} axisLine={false} tickLine={false} tickFormatter={(v) => fmt(v)} />
            <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8 }} formatter={(v) => (v === null ? 'No promo at this tier' : fmt(v as number))} />
            <Legend formatter={(v) => <span className="text-[11px] text-text-muted">{v}</span>} iconSize={9} />
            <Bar dataKey="Lyte" fill="var(--color-chart-1)" isAnimationActive={false} />
            <Bar dataKey="Cable standard" fill="var(--color-chart-6)" isAnimationActive={false} />
            <Bar dataKey="Cable 12-month promo" fill="var(--color-critical)" fillOpacity={0.75} isAnimationActive={false} />
          </BarChart>
        </ResponsiveContainer>
      </div>
      {note && <figcaption className="text-[11.5px] text-text-muted">500 Mbps standard prices are illustrative; no cable promo at 1 Gig.</figcaption>}
    </figure>
  );
}

export function CableResponse({ points }: { points?: string[] }) {
  return (
    <CardShell eyebrow="Converged conversation · competitive" title="Beeville since launch: cable's two moves" points={points} aside={<Pill tone="critical">Win-loss {CABLE_OFFER.winLossBefore} → {CABLE_OFFER.winLossNow} to 1</Pill>}>
      <div className="grid gap-4 lg:grid-cols-2">
        <section>
          <GroupLabel>Lyte gross adds and disconnects naming cable</GroupLabel>
          <CompetitorTimeline />
        </section>
        <section>
          <GroupLabel>Price per Mbps, standard and promotional</GroupLabel>
          <PricePerMbps />
        </section>
      </div>
      <div className="mt-4 grid items-start gap-4 lg:grid-cols-2">
        <CoverageMap layer="offerCapture" size="sm" />
        <section>
          <GroupLabel>What changed</GroupLabel>
          <AddressRead
            compact
            metric={`Gross adds −${CABLE_OFFER.addsDropPct}%`}
            baseline="Prior two weeks"
            deviation={`${CABLE_OFFER.cableDisconnects} switches to cable, from ${CABLE_OFFER.cableDisconnectsPrior}`}
            subscribers={`${num(OFFER_CAPTURE.reduce((s, a) => s + a.captured, 0))} addresses mailed`}
            source={`Offer tracker · ${REFRESH.competitor}`}
          />
        </section>
      </div>
      <SourceRow
        sources={[
          { name: 'Offer tracker', asOf: REFRESH.competitor },
          { name: 'Salesforce', asOf: REFRESH.salesforce },
          { name: 'Address Database', asOf: REFRESH.addressDb },
        ]}
      />
    </CardShell>
  );
}

export function FwaShare() {
  const data = MARKETS.map((m) => ({ market: m, share: FWA.byMarket[m] }));
  return (
    <div className="h-48 w-full" role="img" aria-label={`Share of disconnects naming 5G fixed wireless by market. Uvalde ${FWA.uvaldePct}%, network-wide ${FWA.networkPct}%.`}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: -14 }}>
          <CartesianGrid vertical={false} stroke="var(--color-chart-grid)" strokeDasharray="3 3" />
          <XAxis dataKey="market" tick={{ ...axis, fontSize: 10.5 }} axisLine={false} tickLine={false} interval={0} />
          <YAxis tick={axis} axisLine={false} tickLine={false} tickFormatter={(v) => `${v}%`} domain={[0, 30]} />
          <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8 }} formatter={(v) => [`${v}%`, 'Disconnects naming 5G home internet']} />
          <ReferenceLine y={FWA.networkPct} stroke="var(--color-text-subtle)" strokeDasharray="4 3" label={{ value: `Network ${FWA.networkPct}%`, position: 'insideTopRight', fontSize: 10.5, fill: 'var(--color-text-muted)' }} />
          <Bar dataKey="share" isAnimationActive={false}>
            {data.map((d) => (
              <Cell key={d.market} fill={d.market === 'Uvalde' ? 'var(--color-critical)' : 'var(--color-chart-2)'} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function FwaOverbuild({ points }: { points?: string[] }) {
  return (
    <CardShell eyebrow="Anomaly detection · competitive" title="Fixed wireless in Uvalde, and an overbuild risk" points={points} aside={<Pill tone="warning">Uvalde {FWA.uvaldePct}% vs {FWA.networkPct}%</Pill>}>
      <section>
        <GroupLabel>Fixed wireless share of disconnects, by market</GroupLabel>
        <FwaShare />
      </section>
      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <CoverageMap layer="blockGroups" size="sm" />
        <CoverageMap layer="overbuild" size="sm" />
      </div>
      <SourceRow
        sources={[
          { name: 'Salesforce', asOf: REFRESH.salesforce },
          { name: 'Address Database', asOf: REFRESH.addressDb },
          { name: 'Census ACS', asOf: REFRESH.census },
          { name: 'Permits, grant awards', asOf: REFRESH.permits },
          { name: 'FCC map', asOf: REFRESH.fcc },
        ]}
      />
    </CardShell>
  );
}

export function OverbuildFiling({ points }: { points?: string[] }) {
  return (
    <CardShell eyebrow="Anomaly detection · overbuild" title={`About ${num(OVERBUILD.passings)} planned passings overlap a filed build`} points={points} aside={<Pill tone="info">Routed to Parker</Pill>}>
      <CoverageMap layer="overbuild" size="md" />
      <ul className="mt-3 space-y-1 text-[12.5px] text-text-muted">
        <li>• Public permit filings for a fiber build by {OVERBUILD.competitor}</li>
        <li>• A state broadband grant award covering the same area</li>
        <li>• Checked against Lyte&apos;s planned passings in Vetro; the market and provider are withheld in this demo</li>
      </ul>
      <SourceRow
        sources={[
          { name: 'Permit filings', asOf: REFRESH.permits },
          { name: 'Grant awards', asOf: REFRESH.grants },
          { name: 'FCC map', asOf: REFRESH.fcc },
          { name: 'Vetro', asOf: REFRESH.vetro },
        ]}
      />
    </CardShell>
  );
}

export function PricingPosition({ points }: { points?: string[] }) {
  return (
    <CardShell eyebrow="Converged conversation · pricing" title="Where Lyte's pricing sits, per Mbps and per household" points={points}>
      <div className="grid gap-4 lg:grid-cols-2">
        <section>
          <GroupLabel>Per Mbps</GroupLabel>
          <PricePerMbps note={false} />
        </section>
        <section>
          <GroupLabel>Per household, monthly</GroupLabel>
          <PricePerMbps perHousehold />
        </section>
      </div>
      <SourceRow sources={[{ name: 'Offer tracker', asOf: REFRESH.competitor }, { name: 'Billing', asOf: REFRESH.billing }]} />
    </CardShell>
  );
}
