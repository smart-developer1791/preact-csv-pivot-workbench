import { useMemo, useState } from 'preact/hooks'
import * as Papa from 'papaparse'
import {
  BarChart3,
  Clipboard,
  Download,
  FileText,
  FileSpreadsheet,
  RefreshCcw,
  Rows3,
  Search,
  Sigma,
  SlidersHorizontal,
  TableProperties,
  Upload,
} from 'lucide-preact'

type CsvRow = Record<string, string>
type PivotLimit = 'all' | '3' | '5'

const sampleCsv = `region,channel,revenue,orders,margin
North,Direct,18420,312,0.42
North,Partner,12880,214,0.36
South,Direct,9440,166,0.31
South,Partner,6210,98,0.28
West,Direct,15420,284,0.39
West,Marketplace,8820,153,0.24
East,Direct,17200,301,0.44
East,Marketplace,7420,121,0.22`

const parseCsv = (input: string) => {
  const result = Papa.parse<CsvRow>(input, {
    header: true,
    skipEmptyLines: true,
  })

  return result.data.filter((row) => Object.keys(row).length > 0)
}

export function App() {
  const [csv, setCsv] = useState(sampleCsv)
  const [dimension, setDimension] = useState('region')
  const [measure, setMeasure] = useState('revenue')
  const [aggregation, setAggregation] = useState<'sum' | 'avg' | 'count'>('sum')
  const [rowFilter, setRowFilter] = useState('')
  const [pivotLimit, setPivotLimit] = useState<PivotLimit>('all')

  const rows = useMemo(() => parseCsv(csv), [csv])
  const filteredRows = useMemo(() => rows.filter((row) => (
    Object.values(row).join(' ').toLowerCase().includes(rowFilter.toLowerCase())
  )), [rowFilter, rows])
  const columns = Object.keys(rows[0] ?? {})
  const numericColumns = columns.filter((column) => rows.some((row) => Number.isFinite(Number(row[column]))))
  const pivotRows = useMemo(() => {
    const buckets = new Map<string, number[]>()

    filteredRows.forEach((row) => {
      const key = row[dimension] || '(empty)'
      const value = aggregation === 'count' ? 1 : Number(row[measure] || 0)
      const current = buckets.get(key) ?? []
      current.push(Number.isFinite(value) ? value : 0)
      buckets.set(key, current)
    })

    return [...buckets.entries()]
      .map(([key, values]) => {
        const total = values.reduce((sum, value) => sum + value, 0)
        return {
          key,
          value: aggregation === 'avg' ? total / values.length : total,
          records: values.length,
        }
      })
      .sort((a, b) => b.value - a.value)
  }, [aggregation, dimension, filteredRows, measure])

  const visiblePivotRows = pivotLimit === 'all' ? pivotRows : pivotRows.slice(0, Number(pivotLimit))
  const maxValue = Math.max(...pivotRows.map((row) => row.value), 1)
  const totals = {
    rows: filteredRows.length,
    columns: columns.length,
    value: pivotRows.reduce((sum, row) => sum + row.value, 0),
  }

  const loadFile = (file: File | null) => {
    if (!file) {
      return
    }

    Papa.parse<CsvRow>(file, {
      header: true,
      skipEmptyLines: true,
      complete: (result) => {
        const fields = result.meta.fields ?? []
        setCsv(Papa.unparse(result.data))
        setDimension(fields[0] ?? 'region')
        setMeasure(fields.find((field) => Number.isFinite(Number(result.data[0]?.[field]))) ?? fields[1] ?? 'revenue')
      },
    })
  }

  const loadSampleFile = async () => {
    const response = await fetch('/sample-sales.csv')
    const text = await response.text()
    const rows = parseCsv(text)
    const fields = Object.keys(rows[0] ?? {})

    setCsv(text.trim())
    setDimension(fields[0] ?? 'region')
    setMeasure(fields.find((field) => Number.isFinite(Number(rows[0]?.[field]))) ?? fields[1] ?? 'revenue')
  }

  const copyPivot = async () => {
    await navigator.clipboard.writeText(Papa.unparse(pivotRows))
  }

  const downloadPivot = () => {
    const blob = new Blob([Papa.unparse(pivotRows)], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = 'pivot-result.csv'
    anchor.click()
    URL.revokeObjectURL(url)
  }

  return (
    <main class="min-h-screen bg-[#f7f7f4] text-slate-950">
      <section class="mx-auto flex w-full max-w-7xl flex-col gap-4 px-4 py-4 sm:px-6 lg:px-8">
        <header class="flex flex-col gap-4 rounded-lg border border-slate-200 bg-white p-4 shadow-sm lg:flex-row lg:items-center lg:justify-between">
          <div class="flex items-center gap-3">
            <div class="flex h-11 w-11 items-center justify-center rounded-lg bg-emerald-700 text-white">
              <TableProperties size={24} />
            </div>
            <div>
              <p class="text-xs font-semibold uppercase tracking-[0.18em] text-emerald-700">Local CSV analytics</p>
              <h1 class="text-2xl font-semibold tracking-tight sm:text-3xl">Preact CSV Pivot Workbench</h1>
            </div>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <label class="inline-flex cursor-pointer items-center gap-2 rounded-md border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50">
              <Upload size={16} />
              Import CSV
              <input class="sr-only" type="file" accept=".csv,text/csv" onChange={(event) => loadFile(event.currentTarget.files?.[0] ?? null)} />
            </label>
            <button
              class="inline-flex items-center gap-2 rounded-md border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm font-semibold text-emerald-800 hover:bg-emerald-100"
              type="button"
              onClick={loadSampleFile}
            >
              <FileText size={16} />
              Load sample
            </button>
            <button class="rounded-md border border-slate-200 p-2 text-slate-600 hover:bg-slate-50" type="button" onClick={copyPivot} aria-label="Copy pivot CSV">
              <Clipboard size={17} />
            </button>
            <button class="rounded-md bg-slate-950 p-2 text-white hover:bg-slate-800" type="button" onClick={downloadPivot} aria-label="Download pivot CSV">
              <Download size={17} />
            </button>
          </div>
        </header>

        <section class="grid gap-4 md:grid-cols-3">
          {[
            { label: 'Rows parsed', value: totals.rows.toLocaleString(), icon: Rows3 },
            { label: 'Columns', value: totals.columns.toLocaleString(), icon: FileSpreadsheet },
            { label: 'Pivot value', value: Math.round(totals.value).toLocaleString(), icon: Sigma },
          ].map((item) => {
            const Icon = item.icon
            return (
              <div class="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
                <div class="mb-3 flex h-9 w-9 items-center justify-center rounded-md bg-emerald-50 text-emerald-700">
                  <Icon size={18} />
                </div>
                <p class="text-sm text-slate-500">{item.label}</p>
                <p class="mt-1 text-3xl font-semibold tracking-tight">{item.value}</p>
              </div>
            )
          })}
        </section>

        <section class="grid gap-4 xl:grid-cols-[360px_minmax(0,1fr)]">
          <aside class="rounded-lg border border-slate-200 bg-white shadow-sm">
            <div class="flex items-center justify-between border-b border-slate-200 p-4">
              <div class="flex items-center gap-2 text-sm font-semibold text-slate-950">
                <SlidersHorizontal size={16} />
                Pivot builder
              </div>
              <button
                class="rounded-md border border-slate-200 p-2 text-slate-600 hover:bg-slate-50"
                type="button"
                onClick={() => setCsv(sampleCsv)}
                aria-label="Reset sample data"
              >
                <RefreshCcw size={16} />
              </button>
            </div>
            <div class="space-y-4 p-4">
              <label class="block">
                <span class="text-sm font-medium text-slate-700">Dimension</span>
                <select
                  class="mt-2 w-full rounded-md border border-slate-200 px-3 py-2 text-sm outline-none focus:border-emerald-600"
                  value={dimension}
                  onChange={(event) => setDimension(event.currentTarget.value)}
                >
                  {columns.map((column) => (
                    <option value={column}>{column}</option>
                  ))}
                </select>
              </label>
              <label class="block">
                <span class="text-sm font-medium text-slate-700">Measure</span>
                <select
                  class="mt-2 w-full rounded-md border border-slate-200 px-3 py-2 text-sm outline-none focus:border-emerald-600"
                  value={measure}
                  onChange={(event) => setMeasure(event.currentTarget.value)}
                >
                  {numericColumns.map((column) => (
                    <option value={column}>{column}</option>
                  ))}
                </select>
              </label>
              <div>
                <span class="text-sm font-medium text-slate-700">Aggregation</span>
                <div class="mt-2 grid grid-cols-3 gap-2">
                  {(['sum', 'avg', 'count'] as const).map((item) => (
                    <button
                      class={`rounded-md border px-3 py-2 text-sm font-semibold uppercase ${
                        aggregation === item ? 'border-emerald-600 bg-emerald-50 text-emerald-800' : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                      type="button"
                      onClick={() => setAggregation(item)}
                    >
                      {item}
                    </button>
                  ))}
                </div>
              </div>
              <label class="block">
                <span class="text-sm font-medium text-slate-700">Row filter</span>
                <span class="mt-2 flex items-center gap-2 rounded-md border border-slate-200 px-3 py-2 text-sm text-slate-600">
                  <Search size={16} />
                  <input
                    class="w-full border-0 bg-transparent outline-none"
                    value={rowFilter}
                    onInput={(event) => setRowFilter(event.currentTarget.value)}
                    placeholder="Filter before pivot"
                  />
                </span>
              </label>
              <div>
                <span class="text-sm font-medium text-slate-700">Visible groups</span>
                <div class="mt-2 grid grid-cols-3 gap-2">
                  {(['all', '3', '5'] as const).map((item) => (
                    <button
                      class={`rounded-md border px-3 py-2 text-sm font-semibold ${
                        pivotLimit === item ? 'border-emerald-600 bg-emerald-50 text-emerald-800' : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                      type="button"
                      onClick={() => setPivotLimit(item)}
                    >
                      {item === 'all' ? 'All' : `Top ${item}`}
                    </button>
                  ))}
                </div>
              </div>
              <textarea
                class="thin-scrollbar h-64 w-full rounded-md border border-slate-200 bg-slate-950 p-3 font-mono text-xs leading-5 text-emerald-50 outline-none focus:border-emerald-600"
                value={csv}
                onInput={(event) => setCsv(event.currentTarget.value)}
              />
            </div>
          </aside>

          <section class="grid gap-4">
            <div class="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
              <div class="mb-4 flex flex-wrap items-center justify-between gap-2">
                <div class="flex items-center gap-2 text-sm font-semibold text-slate-950">
                  <BarChart3 size={16} />
                  Pivot chart
                </div>
                <span class="rounded-md bg-slate-50 px-2 py-1 text-xs font-medium text-slate-500">
                  {visiblePivotRows.length} of {pivotRows.length} groups
                </span>
              </div>
              <div class="space-y-3">
                {visiblePivotRows.map((row) => (
                  <div class="grid gap-2 md:grid-cols-[150px_minmax(0,1fr)_100px] md:items-center">
                    <p class="truncate text-sm font-semibold text-slate-700">{row.key}</p>
                    <div class="h-4 rounded-full bg-slate-100">
                      <div class="h-full rounded-full bg-emerald-600" style={{ width: `${Math.max(4, (row.value / maxValue) * 100)}%` }} />
                    </div>
                    <p class="font-mono text-sm font-semibold text-slate-950 md:text-right">{Math.round(row.value).toLocaleString()}</p>
                  </div>
                ))}
              </div>
            </div>

            <div class="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
              <div class="border-b border-slate-200 p-4">
                <p class="text-sm font-semibold text-slate-950">Pivot table</p>
              </div>
              <div class="thin-scrollbar overflow-auto">
                <table class="min-w-[620px] w-full border-collapse text-left text-sm">
                  <thead class="bg-slate-50 text-xs uppercase tracking-[0.14em] text-slate-500">
                    <tr>
                      <th class="px-4 py-3">{dimension}</th>
                      <th class="px-4 py-3">{aggregation}({measure})</th>
                      <th class="px-4 py-3">Records</th>
                    </tr>
                  </thead>
                  <tbody>
                    {visiblePivotRows.map((row) => (
                      <tr class="border-t border-slate-100">
                        <td class="px-4 py-3 font-semibold text-slate-800">{row.key}</td>
                        <td class="px-4 py-3 font-mono text-sm text-slate-700">{row.value.toFixed(2)}</td>
                        <td class="px-4 py-3 text-slate-600">{row.records}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        </section>
      </section>
    </main>
  )
}
