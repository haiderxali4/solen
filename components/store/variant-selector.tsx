'use client'

import React, { useState } from 'react'
import { cn } from '@/lib/utils/cn'
import type { ProductVariant } from '@/types'

interface VariantSelectorProps {
  variants: ProductVariant[]
  onVariantChange: (variant: ProductVariant | null) => void
  onSelectionStateChange?: (state: { size: string | null; color: string | null }) => void
}

export function VariantSelector({
  variants,
  onVariantChange,
  onSelectionStateChange,
}: VariantSelectorProps) {
  const [selectedSize, setSelectedSize] = useState<string | null>(null)
  const [selectedColor, setSelectedColor] = useState<string | null>(null)

  const sizes = Array.from(new Set(variants.map((v) => v.size).filter(Boolean))) as string[]
  const colors = Array.from(new Set(variants.map((v) => v.color).filter(Boolean))) as string[]

  function isSizeOutOfStock(size: string) {
    return variants
      .filter((v) => v.size === size && (!selectedColor || v.color === selectedColor))
      .every((v) => v.stock_quantity === 0 || !v.is_active)
  }

  function isColorOutOfStock(color: string) {
    return variants
      .filter((v) => v.color === color && (!selectedSize || v.size === selectedSize))
      .every((v) => v.stock_quantity === 0 || !v.is_active)
  }

  function resolve(size: string | null, color: string | null) {
    onSelectionStateChange?.({ size, color })

    if (sizes.length > 0 && !size) {
      onVariantChange(null)
      return
    }
    if (colors.length > 0 && !color) {
      onVariantChange(null)
      return
    }

    const match = variants.find(
      (v) =>
        (sizes.length === 0 || v.size === size) &&
        (colors.length === 0 || v.color === color) &&
        v.is_active &&
        v.stock_quantity > 0
    )
    onVariantChange(match ?? null)
  }

  function handleSizeSelect(size: string) {
    const next = selectedSize === size ? null : size
    setSelectedSize(next)
    resolve(next, selectedColor)
  }

  function handleColorSelect(color: string) {
    const next = selectedColor === color ? null : color
    setSelectedColor(next)
    resolve(selectedSize, next)
  }

  return (
    <div className="flex flex-col gap-6">
      {colors.length > 0 && (
        <div>
          <div className="mb-3 flex items-center justify-between">
            <span className="font-ui text-xs font-medium uppercase tracking-[0.16em] text-solen-charcoal">
              Color
            </span>
            {selectedColor && (
              <span className="font-ui text-xs text-solen-grey">{selectedColor}</span>
            )}
          </div>
          <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Select color">
            {colors.map((color) => {
              const oos = isColorOutOfStock(color)
              const selected = selectedColor === color
              return (
                <button
                  key={color}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => !oos && handleColorSelect(color)}
                  disabled={oos}
                  className={cn(
                    'h-10 rounded-[2px] border px-4 font-ui text-xs uppercase tracking-wider transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-solen-black focus-visible:ring-offset-1',
                    selected
                      ? 'border-solen-black bg-solen-black text-solen-off-white font-medium'
                      : 'border-solen-stone/60 bg-solen-white text-solen-black hover:border-solen-black',
                    oos && 'cursor-not-allowed opacity-35 line-through hover:border-solen-stone/60'
                  )}
                >
                  {color}
                </button>
              )
            })}
          </div>
        </div>
      )}

      {sizes.length > 0 && (
        <div>
          <div className="mb-3 flex items-center justify-between">
            <span className="font-ui text-xs font-medium uppercase tracking-[0.16em] text-solen-charcoal">
              Select Size
            </span>
            {selectedSize ? (
              <span className="font-ui text-xs text-solen-black font-medium">{selectedSize}</span>
            ) : (
              <span className="font-ui text-xs text-solen-grey">Required</span>
            )}
          </div>
          <div
            className="grid grid-cols-3 sm:grid-cols-4 gap-2"
            role="radiogroup"
            aria-label="Select shoe size"
          >
            {sizes.map((size) => {
              const oos = isSizeOutOfStock(size)
              const selected = selectedSize === size
              return (
                <button
                  key={size}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => !oos && handleSizeSelect(size)}
                  disabled={oos}
                  className={cn(
                    'h-11 rounded-[2px] border px-3 font-ui text-sm transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-solen-black focus-visible:ring-offset-1',
                    selected
                      ? 'border-solen-black bg-solen-black text-solen-off-white font-medium'
                      : 'border-solen-stone/60 bg-solen-white text-solen-black hover:border-solen-black',
                    oos && 'cursor-not-allowed opacity-35 line-through hover:border-solen-stone/60'
                  )}
                >
                  {size}
                </button>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
