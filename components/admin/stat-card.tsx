import { type LucideIcon, TrendingUp, TrendingDown, Minus } from 'lucide-react'
import { cn } from '@/lib/utils/cn'

interface StatCardProps {
  title: string
  value: string | number
  icon: LucideIcon
  change?: number
  trend?: 'up' | 'down' | 'neutral'
  description?: string
}

export function StatCard({ title, value, icon: Icon, change, trend = 'neutral', description }: StatCardProps) {
  const TrendIcon = trend === 'up' ? TrendingUp : trend === 'down' ? TrendingDown : Minus

  return (
    <div className="rounded-lg border border-solen-grey/20 bg-white p-6">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="font-ui text-sm text-solen-grey">{title}</p>
          <p className="mt-2 font-heading text-3xl font-bold text-solen-black">
            {value}
          </p>
          {description && (
            <p className="mt-1 font-ui text-xs text-solen-grey">{description}</p>
          )}
          {change !== undefined && (
            <div className="mt-2 flex items-center gap-1">
              <TrendIcon
                size={16}
                className={cn(
                  trend === 'up' && 'text-green-600',
                  trend === 'down' && 'text-red-600',
                  trend === 'neutral' && 'text-solen-grey'
                )}
              />
              <span
                className={cn(
                  'font-ui text-xs font-medium',
                  trend === 'up' && 'text-green-600',
                  trend === 'down' && 'text-red-600',
                  trend === 'neutral' && 'text-solen-grey'
                )}
              >
                {change > 0 ? '+' : ''}
                {change}%
              </span>
            </div>
          )}
        </div>
        <div className="rounded-full bg-solen-stone/30 p-3">
          <Icon size={24} className="text-solen-black" />
        </div>
      </div>
    </div>
  )
}
