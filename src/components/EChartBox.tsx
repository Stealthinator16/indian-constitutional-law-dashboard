import React, { useEffect, useRef } from 'react';
import * as echarts from 'echarts';
import type { ECharts, EChartsOption } from 'echarts';
import { useFilters } from '../context/FilterContext';

export interface EChartBoxProps {
  option: EChartsOption;
  height?: number | string;
  className?: string;
  ariaLabel?: string;
  onChartClick?: (params: unknown) => void;
  notMerge?: boolean;
}

/**
 * Editorial color palette for ECharts matching our light/dark tokens.
 */
export const EDITORIAL_PALETTE_LIGHT = [
  '#1E3A5F', // Oxford blue
  '#9B2C2C', // Crimson
  '#1D6F6F', // Deep teal
  '#9A5B04', // Ochre amber
  '#5A4A78', // Muted plum
  '#3B6E4C', // Forest green
  '#6B7280', // Neutral slate
  '#B85D3B', // Terracotta
];

export const EDITORIAL_PALETTE_DARK = [
  '#7AA7E0',
  '#E07A7A',
  '#5FBABA',
  '#E5B567',
  '#B09AD8',
  '#72B88A',
  '#9CA3AF',
  '#E09373',
];

function buildThemeDefaults(isDark: boolean): Partial<EChartsOption> {
  const ink = isDark ? '#ECEAE4' : '#14181F';
  const muted = isDark ? '#A8B1BE' : '#47505E';
  const gridLine = isDark ? '#28313F' : '#E2DFD7';
  const tooltipBg = isDark ? '#1B222C' : '#FFFFFF';
  const tooltipBorder = isDark ? '#3B4759' : '#C9C3B6';

  return {
    backgroundColor: 'transparent',
    color: isDark ? EDITORIAL_PALETTE_DARK : EDITORIAL_PALETTE_LIGHT,
    textStyle: {
      fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
      color: ink,
    },
    tooltip: {
      backgroundColor: tooltipBg,
      borderColor: tooltipBorder,
      borderWidth: 1,
      textStyle: {
        color: ink,
        fontSize: 12,
      },
    },
    legend: {
      textStyle: {
        color: muted,
        fontSize: 12,
      },
    },
    categoryAxis: {
      axisLine: { lineStyle: { color: gridLine } },
      axisLabel: { color: muted },
      splitLine: { lineStyle: { color: gridLine, type: 'dashed' } },
    },
    valueAxis: {
      axisLine: { lineStyle: { color: gridLine } },
      axisLabel: { color: muted },
      splitLine: { lineStyle: { color: gridLine, type: 'dashed' } },
    },
  } as Partial<EChartsOption>;
}

/**
 * Reusable ECharts wrapper with ResizeObserver, automatic light/dark theming,
 * click handler wiring, and clean disposal.
 */
export const EChartBox: React.FC<EChartBoxProps> = ({
  option,
  height = 360,
  className = '',
  ariaLabel,
  onChartClick,
  notMerge = true,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const chartRef = useRef<ECharts | null>(null);
  const clickHandlerRef = useRef<((params: unknown) => void) | undefined>(onChartClick);
  const { theme } = useFilters();

  clickHandlerRef.current = onChartClick;

  // Initialize / re-initialize chart when theme switches
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const instance = echarts.init(el, undefined, { renderer: 'canvas' });
    chartRef.current = instance;

    const handleClick = (params: unknown) => {
      clickHandlerRef.current?.(params);
    };
    instance.on('click', handleClick);

    const ro = new ResizeObserver(() => {
      if (chartRef.current && !chartRef.current.isDisposed()) {
        chartRef.current.resize();
      }
    });
    ro.observe(el);

    return () => {
      ro.disconnect();
      instance.off('click', handleClick);
      instance.dispose();
      chartRef.current = null;
    };
  }, [theme]);

  // Apply merged option whenever option or theme changes
  useEffect(() => {
    const instance = chartRef.current;
    if (!instance || instance.isDisposed()) return;

    const isDark = theme === 'dark';
    const defaults = buildThemeDefaults(isDark);
    const ink = isDark ? '#ECEAE4' : '#14181F';
    const muted = isDark ? '#A8B1BE' : '#47505E';
    const gridLine = isDark ? '#28313F' : '#E2DFD7';

    // Patch axis label/splitLine colors gently without overwriting explicit caller colors
    const patchAxis = (axis: unknown): unknown => {
      if (!axis) return axis;
      if (Array.isArray(axis)) return axis.map(patchAxis);
      const a = axis as Record<string, unknown>;
      return {
        ...a,
        axisLine: {
          lineStyle: { color: gridLine },
          ...(a.axisLine as Record<string, unknown> | undefined),
        },
        axisLabel: {
          color: muted,
          ...(a.axisLabel as Record<string, unknown> | undefined),
        },
        nameTextStyle: {
          color: muted,
          ...(a.nameTextStyle as Record<string, unknown> | undefined),
        },
        splitLine: {
          lineStyle: { color: gridLine, type: 'dashed' },
          ...(a.splitLine as Record<string, unknown> | undefined),
        },
      };
    };

    const mergedOption: EChartsOption = {
      ...defaults,
      ...option,
      textStyle: {
        ...defaults.textStyle,
        ...(option.textStyle as Record<string, unknown> | undefined),
      },
      tooltip: option.tooltip
        ? Array.isArray(option.tooltip)
          ? option.tooltip
          : {
              ...(defaults.tooltip as Record<string, unknown>),
              ...(option.tooltip as Record<string, unknown>),
              textStyle: {
                color: ink,
                fontSize: 12,
                ...((option.tooltip as { textStyle?: Record<string, unknown> }).textStyle || {}),
              },
            }
        : defaults.tooltip,
      legend: option.legend
        ? Array.isArray(option.legend)
          ? option.legend
          : {
              ...(defaults.legend as Record<string, unknown>),
              ...(option.legend as Record<string, unknown>),
              textStyle: {
                color: muted,
                fontSize: 12,
                ...((option.legend as { textStyle?: Record<string, unknown> }).textStyle || {}),
              },
            }
        : undefined,
      ...(option.xAxis ? { xAxis: patchAxis(option.xAxis) as EChartsOption['xAxis'] } : {}),
      ...(option.yAxis ? { yAxis: patchAxis(option.yAxis) as EChartsOption['yAxis'] } : {}),
    };

    instance.setOption(mergedOption, { notMerge });
  }, [option, theme, notMerge]);

  return (
    <div
      ref={containerRef}
      role="img"
      aria-label={ariaLabel || 'Interactive statistical chart'}
      className={`w-full ${className}`}
      style={{
        height: typeof height === 'number' ? `${height}px` : height,
      }}
    />
  );
};

export default EChartBox;
