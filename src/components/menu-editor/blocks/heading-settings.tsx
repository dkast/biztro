import { useNode } from "@craftjs/core"

import { type HeadingElementProps } from "@/components/menu-editor/blocks/heading-element"
import {
  ApplyToAllToggle,
  useApplyToAll
} from "@/components/menu-editor/settings/apply-to-all"
import {
  EditorSettingRow,
  EditorSettingSegmented,
  EditorSettingSelect
} from "@/components/menu-editor/settings/editor-setting-row"
import { FontSizeSlider } from "@/components/menu-editor/settings/font-size-slider"
import {
  FONT_WEIGHT_OPTIONS,
  TEXT_ALIGN_OPTIONS
} from "@/components/menu-editor/settings/settings-options"
import SideSection from "@/components/menu-editor/side-section"
import { SelectItem } from "@/components/ui/select"

export default function HeadingSettings() {
  const { fontSize, textAlign, fontWeight } = useNode(node => ({
    fontSize: node.data.props.fontSize,
    color: node.data.props.color,
    textAlign: node.data.props.textAlign,
    fontWeight: node.data.props.fontWeight,
    fontFamily: node.data.props.fontFamily
  }))

  const { setProp, isApplyingToAll, setIsApplyingToAll } = useApplyToAll()

  return (
    <>
      <ApplyToAllToggle
        description="Cada cambio se aplica a todos los encabezados."
        checked={isApplyingToAll}
        onCheckedChange={setIsApplyingToAll}
      />
      <SideSection title="Texto">
        <FontSizeSlider
          value={fontSize}
          onValueChange={size =>
            setProp((props: HeadingElementProps) => (props.fontSize = size))
          }
        />
        <EditorSettingRow label="Estilo">
          <EditorSettingSelect
            ariaLabel="Estilo de texto"
            value={fontWeight}
            onValueChange={value =>
              setProp(
                (props: HeadingElementProps) => (props.fontWeight = value)
              )
            }
          >
            {FONT_WEIGHT_OPTIONS.map(option => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </EditorSettingSelect>
        </EditorSettingRow>
        <EditorSettingRow label="Alineación">
          <EditorSettingSegmented
            value={textAlign}
            options={TEXT_ALIGN_OPTIONS}
            onValueChange={value =>
              setProp((props: HeadingElementProps) => (props.textAlign = value))
            }
          />
        </EditorSettingRow>
      </SideSection>
    </>
  )
}
