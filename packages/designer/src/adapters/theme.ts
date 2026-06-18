/**
 * 主题适配层
 *
 * MVP 硬编码颜色 → 参考项目 UnoCSS 主题变量映射
 *
 * 参考项目 UnoCSS preset: packages/uno-preset/src/index.ts
 * 主题色基于 CSS 变量: --ql-primary-color, --ql-text-color-base 等
 *
 * 规则:
 *   - 不直接使用硬编码颜色 #hex
 *   - 使用 UnoCSS 主题类名 (text-primary, bg-primary, border-color 等)
 *   - 使用 CSS 变量作为 fallback
 */

// ── 颜色映射表 ────────────────────────────────────────

/**
 * MVP 硬编码颜色 → UnoCSS 主题类名
 *
 * 用法示例:
 *   旧: style="color: #000000"
 *   新: class="text-base"  (使用 text_base 色)
 *
 *   旧: style="background: #2196f3"
 *   新: class="bg-primary"
 *
 *   旧: style="border: 1px solid #ddd"
 *   新: class="border border-color"
 */
export const COLOR_MAP: Record<string, string> = {
  // 主色
  '#2196f3': 'primary',         // 蓝色主色 → primary
  '#1976d2': 'primary_hover',   // 深蓝 → primary_hover
  '#1565c0': 'primary_pressed', // 更深蓝 → primary_pressed

  // 文本色
  '#000000': 'text_base',       // 黑色文本 → text_base
  '#333333': 'text_base',       // 深灰文本 → text_base
  '#444444': 'text_2',          // 中灰文本 → text_2
  '#555555': 'text_2',          // 中灰文本 → text_2
  '#666666': 'text_3',          // 浅灰文本 → text_3
  '#888888': 'text_3',          // 浅灰文本 → text_3
  '#999999': 'text_3',          // 浅灰文本 → text_3
  '#ffffff': 'white',           // 白色 → white

  // 边框色
  '#dddddd': 'border_color',    // 浅灰边框 → border_color
  '#e0e0e0': 'border_color',    // 浅灰边框 → border_color
  '#e8e8e8': 'border_color',    // 浅灰边框 → border_color
  '#eeeeee': 'divider_color',   // 分割线 → divider_color

  // 背景色
  '#f5f5f5': 'hover_color',     // 浅灰背景 → hover_color
  '#f8f8f8': 'hover_color',     // 浅灰背景 → hover_color
  '#f9f9f9': 'hover_color',     // 浅灰背景 → hover_color
  '#fafafa': 'hover_color',     // 浅灰背景 → hover_color

  // 状态色
  '#e53935': 'error',           // 红色 → error
  '#ffebee': 'error_active',    // 浅红背景 → error_active
  '#ffcdd2': 'error_hover',     // 红色边框 → error_hover
  '#4caf50': 'success',         // 绿色 → success
  '#ff9800': 'warning',         // 橙色 → warning
}

// ── UnoCSS 主题类名映射 ────────────────────────────────

/**
 * 常用样式替换指南
 *
 * 布局:
 *   display: flex → class="flex"
 *   flex-direction: column → class="flex-col"
 *   justify-content: center; align-items: center → class="flex-center"
 *   gap: 12px → class="gap-md" (md=12px)
 *   gap: 8px → class="gap-sm" (sm=8px)
 *   gap: 16px → class="gap-lg" (lg=16px)
 *
 * 文本:
 *   font-size: 12px → class="text-small"
 *   font-size: 14px → class="text-medium"
 *   font-weight: 600 → class="font-semibold"
 *   color: #666 → class="text-3"
 *   text-align: center → class="text-center"
 *
 * 边框:
 *   border: 1px solid #ddd → class="border border-color"
 *   border-radius: 4px → class="rounded"
 *   border-radius: 6px → class="rounded-default"
 *
 * 背景:
 *   background: #fff → class="bg-white"
 *   background: #f5f5f5 → class="bg-hover_color"
 *
 * 尺寸:
 *   width: 100% → class="w-full"
 *   height: 100% → class="h-full"
 *   width+height: 100% → class="wh-full"
 */

/**
 * 将内联 style 对象中的硬编码颜色替换为 CSS 变量
 * 用于 fieldRegistry.ts 等生成内联样式的场景
 */
export function themeColor(hex: string): string {
  const cssVarMap: Record<string, string> = {
    '#000000': 'var(--ql-text-color-base)',
    '#333333': 'var(--ql-text-color-base)',
    '#ffffff': '#ffffff',
    '#2196f3': 'rgb(var(--ql-primary-color))',
    '#dddddd': 'var(--ql-border-color)',
    '#eeeeee': 'var(--ql-divider-color)',
  }
  return cssVarMap[hex] || hex
}
