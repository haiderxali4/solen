import { cn } from '@/lib/utils/cn'

export interface DataTableColumn<T = any> {
  key: string
  label: string
  render?: (value: any, row: T) => React.ReactNode
}

interface DataTableProps<T = any> {
  columns: DataTableColumn<T>[]
  data: T[]
  loading?: boolean
}

export function DataTable<T extends Record<string, any>>({
  columns,
  data,
  loading = false,
}: DataTableProps<T>) {
  if (loading) {
    return (
      <div className="rounded-lg border border-solen-grey/20 bg-white p-8">
        <div className="flex items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-solen-grey/30 border-t-solen-black" />
        </div>
      </div>
    )
  }

  if (data.length === 0) {
    return (
      <div className="rounded-lg border border-solen-grey/20 bg-white p-8">
        <p className="text-center font-ui text-sm text-solen-grey">No data available</p>
      </div>
    )
  }

  return (
    <div className="overflow-hidden rounded-lg border border-solen-grey/20 bg-white">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="border-b border-solen-grey/20 bg-solen-off-white">
            <tr>
              {columns.map((column) => (
                <th
                  key={column.key}
                  className="px-6 py-3 text-left font-ui text-xs font-semibold uppercase tracking-wider text-solen-grey"
                >
                  {column.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-solen-grey/10">
            {data.map((row, rowIndex) => (
              <tr
                key={rowIndex}
                className="transition-colors hover:bg-solen-off-white/50"
              >
                {columns.map((column) => (
                  <td
                    key={column.key}
                    className="px-6 py-4 font-ui text-sm text-solen-black"
                  >
                    {column.render
                      ? column.render(row[column.key], row)
                      : row[column.key]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
