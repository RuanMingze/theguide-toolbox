'use client'

import React from 'react'

interface LiquidGlassProps {
  children: React.ReactNode
  className?: string
  style?: React.CSSProperties
  borderRadius?: string
  refractionScale?: number
}

export function LiquidGlass({ 
  children, 
  className = '', 
  style, 
  borderRadius = '24px',
  refractionScale = 30
}: LiquidGlassProps) {
  return (
    <div 
      className={`liquid_glass-wrapper ${className}`}
      style={{ 
        '--border-radius': borderRadius,
        ...style 
      } as React.CSSProperties}
    >
      {/* SVG 滤镜 - 用于折射效果 */}
      <svg className="liquid_glass-filter" width="0" height="0" style={{ position: 'absolute', width: 0, height: 0 }}>
        <defs>
          <filter id="liquid_glass_filter">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.01"
              numOctaves="3"
              seed="2"
              result="noise"
            />
            <feDisplacementMap
              in="SourceGraphic"
              in2="noise"
              scale={refractionScale}
              xChannelSelector="R"
              yChannelSelector="G"
              result="displacement"
            />
            <feGaussianBlur
              in="displacement"
              stdDeviation="1"
              result="blurred"
            />
            <feComposite
              in="blurred"
              in2="SourceGraphic"
              operator="atop"
            />
            <feColorMatrix
              type="matrix"
              values="1 0 0 0 0
                      0 1 0 0 0
                      0 0 1 0 0
                      0 0 0 1.1 0"
              result="brightened"
            />
          </filter>
        </defs>
      </svg>

      {/* 外层折射层 */}
      <div className="liquid_glass-outer" />

      {/* 内容层 */}
      <div className="liquid_glass-content" style={{ position: 'relative', zIndex: 1 }}>
        {children}
      </div>

      {/* 覆盖层 - 增加质感 */}
      <div className="liquid_glass-cover" />

      {/* 边缘高光层 */}
      <div className="liquid_glass-sharp" />

      {/* 内部反射层 */}
      <div className="liquid_glass-reflect" />
    </div>
  )
}
