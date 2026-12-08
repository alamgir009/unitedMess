import { memo, useMemo, useState } from 'react';
import { ResponsiveContainer, BarChart, Bar, LineChart, Line, CartesianGrid, XAxis, YAxis, Tooltip } from 'recharts';
import { BarChart3, LineChart as LineChartIcon } from 'lucide-react';
import { formatCount, formatMoney } from '../utils/format';

const axis = { fill: 'var(--text-secondary)', fontSize: 12 };
const compact = new Intl.NumberFormat('en-IN', { notation: 'compact', maximumFractionDigits: 1 });
const compactMoney = (value) => `₹${compact.format(value)}`;

const ChartTooltip = memo(function ChartTooltip({ active, payload, label, labelPrefix = '' }) {
    if (!active || !payload?.length) return null;
    return (
        <div className="min-w-[160px] rounded-[var(--radius-lg)] border border-[var(--border-default)] bg-[var(--bg-elevated)] px-3.5 py-2.5 [box-shadow:var(--elevation-3)]">
            <p className="mb-1.5 text-caption font-semibold text-[var(--text-primary)]">
                {labelPrefix ? `${labelPrefix} ${label}` : label}
            </p>
            <div className="space-y-1">
                {payload.map((entry) => {
                    const isAmount = String(entry.name).toLowerCase().includes('amount');
                    const display = isAmount ? formatMoney(entry.payload.amount) : formatCount(entry.value);
                    return (
                        <div key={entry.dataKey} className="flex items-center justify-between gap-4 text-xs">
                            <span className="inline-flex items-center gap-1.5 text-[var(--text-secondary)]">
                                <span
                                    aria-hidden="true"
                                    className={isAmount
                                        ? 'h-2 w-2 shrink-0 rounded-full bg-[var(--analytics-chart-amount)]'
                                        : 'h-2 w-2 shrink-0 rounded-full bg-[var(--analytics-chart-count)]'}
                                />
                                <span>{entry.name}</span>
                            </span>
                            <span className="font-semibold tabular-nums text-[var(--text-primary)]">{display}</span>
                        </div>
                    );
                })}
            </div>
        </div>
    );
});

const ReportCharts = memo(function ReportCharts({ monthly, daily, month, report }) {
    const [metric, setMetric] = useState('amount');
    const comparison = useMemo(() => monthly.map((row) => ({ ...row, plottedAmount: Number(row.amount) })), [monthly]);
    const trend = useMemo(() => daily.map((row) => ({ ...row, day: row.date.slice(-2), plottedAmount: Number(row.amount) })), [daily]);
    const countLabel = report === 'market' ? 'Markets completed' : 'Total meals';

    return (
        <div className="analytics-charts grid min-w-0 gap-5 xl:grid-cols-2" data-report={report}>
            <section className="analytics-panel min-w-0 p-4 sm:p-5 lg:p-6 flex flex-col" aria-labelledby="comparison-heading">
                <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
                    <div className="flex items-start gap-2.5 min-w-0">
                        <span aria-hidden="true" className="shrink-0 flex h-9 w-9 items-center justify-center rounded-[var(--radius-md)] border border-[var(--tint-border)] bg-[var(--tint-bg)] text-[var(--tint-text)]">
                            <BarChart3 className="h-[17px] w-[17px]" strokeWidth={2} />
                        </span>
                        <div className="min-w-0">
                            <h2 id="comparison-heading" className="text-base font-semibold tracking-tight text-foreground">
                                Monthly comparison
                            </h2>
                            <p className="analytics-secondary text-caption mt-0.5">
                                Amount on left axis · {countLabel.toLowerCase()} on right
                            </p>
                        </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 text-caption font-medium analytics-secondary" aria-hidden="true">
                        <span className="inline-flex items-center gap-1.5">
                            <span className="h-2.5 w-2.5 rounded-full bg-[var(--analytics-chart-amount)]" />
                            <span>Amount</span>
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                            <span className="h-2.5 w-2.5 rounded-full bg-[var(--analytics-chart-count)]" />
                            <span>{countLabel}</span>
                        </span>
                    </div>
                </div>

                <div className="h-64 min-w-0" role="group" aria-label="Grouped bar chart of three monthly amounts and counts. Exact values are in the monthly data table.">
                    <ResponsiveContainer width="100%" height="100%" minWidth={0} debounce={80}>
                        <BarChart data={comparison} accessibilityLayer barGap={6} margin={{ top: 8, right: 0, left: 0, bottom: 0 }}>
                            <CartesianGrid vertical={false} stroke="var(--border-subtle)" strokeDasharray="3 3" />
                            <XAxis dataKey="label" tick={axis} tickLine={false} axisLine={false} tickMargin={10} />
                            <YAxis yAxisId="amount" width={54} tick={axis} tickLine={false} axisLine={false} tickFormatter={compactMoney} />
                            <YAxis yAxisId="count" orientation="right" width={32} tick={axis} tickLine={false} axisLine={false} allowDecimals={false} />
                            <Tooltip content={<ChartTooltip />} cursor={{ fill: 'var(--bg-surface)' }} />
                            <Bar yAxisId="amount" dataKey="plottedAmount" name="Total amount" fill="var(--analytics-chart-amount)" radius={[6, 6, 0, 0]} maxBarSize={26} isAnimationActive={false} />
                            <Bar yAxisId="count" dataKey="count" name={countLabel} fill="var(--analytics-chart-count)" radius={[6, 6, 0, 0]} maxBarSize={26} isAnimationActive={false} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </section>

            <section className="analytics-panel min-w-0 p-4 sm:p-5 lg:p-6 flex flex-col" aria-labelledby="trend-heading">
                <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
                    <div className="flex items-start gap-2.5 min-w-0">
                        <span aria-hidden="true" className="shrink-0 flex h-9 w-9 items-center justify-center rounded-[var(--radius-md)] border border-[var(--info-border)] bg-[var(--info-bg)] text-[var(--info-text)]">
                            <LineChartIcon className="h-[17px] w-[17px]" strokeWidth={2} />
                        </span>
                        <div className="min-w-0">
                            <h2 id="trend-heading" className="text-base font-semibold tracking-tight text-foreground">
                                Daily trend
                            </h2>
                            <p className="analytics-secondary text-caption mt-0.5">
                                {month.label} · Asia/Kolkata
                            </p>
                        </div>
                    </div>

                    <div className="analytics-segmented segmented-control" role="group" aria-label="Daily trend measure">
                        {['amount', 'count'].map((key) => (
                            <button
                                key={key}
                                type="button"
                                className="segmented-control-button"
                                aria-pressed={metric === key}
                                onClick={() => setMetric(key)}
                            >
                                {key === 'amount' ? 'Amount' : 'Count'}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="h-64 min-w-0" role="group" aria-label={`Daily ${metric} line chart for ${month.label}. Exact values are available in daily data.`}>
                    <ResponsiveContainer width="100%" height="100%" minWidth={0} debounce={80}>
                        <LineChart data={trend} accessibilityLayer margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                            <CartesianGrid vertical={false} stroke="var(--border-subtle)" strokeDasharray="3 3" />
                            <XAxis dataKey="day" tick={axis} tickLine={false} axisLine={false} minTickGap={18} tickMargin={10} />
                            <YAxis width={54} tick={axis} tickLine={false} axisLine={false} tickFormatter={metric === 'amount' ? compactMoney : formatCount} />
                            <Tooltip content={<ChartTooltip labelPrefix={month.label} />} />
                            <Line
                                dataKey={metric === 'amount' ? 'plottedAmount' : 'count'}
                                name={metric === 'amount' ? 'Total amount' : countLabel}
                                stroke={metric === 'amount' ? 'var(--analytics-trend-amount)' : 'var(--analytics-trend-count)'}
                                strokeWidth={2.5}
                                dot={false}
                                activeDot={{
                                    r: 5,
                                    fill: metric === 'amount' ? 'var(--analytics-trend-amount)' : 'var(--analytics-trend-count)',
                                    stroke: 'var(--bg-elevated)',
                                    strokeWidth: 2,
                                }}
                                isAnimationActive={false}
                                type="linear"
                            />
                        </LineChart>
                    </ResponsiveContainer>
                </div>
            </section>
        </div>
    );
});

export default ReportCharts;
