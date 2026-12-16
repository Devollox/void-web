'use client'

import { type Incident } from '@/app/(api)/api/v1/incidents/route'
import { type DayData, type ServiceUptime } from '@/app/(api)/api/v1/uptime/route'
import { useEffect, useState } from 'react'

interface UptimeData {
	webhook: ServiceUptime
	bot: ServiceUptime
	incidents: Incident[]
}

function barColor(day: DayData): string {
	if (day.total === 0) return 'bg-bg-elevated'

	if (day.uptime >= 99) return 'bg-[var(--color-green)]'

	if (day.uptime >= 80) return 'bg-[var(--color-warn)]'

	return 'bg-[var(--color-red)]'
}

function uptimeColor(uptime: number): string {
	if (uptime >= 99) return 'text-[var(--color-green)]'

	if (uptime >= 80) return 'text-[var(--color-warn)]'

	return 'text-[var(--color-red)]'
}

function formatDate(dateStr: string) {
	return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

function formatDateTime(dateStr: string) {
	return new Date(dateStr).toLocaleDateString('en-US', {
		month: 'short',
		day: 'numeric',
		hour: '2-digit',
		minute: '2-digit',
	})
}

function ServiceRow({ name, data }: { name: string; data: ServiceUptime | null }) {
	const isLoading = data === null

	return (
		<div className='flex flex-col gap-3 rounded-lg border border-border bg-bg-secondary p-4 transition-colors hover:bg-bg-tertiary'>
			<div className='flex items-center justify-between gap-2'>
				<div className='flex items-center gap-2'>
					<span
						className={[
							'size-[7px] shrink-0 rounded-full',
							isLoading
								? 'bg-bg-elevated'
								: data.current
									? 'bg-[var(--color-green)]'
									: 'bg-[var(--color-red)]',
						].join(' ')}
					/>
					<span className='text-[13px] font-medium text-text-primary'>{name}</span>
				</div>
				<div className='flex items-center gap-2'>
					{!isLoading && (
						<span className={`font-mono text-[12px] ${uptimeColor(data.uptimeLast30)}`}>
							{data.uptimeLast30}%
						</span>
					)}
					<span
						className={[
							'inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-medium',
							isLoading
								? 'border-border bg-bg-tertiary text-text-muted'
								: data.current
									? 'border-[color-mix(in_srgb,var(--color-green)_20%,transparent)] bg-[color-mix(in_srgb,var(--color-green)_8%,transparent)] text-[var(--color-green)]'
									: 'border-[color-mix(in_srgb,var(--color-red)_20%,transparent)] bg-[color-mix(in_srgb,var(--color-red)_8%,transparent)] text-[var(--color-red)]',
						].join(' ')}
					>
						{isLoading ? 'Checking…' : data.current ? 'Operational' : 'Down'}
					</span>
				</div>
			</div>
			<div className='h-px bg-border' />

			<div className='flex h-6 items-stretch gap-[2px]'>
				{isLoading
					? Array.from({ length: 90 }).map((_, i) => (
							<div key={i} className='flex-1 animate-pulse rounded-sm bg-bg-elevated' />
						))
					: data.days.map(day => (
							<div
								key={day.date}
								className={`flex-1 cursor-default rounded-sm transition-opacity hover:opacity-60 ${barColor(day)}`}
								title={
									day.total === 0
										? `${formatDate(day.date)} — no data`
										: `${formatDate(day.date)} — ${day.uptime}% uptime`
								}
							/>
						))}
			</div>

			<div className='flex justify-between'>
				<span className='text-[11px] text-text-muted'>90 days ago</span>
				<span className='text-[11px] text-text-muted'>Today</span>
			</div>
		</div>
	)
}

function IncidentBadge({ status }: { status: Incident['status'] }) {
	const cls: Record<string, string> = {
		investigating:
			'border-[color-mix(in_srgb,var(--color-red)_20%,transparent)] bg-[color-mix(in_srgb,var(--color-red)_8%,transparent)] text-[var(--color-red)]',
		identified:
			'border-[color-mix(in_srgb,var(--color-red)_20%,transparent)] bg-[color-mix(in_srgb,var(--color-red)_8%,transparent)] text-[var(--color-red)]',
		monitoring:
			'border-[color-mix(in_srgb,var(--color-warn)_20%,transparent)] bg-[color-mix(in_srgb,var(--color-warn)_8%,transparent)] text-[var(--color-warn)]',
		resolved:
			'border-[color-mix(in_srgb,var(--color-green)_20%,transparent)] bg-[color-mix(in_srgb,var(--color-green)_8%,transparent)] text-[var(--color-green)]',
	}
	const labels: Record<string, string> = {
		investigating: 'Investigating',
		identified: 'Identified',
		monitoring: 'Monitoring',
		resolved: 'Resolved',
	}

	return (
		<span
			className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[10px] font-semibold tracking-widest uppercase ${cls[status] ?? ''}`}
		>
			{labels[status] ?? status}
		</span>
	)
}

function IncidentList({ incidents }: { incidents: Incident[] }) {
	if (!incidents.length)
		return <p className='text-[13px] text-text-muted'>No incidents recorded.</p>

	return (
		<div className='flex flex-col gap-3'>
			{incidents.map(incident => (
				<div
					key={incident.id}
					className='group flex flex-col gap-3 overflow-hidden rounded-lg border border-border bg-bg-secondary p-4 transition-colors hover:bg-bg-tertiary'
				>
					<div className='flex flex-wrap items-center gap-2'>
						<IncidentBadge status={incident.status} />
						<span className='text-[13px] font-medium text-text-primary'>
							{incident.service === 'all'
								? 'All services'
								: incident.service === 'webhook'
									? 'Webhook Service'
									: 'Discord Bot'}
						</span>
						<span className='ml-auto font-mono text-[11px] text-text-muted'>
							{formatDateTime(incident.ts)}
						</span>
					</div>

					<div className='h-px bg-border' />
					<p className='text-[13px] leading-relaxed text-text-secondary'>{incident.description}</p>

					{incident.resolvedAt && (
						<div className='flex items-center gap-2'>
							<span className='size-1.5 rounded-full bg-[var(--color-green)]' />
							<span className='text-[12px] text-[var(--color-green)]'>
								Resolved · {formatDateTime(incident.resolvedAt)}
							</span>
						</div>
					)}
				</div>
			))}
		</div>
	)
}

export function UptimeChart() {
	const [data, setData] = useState<UptimeData | null>(null)

	useEffect(() => {
		fetch('/api/v1/uptime')
			.then(r => r.json() as Promise<UptimeData>)
			.then(d => setData(d))
			.catch(() => {})
	}, [])

	const overall =
		data === null
			? 'loading'
			: data.webhook.current && data.bot.current
				? 'operational'
				: !data.webhook.current && !data.bot.current
					? 'down'
					: 'degraded'

	const bannerCls: Record<string, string> = {
		loading: 'border-border bg-bg-secondary text-text-muted',
		operational:
			'border-[color-mix(in_srgb,var(--color-green)_20%,transparent)] bg-[color-mix(in_srgb,var(--color-green)_6%,transparent)] text-[var(--color-green)]',
		degraded:
			'border-[color-mix(in_srgb,var(--color-warn)_20%,transparent)] bg-[color-mix(in_srgb,var(--color-warn)_6%,transparent)] text-[var(--color-warn)]',
		down: 'border-[color-mix(in_srgb,var(--color-red)_20%,transparent)] bg-[color-mix(in_srgb,var(--color-red)_6%,transparent)] text-[var(--color-red)]',
	}

	const bannerText: Record<string, string> = {
		loading: 'Checking system status…',
		operational: 'All systems operational',
		degraded: 'Some systems degraded',
		down: 'Service disruption detected',
	}

	return (
		<div className='flex flex-col gap-3'>
			<div
				className={`rounded-lg border px-4 py-2.5 text-[13px] font-medium ${bannerCls[overall]}`}
			>
				{bannerText[overall]}
			</div>
			<ServiceRow name='Webhook Service' data={data?.webhook ?? null} />
			<ServiceRow name='Discord Bot' data={data?.bot ?? null} />
		</div>
	)
}

export function UptimeIncidents() {
	const [incidents, setIncidents] = useState<Incident[] | null>(null)

	useEffect(() => {
		fetch('/api/v1/uptime')
			.then(
				r =>
					r.json() as Promise<{ webhook: ServiceUptime; bot: ServiceUptime; incidents: Incident[] }>
			)
			.then(d => setIncidents(d.incidents))
			.catch(() => {})
	}, [])

	if (incidents === null) {
		return (
			<div className='flex flex-col gap-2'>
				{Array.from({ length: 2 }).map((_, i) => (
					<div
						key={i}
						className='h-20 animate-pulse rounded-lg border border-border bg-bg-secondary'
					/>
				))}
			</div>
		)
	}

	return <IncidentList incidents={incidents} />
}
